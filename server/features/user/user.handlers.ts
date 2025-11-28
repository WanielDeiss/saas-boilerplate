import { Response } from 'express';
import { storage } from '../../shared/storage';
import { NotFoundError, UnauthorizedError, ValidationError } from '../../shared/lib/errors';
import { uploadFile, deleteFile } from '../../shared/lib/file-storage';
import type { AuthRequest } from '../auth/auth.types';
import type { Usage } from '../../../shared/schema';
import bcrypt from 'bcryptjs';

/**
 * Get current user profile with subscription and usage data
 * GET /api/user/profile
 */
export async function getProfile(req: AuthRequest, res: Response) {
  if (!req.userId) {
    throw new UnauthorizedError();
  }

  const userWithSubscription = await storage.getUserWithSubscription(req.userId);

  if (!userWithSubscription) {
    throw new NotFoundError('User not found');
  }

  const { password, ...sanitizedUser } = userWithSubscription;

  // Get current month usage
  const currentPeriod = new Date().toISOString().slice(0, 7); // "2025-11"
  const usageRecords = await storage.getUserUsageByPeriod(req.userId, currentPeriod);

  const apiCallsUsage = usageRecords.find((u: Usage) => u.metric === 'api_calls');

  res.json({
    ...sanitizedUser,
    usage: {
      apiCalls: apiCallsUsage?.value || 0,
      period: currentPeriod,
    },
  });
}

/**
 * Update user profile information
 * PATCH /api/user/profile
 */
export async function updateProfile(req: AuthRequest, res: Response) {
  if (!req.userId) {
    throw new UnauthorizedError();
  }

  const updatedUser = await storage.updateUser(req.userId, req.body);

  if (!updatedUser) {
    throw new NotFoundError('User not found');
  }

  const { password, ...sanitizedUser } = updatedUser;

  res.json({
    message: 'Profile updated successfully',
    user: sanitizedUser,
  });
}

/**
 * Upload avatar image file to user profile
 * POST /api/user/avatar
 */
export async function uploadAvatar(req: AuthRequest & { file?: Express.Multer.File }, res: Response) {
  if (!req.userId) {
    throw new UnauthorizedError();
  }

  if (!req.file) {
    throw new ValidationError('No file uploaded');
  }

  // Get current user to check for existing avatar
  const currentUser = await storage.getUser(req.userId);
  if (!currentUser) {
    throw new NotFoundError('User not found');
  }

  // Upload new file
  const { url } = await uploadFile(
    req.file.buffer,
    req.file.originalname,
    req.userId
  );

  // Delete old avatar if exists
  if (currentUser.profileImageUrl && currentUser.profileImageUrl.startsWith('/uploads/avatars/')) {
    // Extract key from URL (remove /uploads/ prefix)
    const oldKey = currentUser.profileImageUrl.replace('/uploads/', '');
    try {
      await deleteFile(oldKey);
    } catch (error) {
      console.warn('Failed to delete old avatar:', error);
      // Continue even if deletion fails
    }
  }

  // Update user profile with new avatar URL
  const updatedUser = await storage.updateUser(req.userId, { profileImageUrl: url });

  if (!updatedUser) {
    throw new NotFoundError('User not found');
  }

  res.json({
    message: 'Avatar updated successfully',
    avatarUrl: updatedUser.profileImageUrl,
  });
}

/**
 * Delete user account (GDPR compliance)
 * DELETE /api/user/account
 */
export async function deleteAccount(req: AuthRequest, res: Response) {
  if (!req.userId) {
    throw new UnauthorizedError();
  }

  const deleted = await storage.deleteUser(req.userId);

  if (!deleted) {
    throw new NotFoundError('User not found');
  }

  // Clear authentication cookie
  res.clearCookie('token');

  res.json({ message: 'Account deleted successfully' });
}

/**
 * Increment usage metric for the current user
 * POST /api/user/usage/increment
 */
export async function incrementUsage(req: AuthRequest, res: Response) {
  if (!req.userId) {
    throw new UnauthorizedError();
  }

  const { metric, amount } = req.body;
  const currentPeriod = new Date().toISOString().slice(0, 7);

  const usage = await storage.incrementUsage(
    req.userId,
    metric,
    currentPeriod,
    amount
  );

  res.json(usage);
}

/**
 * Change user password
 * POST /api/user/change-password
 */
export async function changePassword(req: AuthRequest, res: Response) {
  if (!req.userId) {
    throw new UnauthorizedError();
  }

  const { currentPassword, newPassword } = req.body;

  // Get current user with password
  const user = await storage.getUser(req.userId);

  if (!user) {
    throw new NotFoundError('User not found');
  }

  // User must have a password (email/password auth)
  if (!user.password) {
    throw new ValidationError('Password change not available for OAuth users');
  }

  // Verify current password
  const isValidPassword = await bcrypt.compare(currentPassword, user.password);

  if (!isValidPassword) {
    throw new ValidationError('Current password is incorrect');
  }

  // Prevent same password
  if (currentPassword === newPassword) {
    throw new ValidationError('New password must be different from current password');
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 12);

  // Update password in database
  await storage.updateUser(req.userId, { password: hashedPassword });

  res.json({ message: 'Password changed successfully' });
}
