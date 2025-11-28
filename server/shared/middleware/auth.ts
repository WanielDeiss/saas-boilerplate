import type { Request, Response, NextFunction } from 'express';
import { storage } from '../storage';
import type { AuthenticatedUser } from '../../features/auth/auth.types';

/**
 * Extend Express Request with auth data
 * Used by all authenticated routes
 */
declare global {
  namespace Express {
    interface Request {
      userId?: string;
      authUser?: AuthenticatedUser;
    }
  }
}

/**
 * Unified authentication middleware
 * Provider-agnostic - works with all auth providers using unified session format
 *
 * This middleware:
 * 1. Checks req.session.userId (unified format set by all providers)
 * 2. Loads full user data from database
 * 3. Attaches user to request
 *
 * All auth providers MUST set req.session.userId after successful authentication.
 * See IAuthProvider interface documentation for details.
 *
 * Usage:
 *   router.get('/profile', authenticate, handler);
 *
 * @param req - Express request
 * @param res - Express response
 * @param next - Express next function
 */
export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    // Check unified session format (all providers use this)
    const userId = req.session?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Load full user from database
    const user = await storage.getUser(userId);

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    // Attach to request (unified interface)
    const authenticatedUser: AuthenticatedUser = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      profileImageUrl: user.profileImageUrl,
      role: user.role,
      emailVerified: user.emailVerified,
    };
    req.authUser = authenticatedUser;
    req.userId = user.id;

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
}

/**
 * Optional authentication middleware
 * Continues even if not authenticated (for public endpoints with optional auth)
 *
 * Usage:
 *   router.get('/posts', optionalAuth, handler);
 *   // handler can check req.authUser to see if user is logged in
 *
 * @param req - Express request
 * @param res - Express response
 * @param next - Express next function
 */
export async function optionalAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.session?.userId;

    if (!userId) {
      // No authentication, continue without user
      next();
      return;
    }

    // User is authenticated, load user data
    await authenticate(req, res, next);
  } catch (error) {
    // If authentication fails, continue without user
    next();
  }
}

/**
 * Admin authorization middleware
 * Must be used after authenticate middleware
 * Checks if authenticated user has admin role
 *
 * Usage:
 *   router.post('/admin-only', authenticate, requireAdmin, handler);
 *
 * @param req - Express request (must have req.authUser from authenticate)
 * @param res - Express response
 * @param next - Express next function
 */
export function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (!req.authUser) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  if (req.authUser.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  next();
}

// Re-export types for handlers
export type { AuthenticatedUser, AuthRequest } from '../../features/auth/auth.types';
