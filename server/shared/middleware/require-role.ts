import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { ForbiddenError } from '../lib/errors';

/**
 * Middleware to require a specific user role
 *
 * Must be used after authenticate middleware
 *
 * @param role - Required role ('admin' or 'user')
 * @returns Express middleware
 *
 * @example
 * router.get('/admin/users',
 *   authenticate,
 *   requireRole('admin'),
 *   handlers.listUsers
 * );
 */
export function requireRole(role: 'admin' | 'user') {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.authUser) {
      throw new ForbiddenError('Authentication required');
    }

    if (req.authUser.role !== role) {
      throw new ForbiddenError(`${role} role required`);
    }

    next();
  };
}

/**
 * Middleware to require admin role
 * Shorthand for requireRole('admin')
 *
 * @example
 * router.get('/admin/users',
 *   authenticate,
 *   requireAdmin,
 *   handlers.listUsers
 * );
 */
export const requireAdmin = requireRole('admin');
