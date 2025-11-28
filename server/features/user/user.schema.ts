import { z } from 'zod';

/**
 * Schema for updating user profile
 * PATCH /api/user/profile
 */
export const updateProfile = z.object({
  firstName: z.string().min(1).max(100).optional(),
  lastName: z.string().min(1).max(100).optional(),
  avatarUrl: z.string().url().optional(),
  locale: z.enum(['en', 'de']).optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfile>;

/**
 * Schema for uploading avatar URL
 * POST /api/user/avatar
 */
export const uploadAvatar = z.object({
  avatarUrl: z.string().url({ message: 'Must be a valid URL' }),
});

export type UploadAvatarInput = z.infer<typeof uploadAvatar>;

/**
 * Schema for incrementing usage metric
 * POST /api/user/usage/increment
 */
export const incrementUsage = z.object({
  metric: z.enum(['api_calls', 'storage_gb'], {
    errorMap: () => ({ message: 'Metric must be either api_calls or storage_gb' }),
  }),
  amount: z.number().positive().max(1000, { message: 'Amount must be between 1 and 1000' }),
});

export type IncrementUsageInput = z.infer<typeof incrementUsage>;

/**
 * Schema for changing password
 * POST /api/user/change-password
 */
export const changePassword = z.object({
  currentPassword: z.string().min(8, { message: 'Current password must be at least 8 characters' }),
  newPassword: z.string().min(8, { message: 'New password must be at least 8 characters' }),
});

export type ChangePasswordInput = z.infer<typeof changePassword>;
