/**
 * Auth Routes
 * Email/Password authentication endpoints
 *
 * These routes are used alongside OAuth providers (Replit, etc.)
 * All routes are prefixed with /api/auth
 */

import { Router } from 'express';
import { validate } from '@server/shared/middleware/validate';
import { asyncHandler } from '@server/shared/middleware/async-handler';
import {
  createAuthRateLimiter,
  createPasswordResetRateLimiter,
  createVerificationRateLimiter
} from '@server/shared/middleware/rate-limit';
import * as handlers from './auth.handlers';
import * as schemas from './auth.schema';

export const authRouter = Router();

// Create rate limiter instances
const authLimiter = createAuthRateLimiter();
const resetLimiter = createPasswordResetRateLimiter();
const verificationLimiter = createVerificationRateLimiter();

/**
 * Register new user
 * POST /api/auth/register
 *
 * Body: { email, password, firstName, lastName }
 * Response: { message, userId }
 */
authRouter.post(
  '/register',
  authLimiter,
  validate(schemas.registerSchema),
  asyncHandler(handlers.register)
);

/**
 * Login with email/password
 * POST /api/auth/login
 *
 * Body: { email, password }
 * Response: { message, user }
 * Side effect: Creates session
 */
authRouter.post(
  '/login',
  authLimiter,
  validate(schemas.loginSchema),
  asyncHandler(handlers.login)
);

/**
 * Verify email with token
 * POST /api/auth/verify-email
 *
 * Body: { token }
 * Response: { message }
 * Side effect: Sets emailVerified = true, sends welcome email
 */
authRouter.post('/verify-email', validate(schemas.verifyEmailSchema), asyncHandler(handlers.verifyEmail));

/**
 * Resend verification email
 * POST /api/auth/resend-verification
 *
 * Body: { email }
 * Response: { message }
 */
authRouter.post(
  '/resend-verification',
  verificationLimiter,
  validate(schemas.resendVerificationSchema),
  asyncHandler(handlers.resendVerification)
);

/**
 * Request password reset
 * POST /api/auth/request-password-reset
 *
 * Body: { email }
 * Response: { message }
 * Side effect: Sends password reset email with token
 */
authRouter.post(
  '/request-password-reset',
  resetLimiter,
  validate(schemas.requestPasswordResetSchema),
  asyncHandler(handlers.requestPasswordReset)
);

/**
 * Reset password with token
 * POST /api/auth/reset-password
 *
 * Body: { token, password }
 * Response: { message }
 * Side effect: Updates user password
 */
authRouter.post(
  '/reset-password',
  resetLimiter,
  validate(schemas.resetPasswordSchema),
  asyncHandler(handlers.resetPassword)
);

/**
 * Logout
 * POST /api/auth/logout
 *
 * Response: { message }
 * Side effect: Destroys session
 */
authRouter.post('/logout', asyncHandler(handlers.logout));

/**
 * Get current authenticated user
 * GET /api/auth/me
 *
 * Response: { user }
 * Requires: Valid session
 */
authRouter.get('/me', asyncHandler(handlers.getCurrentUser));
