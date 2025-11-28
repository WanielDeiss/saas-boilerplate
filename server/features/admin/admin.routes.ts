import { Router } from 'express';
import { authenticate } from '../../shared/middleware/auth';
import { requireAdmin } from '../../shared/middleware/require-role';
import { validate, validateQuery, validateParams } from '../../shared/middleware/validate';
import { asyncHandler } from '../../shared/middleware/async-handler';
import * as handlers from './admin.handlers';
import * as schemas from './admin.schema';

export const adminRouter = Router();

// All admin routes require authentication AND admin role

/**
 * Dashboard Statistics
 * GET /api/admin/stats
 */
adminRouter.get('/stats', authenticate, requireAdmin, asyncHandler(handlers.getStats));

/**
 * User Management
 */
adminRouter.get(
  '/users',
  authenticate,
  requireAdmin,
  validateQuery(schemas.listUsersQuery),
  asyncHandler(handlers.listUsers)
);

adminRouter.post(
  '/users',
  authenticate,
  requireAdmin,
  validate(schemas.createUserBody),
  asyncHandler(handlers.createUser)
);

adminRouter.get(
  '/users/:id',
  authenticate,
  requireAdmin,
  validateParams(schemas.userIdParams),
  asyncHandler(handlers.getUser)
);

adminRouter.patch(
  '/users/:id',
  authenticate,
  requireAdmin,
  validateParams(schemas.userIdParams),
  validate(schemas.updateUserBody),
  asyncHandler(handlers.updateUser)
);

adminRouter.delete(
  '/users/:id',
  authenticate,
  requireAdmin,
  validateParams(schemas.userIdParams),
  asyncHandler(handlers.deleteUser)
);

/**
 * Subscription Management
 */
adminRouter.get(
  '/subscriptions',
  authenticate,
  requireAdmin,
  validateQuery(schemas.listSubscriptionsQuery),
  asyncHandler(handlers.listSubscriptions)
);

/**
 * Usage Analytics
 */
adminRouter.get('/usage', authenticate, requireAdmin, asyncHandler(handlers.getUsageAnalytics));
