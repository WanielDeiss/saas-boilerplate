import type { Express, RequestHandler } from 'express';
import type { ProviderMetadata } from '../auth.types';

/**
 * Base interface for all authentication providers
 * Implements Strategy Pattern for pluggable authentication
 *
 * ## Unified Session Format (Convention)
 *
 * All providers MUST set the following session data after successful authentication:
 *
 * ```typescript
 * req.session.userId = "user-id"      // REQUIRED: User ID from database
 * req.session.provider = "provider"   // OPTIONAL: Provider name (e.g., "replit", "email", "auth0")
 * ```
 *
 * Providers MAY store additional provider-specific data (e.g., OAuth tokens, refresh tokens)
 * but the unified format ensures all providers work with the same authentication middleware.
 *
 * ## Benefits of Unified Format
 *
 * - Authentication middleware is provider-agnostic (checks req.session.userId)
 * - Multiple providers can coexist without conflicts
 * - Adding new providers requires no middleware changes
 * - Simplified debugging and testing
 *
 * ## Example Implementations
 *
 * **OAuth Provider (Replit, GitHub, Google):**
 * - After OAuth callback: Set `req.session.userId` and `req.session.provider`
 * - Store OAuth tokens in `req.user` (via Passport) for API calls
 * - Use unified format for authentication checks
 *
 * **Email/Password Provider:**
 * - After login: Set `req.session.userId` and `req.session.provider`
 * - No additional data needed
 *
 * **JWT Provider:**
 * - After JWT verification: Set `req.session.userId` and `req.session.provider`
 * - Store JWT claims if needed for authorization
 *
 * ## Each provider (Replit, Email/Password, Supabase) implements this interface
 */
export interface IAuthProvider {
  /** Provider metadata for identification */
  readonly metadata: ProviderMetadata;

  /**
   * Setup provider routes and middleware on the Express app
   * Called once during app initialization in routes.ts
   *
   * @param app - Express application instance
   */
  setup(app: Express): Promise<void>;

  /**
   * Middleware to check if request is authenticated
   * Returns 401 Unauthorized if not authenticated
   *
   * @returns Express RequestHandler middleware
   */
  requireAuth(): RequestHandler;

  /**
   * Extract user ID from the request
   * Used by unified middleware to load full user data
   *
   * @param req - Express request object
   * @returns User ID if authenticated, undefined otherwise
   */
  getUserId(req: any): string | undefined;
}
