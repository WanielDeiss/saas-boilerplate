import type { IAuthProvider } from '../../../features/auth/providers/base';
import { ReplitAuthProvider } from '../../../features/auth/providers/replit';
import { EmailPasswordProvider } from '../../../features/auth/providers/email';
import { GoogleOAuthProvider } from '../../../features/auth/providers/google';
import { AppleOAuthProvider } from '../../../features/auth/providers/apple';
import { SupabaseAuthProvider } from '../../../features/auth/providers/supabase';

/**
 * Manages the active authentication provider
 * Implements Singleton Pattern - one active provider per app instance
 *
 * Usage:
 *   const provider = authProviderManager.initialize('replit');
 *   await provider.setup(app);
 */
class AuthProviderManager {
  private activeProvider: IAuthProvider | null = null;

  /**
   * Initialize auth provider based on configuration
   *
   * @param providerType - Type of auth provider to use. Defaults to AUTH_PROVIDER env var or 'replit'
   * @returns Initialized auth provider instance
   * @throws Error if unknown provider type
   */
  initialize(providerType?: string): IAuthProvider {
    if (this.activeProvider) {
      return this.activeProvider;
    }

    // Default to Email/Password Auth
    const type = providerType || process.env.AUTH_PROVIDER || 'email';

    switch (type) {
      case 'replit':
        this.activeProvider = new ReplitAuthProvider();
        break;

      case 'email':
        this.activeProvider = new EmailPasswordProvider();
        break;

      case 'google':
        this.activeProvider = new GoogleOAuthProvider();
        break;

      case 'apple':
        this.activeProvider = new AppleOAuthProvider();
        break;

      case 'supabase':
        this.activeProvider = new SupabaseAuthProvider();
        break;

      default:
        throw new Error(
          `Unknown auth provider: ${type}. Supported providers: replit, email, google, apple, supabase`
        );
    }

    console.log(`[Auth] Initialized provider: ${this.activeProvider.metadata.name}`);
    return this.activeProvider;
  }

  /**
   * Get the active provider instance
   *
   * @returns Active auth provider
   * @throws Error if provider not initialized
   */
  getProvider(): IAuthProvider {
    if (!this.activeProvider) {
      throw new Error('Auth provider not initialized. Call initialize() first in routes.ts');
    }
    return this.activeProvider;
  }

  /**
   * Reset provider (mainly for testing)
   */
  reset(): void {
    this.activeProvider = null;
  }
}

/**
 * Singleton instance
 * Import this in routes.ts and middleware
 */
export const authProviderManager = new AuthProviderManager();
