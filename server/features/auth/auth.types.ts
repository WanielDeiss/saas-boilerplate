import type { Request } from 'express';

/**
 * Authenticated user session data
 * Unified across all auth providers
 */
export interface AuthenticatedUser {
  id: string;
  email: string | null;
  firstName?: string | null;
  lastName?: string | null;
  profileImageUrl?: string | null;
  role: 'user' | 'admin';
  emailVerified: boolean;
}

/**
 * Extended Express Request with auth data
 * Use this type in handlers that require authentication
 */
export interface AuthRequest extends Request {
  authUser?: AuthenticatedUser;
  userId?: string;
}

/**
 * Provider metadata for identification and capabilities
 */
export interface ProviderMetadata {
  name: string;
  type: 'oauth' | 'email' | 'magic-link';
  requiresPassword: boolean;
}
