import type { Express, RequestHandler } from 'express';
import * as client from 'openid-client';
import { Strategy, type VerifyFunction } from 'openid-client/passport';
import passport from 'passport';
import memoize from 'memoizee';
import { storage } from '../../../shared/storage';
import { emailService } from '../../email/email.service';
import type { ProviderMetadata } from '../auth.types';
import type { IAuthProvider } from './base';

/**
 * Replit Authentication Provider
 *
 * Implements OIDC (OpenID Connect) authentication with Replit's identity provider
 * Uses Passport.js for OAuth flow management and PostgreSQL for session storage
 *
 * Environment Variables Required:
 * - REPL_ID: Replit application ID
 * - SESSION_SECRET: Secret for session encryption
 * - DATABASE_URL: PostgreSQL connection string
 * - ISSUER_URL (optional): OIDC issuer URL, defaults to https://replit.com/oidc
 */
export class ReplitAuthProvider implements IAuthProvider {
  readonly metadata: ProviderMetadata = {
    name: 'Replit Auth',
    type: 'oauth',
    requiresPassword: false,
  };

  private registeredStrategies = new Set<string>();

  /**
   * Memoized OIDC configuration fetch
   * Caches for 1 hour to reduce API calls
   */
  private getOidcConfig = memoize(
    async () => {
      return await client.discovery(
        new URL(process.env.ISSUER_URL ?? 'https://replit.com/oidc'),
        process.env.REPL_ID!
      );
    },
    { maxAge: 3600 * 1000 }
  );

  /**
   * Setup Replit Auth routes and middleware
   * Configures Passport.js for OAuth and registers auth endpoints
   *
   * Note: Session middleware is configured at app-level in server/index.ts
   */
  async setup(app: Express): Promise<void> {
    // Passport middleware (session middleware already configured at app-level)
    app.use(passport.initialize());
    app.use(passport.session());

    // Get OIDC configuration
    const config = await this.getOidcConfig();

    // Passport verify callback
    const verify: VerifyFunction = async (
      tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
      verified: passport.AuthenticateCallback
    ) => {
      const user = {};
      this.updateUserSession(user, tokens);
      await this.upsertUser(tokens.claims());
      verified(null, user);
    };

    // Passport serialization
    passport.serializeUser((user: Express.User, cb) => cb(null, user));
    passport.deserializeUser((user: Express.User, cb) => cb(null, user));

    // Login endpoint - initiates OAuth flow
    app.get('/api/login', (req, res, next) => {
      const strategyName = this.ensureStrategy(req.protocol, req.get('host')!, config, verify);
      passport.authenticate(strategyName, {
        prompt: 'login consent',
        scope: ['openid', 'email', 'profile', 'offline_access'],
      })(req, res, next);
    });

    // Callback endpoint - handles OAuth redirect
    app.get('/api/callback', (req, res, next) => {
      const strategyName = this.ensureStrategy(req.protocol, req.get('host')!, config, verify);
      passport.authenticate(strategyName, (err: any, user: any) => {
        if (err) {
          console.error('[Auth] OAuth callback error:', err);
          return res.redirect('/api/login');
        }
        if (!user) {
          return res.redirect('/api/login');
        }

        // Login user with Passport
        req.login(user, (loginErr) => {
          if (loginErr) {
            console.error('[Auth] Login error:', loginErr);
            return res.redirect('/api/login');
          }

          // UNIFIED SESSION FORMAT: Set userId in session for all providers
          const userId = user.claims?.sub;
          if (userId && req.session) {
            req.session.userId = userId;
            req.session.provider = 'replit';

            // CRITICAL: Save session before redirect to prevent race condition
            req.session.save((saveErr) => {
              if (saveErr) {
                console.error('[Auth] Failed to save session after login:', saveErr);
                return res.redirect('/api/login');
              }
              // Redirect AFTER session is persisted to database
              res.redirect('/');
            });
          } else {
            // Fallback if no userId or session
            res.redirect('/');
          }
        });
      })(req, res, next);
    });

    // Logout endpoint - clears session and redirects to Replit logout
    app.get('/api/logout', (req, res) => {
      req.logout((err) => {
        if (err) {
          console.error('Logout error:', err);
          return res.status(500).json({ error: 'Logout failed' });
        }
        res.redirect(
          client.buildEndSessionUrl(config, {
            client_id: process.env.REPL_ID!,
            post_logout_redirect_uri: `${req.protocol}://${req.get('host')}`,
          }).href
        );
      });
    });
  }

  /**
   * Middleware to require authentication
   * Uses unified session format (req.session.userId)
   * Refreshes OAuth tokens if expired (for Replit-specific features)
   */
  requireAuth(): RequestHandler {
    return async (req, res, next) => {
      // Check unified session format
      if (!req.session?.userId) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      // If OAuth tokens exist (Replit login), check if refresh is needed
      const user = req.user as any;
      if (user && user.expires_at && user.refresh_token) {
        const now = Math.floor(Date.now() / 1000);

        // Token expired, try to refresh
        if (now > user.expires_at) {
          try {
            const config = await this.getOidcConfig();
            const tokenResponse = await client.refreshTokenGrant(config, user.refresh_token);
            this.updateUserSession(user, tokenResponse);
          } catch (error) {
            console.error('[Auth] Token refresh failed:', error);
            // Don't block request - session is still valid
          }
        }
      }

      return next();
    };
  }

  /**
   * Extract user ID from authenticated request
   * Uses unified session format (req.session.userId)
   */
  getUserId(req: any): string | undefined {
    return req.session?.userId;
  }

  /**
   * Update user session with new tokens
   */
  private updateUserSession(
    user: any,
    tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers
  ) {
    user.claims = tokens.claims();
    user.access_token = tokens.access_token;
    user.refresh_token = tokens.refresh_token;
    user.expires_at = user.claims?.exp;
  }

  /**
   * Create or update user in database from OIDC claims
   */
  private async upsertUser(claims: any) {
    // Check if user already exists BEFORE upserting
    const existingUser = await storage.getUser(claims['sub']);
    const isNewUser = !existingUser;

    const user = await storage.upsertUser({
      id: claims['sub'],
      email: claims['email'],
      firstName: claims['first_name'],
      lastName: claims['last_name'],
      profileImageUrl: claims['profile_image_url'],
    });

    // Send welcome email ONLY for new users (not on every login)
    // Note: Email failures should never block user creation
    if (isNewUser && user.email) {
      try {
        await emailService.sendWelcomeEmail({
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          locale: user.locale,
        });
      } catch (error) {
        console.error('[Auth] Failed to send welcome email:', error);
        // Don't throw - allow authentication to succeed even if email fails
      }
    }
  }

  /**
   * Dynamically register Passport strategy for request origin
   * Supports multiple domains/ports (important for Replit's dynamic URLs)
   */
  private ensureStrategy(
    protocol: string,
    host: string,
    config: client.Configuration,
    verify: VerifyFunction
  ): string {
    const origin = `${protocol}://${host}`;
    const strategyName = `replitauth:${origin}`;

    if (!this.registeredStrategies.has(strategyName)) {
      const strategy = new Strategy(
        {
          name: strategyName,
          config,
          scope: 'openid email profile offline_access',
          callbackURL: `${origin}/api/callback`,
        },
        verify
      );
      passport.use(strategy);
      this.registeredStrategies.add(strategyName);
    }

    return strategyName;
  }
}
