import type { Express, RequestHandler, Request, Response, NextFunction } from 'express';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { IAuthProvider } from './base';
import type { ProviderMetadata } from '../auth.types';
import { storage } from '../../../shared/storage';
import { UnauthorizedError, ValidationError } from '../../../shared/lib/errors';

/**
 * Supabase OAuth Provider
 * Supports Google and Apple Sign-In via Supabase Auth
 *
 * Flow:
 * 1. User clicks OAuth button → GET /api/auth/oauth/:provider
 * 2. Server generates Supabase OAuth URL → Redirect to provider
 * 3. Provider authenticates → Redirect back to /api/auth/callback
 * 4. Server exchanges code for session → Upsert user in local DB
 * 5. Set req.session.userId → Redirect to app
 */
export class SupabaseAuthProvider implements IAuthProvider {
  readonly metadata: ProviderMetadata = {
    name: 'Supabase OAuth',
    type: 'oauth',
    requiresPassword: false,
  };

  private supabase: SupabaseClient;
  private callbackUrl: string;

  constructor() {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_ANON_KEY;

    if (!url || !key) {
      throw new Error(
        'Missing Supabase configuration. Set SUPABASE_URL and SUPABASE_ANON_KEY environment variables.'
      );
    }

    this.supabase = createClient(url, key);

    // Determine callback URL based on environment
    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    this.callbackUrl = `${baseUrl}/api/auth/callback`;
  }

  async setup(app: Express): Promise<void> {
    // OAuth initiation endpoints
    app.get('/api/auth/oauth/:provider', this.initiateOAuth);

    // OAuth callback handler
    app.get('/api/auth/callback', this.handleCallback);

    // Get current user
    app.get('/api/auth/user', this.requireAuth(), this.getCurrentUser);

    // Logout
    app.post('/api/logout', this.handleLogout);

    console.log('[SupabaseAuth] Routes registered: /api/auth/oauth/:provider, /api/auth/callback');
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
   * Initiate OAuth flow with specified provider
   * GET /api/auth/oauth/:provider (google, apple, github)
   */
  private initiateOAuth = async (req: Request, res: Response) => {
    const { provider } = req.params;

    // Validate provider
    const supportedProviders = ['google', 'apple', 'github'];
    if (!supportedProviders.includes(provider)) {
      throw new ValidationError(
        `Unsupported OAuth provider: ${provider}. Supported: ${supportedProviders.join(', ')}`
      );
    }

    // Get redirect URL from query params or default to app root
    const redirectTo = (req.query.redirectTo as string) || '/';

    // Store redirect URL in session for after callback
    req.session.oauthRedirect = redirectTo;

    try {
      const { data, error } = await this.supabase.auth.signInWithOAuth({
        provider: provider as 'google' | 'apple' | 'github',
        options: {
          redirectTo: this.callbackUrl,
          scopes: provider === 'google' ? 'email profile' : undefined,
        },
      });

      if (error) {
        throw new Error(`OAuth initiation failed: ${error.message}`);
      }

      if (!data.url) {
        throw new Error('No OAuth URL returned from Supabase');
      }

      // Redirect to OAuth provider
      res.redirect(data.url);
    } catch (error: any) {
      console.error('[SupabaseAuth] OAuth initiation error:', error);
      res.redirect(`/login?error=${encodeURIComponent(error.message || 'OAuth failed')}`);
    }
  };

  /**
   * Handle OAuth callback from provider
   * GET /api/auth/callback?code=...
   */
  private handleCallback = async (req: Request, res: Response) => {
    const { code, error: oauthError, error_description } = req.query;

    // Check for OAuth errors
    if (oauthError) {
      console.error('[SupabaseAuth] OAuth error:', oauthError, error_description);
      return res.redirect(
        `/login?error=${encodeURIComponent((error_description as string) || (oauthError as string))}`
      );
    }

    if (!code || typeof code !== 'string') {
      return res.redirect('/login?error=Missing%20authorization%20code');
    }

    try {
      // Exchange code for session
      const { data: sessionData, error: sessionError } =
        await this.supabase.auth.exchangeCodeForSession(code);

      if (sessionError) {
        throw new Error(`Session exchange failed: ${sessionError.message}`);
      }

      if (!sessionData.user) {
        throw new Error('No user data returned from Supabase');
      }

      const supabaseUser = sessionData.user;

      // Extract user info from Supabase user
      const userData = {
        externalId: supabaseUser.id,
        authProvider: supabaseUser.app_metadata?.provider || 'oauth',
        email: supabaseUser.email!,
        firstName: supabaseUser.user_metadata?.full_name?.split(' ')[0] || supabaseUser.user_metadata?.name?.split(' ')[0] || null,
        lastName: supabaseUser.user_metadata?.full_name?.split(' ').slice(1).join(' ') || supabaseUser.user_metadata?.name?.split(' ').slice(1).join(' ') || null,
        profileImageUrl: supabaseUser.user_metadata?.avatar_url || supabaseUser.user_metadata?.picture || null,
      };

      // Upsert user in local database
      const user = await storage.upsertOAuthUser(userData);

      // Set session (unified format)
      req.session.userId = user.id;
      req.session.provider = 'supabase';

      // Get redirect URL from session or default to dashboard
      const redirectTo = req.session.oauthRedirect || '/';
      delete req.session.oauthRedirect;

      // Save session before redirect
      req.session.save((err) => {
        if (err) {
          console.error('[SupabaseAuth] Session save error:', err);
          return res.redirect('/login?error=Session%20error');
        }
        res.redirect(redirectTo);
      });
    } catch (error: any) {
      console.error('[SupabaseAuth] Callback error:', error);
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
        console.error('[SupabaseAuth] Logout error:', err);
      }
      res.clearCookie('connect.sid');
      res.json({ message: 'Logged out successfully' });
    });
  };
}
