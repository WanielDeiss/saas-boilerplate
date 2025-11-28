import type { Express, RequestHandler, Request, Response, NextFunction } from 'express';
import type { IAuthProvider } from './base';
import type { ProviderMetadata } from '../auth.types';
import { storage } from '../../../shared/storage';
import { UnauthorizedError } from '../../../shared/lib/errors';

/**
 * Direct Google OAuth Provider (no third-party proxy)
 *
 * Flow:
 * 1. User clicks "Login with Google" → GET /api/auth/google
 * 2. Server generates Google OAuth URL → Redirect to Google
 * 3. Google authenticates → Redirect to /api/auth/google/callback
 * 4. Server exchanges code for user info → Upsert in local DB
 * 5. Set req.session.userId → Redirect to app
 *
 * Setup:
 * 1. Google Cloud Console → Create OAuth 2.0 Client ID
 * 2. Add redirect URI: {BASE_URL}/api/auth/google/callback
 * 3. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env
 */
export class GoogleOAuthProvider implements IAuthProvider {
  readonly metadata: ProviderMetadata = {
    name: 'Google OAuth',
    type: 'oauth',
    requiresPassword: false,
  };

  private clientId: string;
  private clientSecret: string;
  private redirectUri: string;

  constructor() {
    this.clientId = process.env.GOOGLE_CLIENT_ID || '';
    this.clientSecret = process.env.GOOGLE_CLIENT_SECRET || '';

    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    this.redirectUri = `${baseUrl}/api/auth/google/callback`;

    if (!this.clientId || !this.clientSecret) {
      throw new Error(
        'Missing Google OAuth configuration. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET environment variables.'
      );
    }

    console.log(`[GoogleOAuth] Redirect URI: ${this.redirectUri}`);
  }

  async setup(app: Express): Promise<void> {
    // OAuth initiation endpoint
    app.get('/api/auth/google', this.initiateOAuth);

    // OAuth callback handler
    app.get('/api/auth/google/callback', this.handleCallback);

    // Get current user
    app.get('/api/auth/user', this.requireAuth(), this.getCurrentUser);

    // Logout
    app.post('/api/logout', this.handleLogout);

    console.log('[GoogleOAuth] Routes registered: /api/auth/google, /api/auth/google/callback');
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
   * Initiate OAuth flow with Google
   * GET /api/auth/google
   */
  private initiateOAuth = (req: Request, res: Response) => {
    // Generate random state for CSRF protection
    const state = Math.random().toString(36).substring(2, 15);
    req.session.oauthState = state;

    // Get redirect URL from query params or default to dashboard
    const redirectTo = (req.query.redirectTo as string) || '/';
    req.session.oauthRedirect = redirectTo;

    // Build Google OAuth URL
    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', this.clientId);
    authUrl.searchParams.set('redirect_uri', this.redirectUri);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', 'openid email profile');
    authUrl.searchParams.set('state', state);
    authUrl.searchParams.set('access_type', 'offline');
    authUrl.searchParams.set('prompt', 'consent');

    res.redirect(authUrl.toString());
  };

  /**
   * Handle OAuth callback from Google
   * GET /api/auth/google/callback?code=...&state=...
   */
  private handleCallback = async (req: Request, res: Response) => {
    const { code, state, error: oauthError } = req.query;

    // Check for OAuth errors
    if (oauthError) {
      console.error('[GoogleOAuth] OAuth error:', oauthError);
      return res.redirect(`/login?error=${encodeURIComponent(oauthError as string)}`);
    }

    // Verify state (CSRF protection)
    if (!state || state !== req.session.oauthState) {
      console.error('[GoogleOAuth] Invalid state:', { received: state, expected: req.session.oauthState });
      return res.redirect('/login?error=Invalid%20state%20parameter');
    }

    if (!code || typeof code !== 'string') {
      return res.redirect('/login?error=Missing%20authorization%20code');
    }

    try {
      // Step 1: Exchange authorization code for access token
      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: this.clientId,
          client_secret: this.clientSecret,
          redirect_uri: this.redirectUri,
          grant_type: 'authorization_code',
        }),
      });

      if (!tokenResponse.ok) {
        const errorData = await tokenResponse.text();
        console.error('[GoogleOAuth] Token exchange failed:', errorData);
        throw new Error('Failed to exchange code for token');
      }

      const tokens = await tokenResponse.json();

      // Step 2: Get user info from Google
      const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });

      if (!userInfoResponse.ok) {
        const errorData = await userInfoResponse.text();
        console.error('[GoogleOAuth] User info fetch failed:', errorData);
        throw new Error('Failed to get user info');
      }

      const googleUser = await userInfoResponse.json();

      console.log('[GoogleOAuth] User authenticated:', {
        id: googleUser.id,
        email: googleUser.email,
        name: googleUser.name,
      });

      // Step 3: Upsert user in local database
      const user = await storage.upsertOAuthUser({
        externalId: googleUser.id,
        authProvider: 'google',
        email: googleUser.email,
        firstName: googleUser.given_name || null,
        lastName: googleUser.family_name || null,
        profileImageUrl: googleUser.picture || null,
      });

      // Step 4: Create session (unified format)
      req.session.userId = user.id;
      req.session.provider = 'google';

      // Get redirect URL from session or default to dashboard
      const redirectTo = req.session.oauthRedirect || '/';

      // Clean up session state
      delete req.session.oauthState;
      delete req.session.oauthRedirect;

      // Save session before redirect
      req.session.save((err) => {
        if (err) {
          console.error('[GoogleOAuth] Session save error:', err);
          return res.redirect('/login?error=Session%20error');
        }
        console.log('[GoogleOAuth] User logged in successfully:', user.id);
        res.redirect(redirectTo);
      });
    } catch (error: any) {
      console.error('[GoogleOAuth] Callback error:', error);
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
        console.error('[GoogleOAuth] Logout error:', err);
      }
      res.clearCookie('connect.sid');
      res.json({ message: 'Logged out successfully' });
    });
  };
}
