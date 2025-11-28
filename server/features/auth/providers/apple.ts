import type { Express, RequestHandler, Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import type { IAuthProvider } from './base';
import type { ProviderMetadata } from '../auth.types';
import { storage } from '../../../shared/storage';
import { UnauthorizedError } from '../../../shared/lib/errors';

/**
 * Direct Apple Sign-In Provider (no third-party proxy)
 *
 * Flow:
 * 1. User clicks "Sign in with Apple" → GET /api/auth/apple
 * 2. Server generates Apple OAuth URL → Redirect to Apple
 * 3. Apple authenticates → Redirect to /api/auth/apple/callback
 * 4. Server exchanges code for ID token → Extract user info
 * 5. Upsert in local DB → Create session → Redirect to app
 *
 * Setup:
 * 1. Apple Developer Account → Create App ID + Service ID
 * 2. Create Private Key for Sign in with Apple
 * 3. Configure return URL: {BASE_URL}/api/auth/apple/callback
 * 4. Set APPLE_* env vars
 *
 * Note: Apple only sends user info on FIRST login. We store it in DB.
 */
export class AppleOAuthProvider implements IAuthProvider {
  readonly metadata: ProviderMetadata = {
    name: 'Apple Sign-In',
    type: 'oauth',
    requiresPassword: false,
  };

  private clientId: string; // Service ID (e.g., com.yourdomain.service)
  private teamId: string;   // Apple Developer Team ID
  private keyId: string;    // Key ID from Apple Developer Portal
  private privateKey: string; // Private key content (P8 file)
  private redirectUri: string;

  constructor() {
    this.clientId = process.env.APPLE_CLIENT_ID || '';
    this.teamId = process.env.APPLE_TEAM_ID || '';
    this.keyId = process.env.APPLE_KEY_ID || '';
    this.privateKey = process.env.APPLE_PRIVATE_KEY || '';

    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    this.redirectUri = `${baseUrl}/api/auth/apple/callback`;

    if (!this.clientId || !this.teamId || !this.keyId || !this.privateKey) {
      throw new Error(
        'Missing Apple Sign-In configuration. Set APPLE_CLIENT_ID, APPLE_TEAM_ID, APPLE_KEY_ID, and APPLE_PRIVATE_KEY environment variables.'
      );
    }

    // Replace escaped newlines in private key (if stored as single-line string)
    this.privateKey = this.privateKey.replace(/\\n/g, '\n');

    console.log(`[AppleOAuth] Redirect URI: ${this.redirectUri}`);
  }

  async setup(app: Express): Promise<void> {
    // OAuth initiation endpoint
    app.get('/api/auth/apple', this.initiateOAuth);

    // OAuth callback handler
    app.post('/api/auth/apple/callback', this.handleCallback);

    // Get current user
    app.get('/api/auth/user', this.requireAuth(), this.getCurrentUser);

    // Logout
    app.post('/api/logout', this.handleLogout);

    console.log('[AppleOAuth] Routes registered: /api/auth/apple, /api/auth/apple/callback');
  }

  requireAuth(): RequestHandler {
    return (req: Request, res: Response, next: NextFunction) => {
      const userId = this.getUserId(req);
      if (!userId) {
        throw new UnauthorizedError('Authentication required');
      }
      next();
    };
  }

  getUserId(req: any): string | undefined {
    return req.session?.userId;
  }

  /**
   * Generate Client Secret (JWT)
   * Apple requires a JWT signed with your private key
   */
  private generateClientSecret(): string {
    const now = Math.floor(Date.now() / 1000);

    const payload = {
      iss: this.teamId,           // Issuer (Team ID)
      iat: now,                   // Issued at
      exp: now + 3600 * 24 * 180, // Expires in 180 days (max allowed)
      aud: 'https://appleid.apple.com',
      sub: this.clientId,         // Subject (Service ID)
    };

    return jwt.sign(payload, this.privateKey, {
      algorithm: 'ES256',
      keyid: this.keyId,
    });
  }

  /**
   * Initiate OAuth flow with Apple
   * GET /api/auth/apple
   */
  private initiateOAuth = (req: Request, res: Response) => {
    // Generate random state for CSRF protection
    const state = Math.random().toString(36).substring(2, 15);
    req.session.oauthState = state;

    // Get redirect URL from query params or default to dashboard
    const redirectTo = (req.query.redirectTo as string) || '/';
    req.session.oauthRedirect = redirectTo;

    // Build Apple OAuth URL
    const authUrl = new URL('https://appleid.apple.com/auth/authorize');
    authUrl.searchParams.set('client_id', this.clientId);
    authUrl.searchParams.set('redirect_uri', this.redirectUri);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('response_mode', 'form_post'); // Apple requires POST callback
    authUrl.searchParams.set('scope', 'email name');
    authUrl.searchParams.set('state', state);

    res.redirect(authUrl.toString());
  };

  /**
   * Handle OAuth callback from Apple
   * POST /api/auth/apple/callback (form_post)
   */
  private handleCallback = async (req: Request, res: Response) => {
    const { code, state, error: oauthError, user: userJson } = req.body;

    // Check for OAuth errors
    if (oauthError) {
      console.error('[AppleOAuth] OAuth error:', oauthError);
      return res.redirect(`/login?error=${encodeURIComponent(oauthError)}`);
    }

    // Verify state (CSRF protection)
    if (!state || state !== req.session.oauthState) {
      console.error('[AppleOAuth] Invalid state:', { received: state, expected: req.session.oauthState });
      return res.redirect('/login?error=Invalid%20state%20parameter');
    }

    if (!code || typeof code !== 'string') {
      return res.redirect('/login?error=Missing%20authorization%20code');
    }

    try {
      // Step 1: Exchange authorization code for ID token
      const clientSecret = this.generateClientSecret();

      const tokenResponse = await fetch('https://appleid.apple.com/auth/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: this.clientId,
          client_secret: clientSecret,
          grant_type: 'authorization_code',
          redirect_uri: this.redirectUri,
        }),
      });

      if (!tokenResponse.ok) {
        const errorData = await tokenResponse.text();
        console.error('[AppleOAuth] Token exchange failed:', errorData);
        throw new Error('Failed to exchange code for token');
      }

      const tokens = await tokenResponse.json();

      // Step 2: Decode ID token to get user info
      const idToken = tokens.id_token;
      const decodedToken = jwt.decode(idToken) as any;

      if (!decodedToken || !decodedToken.sub) {
        throw new Error('Invalid ID token');
      }

      // Step 3: Extract user info
      // Note: Apple only sends 'user' data on FIRST login!
      let firstName = null;
      let lastName = null;
      let email = decodedToken.email;

      // Parse user info if provided (first login only)
      if (userJson) {
        try {
          const userData = typeof userJson === 'string' ? JSON.parse(userJson) : userJson;
          if (userData.name) {
            firstName = userData.name.firstName || null;
            lastName = userData.name.lastName || null;
          }
        } catch (e) {
          console.warn('[AppleOAuth] Failed to parse user data:', e);
        }
      }

      console.log('[AppleOAuth] User authenticated:', {
        sub: decodedToken.sub,
        email,
        name: { firstName, lastName },
      });

      // Step 4: Upsert user in local database
      const user = await storage.upsertOAuthUser({
        externalId: decodedToken.sub,
        authProvider: 'apple',
        email: email || `apple-${decodedToken.sub}@privaterelay.appleid.com`, // Fallback for private relay
        firstName,
        lastName,
        profileImageUrl: null, // Apple doesn't provide profile images
      });

      // Step 5: Create session (unified format)
      req.session.userId = user.id;
      req.session.provider = 'apple';

      // Get redirect URL from session or default to dashboard
      const redirectTo = req.session.oauthRedirect || '/';

      // Clean up session state
      delete req.session.oauthState;
      delete req.session.oauthRedirect;

      // Save session before redirect
      req.session.save((err) => {
        if (err) {
          console.error('[AppleOAuth] Session save error:', err);
          return res.redirect('/login?error=Session%20error');
        }
        console.log('[AppleOAuth] User logged in successfully:', user.id);
        res.redirect(redirectTo);
      });
    } catch (error: any) {
      console.error('[AppleOAuth] Callback error:', error);
      res.redirect(`/login?error=${encodeURIComponent(error.message || 'Authentication failed')}`);
    }
  };

  /**
   * Get current authenticated user
   * GET /api/auth/user
   */
  private getCurrentUser = async (req: Request, res: Response) => {
    const userId = this.getUserId(req);
    if (!userId) {
      throw new UnauthorizedError();
    }

    const userWithSubscription = await storage.getUserWithSubscription(userId);
    if (!userWithSubscription) {
      // Session exists but user doesn't - clear session
      req.session.destroy(() => {});
      throw new UnauthorizedError('User not found');
    }

    // Remove password from response
    const { password, ...sanitizedUser } = userWithSubscription;
    res.json(sanitizedUser);
  };

  /**
   * Logout user
   * POST /api/logout
   */
  private handleLogout = (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        console.error('[AppleOAuth] Logout error:', err);
      }
      res.clearCookie('connect.sid');
      res.json({ message: 'Logged out successfully' });
    });
  };
}
