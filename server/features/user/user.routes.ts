import { Router } from 'express';
import multer from 'multer';
import { authenticate } from '../../shared/middleware/auth';
import { validate } from '../../shared/middleware/validate';
import { asyncHandler } from '../../shared/middleware/async-handler';
import * as handlers from './user.handlers';
import * as schemas from './user.schema';

// Configure multer for file uploads (memory storage)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Only allow images
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

export const userRouter = Router();

/**
 * GET /api/user/profile
 * Get current user profile with subscription and usage data
 * Requires authentication
 */
userRouter.get('/profile', authenticate, asyncHandler(handlers.getProfile));

/**
 * PATCH /api/user/profile
 * Update user profile information
 * Requires authentication and validation
 */
userRouter.patch(
  '/profile',
  authenticate,
  validate(schemas.updateProfile),
  asyncHandler(handlers.updateProfile)
);

/**
 * POST /api/user/avatar
 * Upload avatar image file to user profile
 * Requires authentication and file upload
 */
userRouter.post(
  '/avatar',
  authenticate,
  upload.single('avatar'),
  asyncHandler(handlers.uploadAvatar)
);

/**
 * POST /api/user/change-password
 * Change user password (requires current password)
 * Requires authentication and validation
 */
userRouter.post(
  '/change-password',
  authenticate,
  validate(schemas.changePassword),
  asyncHandler(handlers.changePassword)
);

/**
 * DELETE /api/user/account
 * Delete user account (GDPR compliance)
 * Requires authentication
 */
userRouter.delete('/account', authenticate, asyncHandler(handlers.deleteAccount));

/**
 * POST /api/user/usage/increment
 * Increment usage metric for the current user
 * Requires authentication and validation
 */
userRouter.post(
  '/usage/increment',
  authenticate,
  validate(schemas.incrementUsage),
  asyncHandler(handlers.incrementUsage)
);
