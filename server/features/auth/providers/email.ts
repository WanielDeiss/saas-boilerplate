import type { Express, RequestHandler } from 'express';
import type { IAuthProvider } from './base';
import type { ProviderMetadata } from '../auth.types';

/**
 * Email/Password Authentication Provider
 *
 * Implements session-based authentication with email/password
 * Uses the same session storage as Replit Auth for consistency
 *
 * Flows:
 * 1. Registration: User registers → Email verification required → Can login
 * 2. Login: User logs in with email/password → Session created
 * 3. Password Reset: User requests reset → Email with token → New password
 *
 * Environment Variables Required:
 * - SESSION_SECRET: Secret for session encryption (shared with Replit Auth)
 * - DATABASE_URL: PostgreSQL connection string (shared session storage)
 */
export class EmailPasswordProvider implements IAuthProvider {
  readonly metadata: ProviderMetadata = {
    name: 'Email/Password',
    type: 'email',
    requiresPassword: true,
  };

  /**
   * Setup Email/Password auth
   * No routes registered here - routes are handled by auth.routes.ts
   * This provider only handles session validation
   *
   * Note: Session middleware is configured at app-level in server/index.ts
   */
  async setup(app: Express): Promise<void> {
    console.log('[Auth] Email/Password provider initialized');
  }

  /**
   * Middleware to require authentication
   * Checks if user has valid session from email/password login
   */
  requireAuth(): RequestHandler {
    return async (req, res, next) => {
      // Check if session exists and has userId
      if (!req.session || !req.session.userId) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      // Session is valid
      next();
    };
  }

  /**
   * Extract user ID from authenticated request
   */
  getUserId(req: any): string | undefined {
    return req.session?.userId;
  }
}

// Extend express-session types for unified session format
declare module 'express-session' {
  interface SessionData {
    userId?: string;    // REQUIRED: User ID (set by all providers)
    provider?: string;  // OPTIONAL: Provider name for analytics/debugging
    oauthRedirect?: string;  // OPTIONAL: Redirect URL for OAuth flows (Supabase)
  }
}
