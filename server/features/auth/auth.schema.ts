/**
 * Auth Validation Schemas
 * Zod schemas for email/password authentication endpoints
 */

import { z } from 'zod';

/**
 * Password validation schema
 * Requirements:
 * - 8-128 characters
 * - At least one lowercase letter
 * - At least one uppercase letter
 * - At least one number
 * - At least one special character
 */
const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password is too long (max 128 characters)')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(
    /[^a-zA-Z0-9]/,
    'Password must contain at least one special character (!@#$%^&* etc.)'
  );

/**
 * Register Schema
 * POST /api/auth/register
 */
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: passwordSchema,
  firstName: z.string().min(1, 'First name is required').max(255),
  lastName: z.string().min(1, 'Last name is required').max(255),
});

export type RegisterBody = z.infer<typeof registerSchema>;

/**
 * Login Schema
 * POST /api/auth/login
 */
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  // Note: Don't validate password strength on login (user may have old weak password)
});

export type LoginBody = z.infer<typeof loginSchema>;

/**
 * Verify Email Schema
 * POST /api/auth/verify-email
 */
export const verifyEmailSchema = z.object({
  token: z.string().min(1, 'Verification token is required'),
});

export type VerifyEmailBody = z.infer<typeof verifyEmailSchema>;

/**
 * Request Password Reset Schema
 * POST /api/auth/request-password-reset
 */
export const requestPasswordResetSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export type RequestPasswordResetBody = z.infer<typeof requestPasswordResetSchema>;

/**
 * Reset Password Schema
 * POST /api/auth/reset-password
 */
export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: passwordSchema,
});

export type ResetPasswordBody = z.infer<typeof resetPasswordSchema>;

/**
 * Resend Verification Email Schema
 * POST /api/auth/resend-verification
 */
export const resendVerificationSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export type ResendVerificationBody = z.infer<typeof resendVerificationSchema>;
