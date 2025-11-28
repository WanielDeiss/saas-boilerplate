/**
 * Auth Handlers
 * Business logic for email/password authentication
 */

import type { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { storage } from '@server/shared/storage';
import { emailService } from '../email/email.service';
import {
  ConflictError,
  NotFoundError,
  ValidationError,
  UnauthorizedError,
} from '@server/shared/lib/errors';
import type {
  RegisterBody,
  LoginBody,
  VerifyEmailBody,
  RequestPasswordResetBody,
  ResetPasswordBody,
  ResendVerificationBody,
} from './auth.schema';

/**
 * Generate secure random token
 */
function generateToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Calculate expiration date for tokens
 * @param hours - Number of hours until expiration
 */
function getExpirationDate(hours: number): Date {
  const expiry = new Date();
  expiry.setHours(expiry.getHours() + hours);
  return expiry;
}

/**
 * Register new user
 * POST /api/auth/register
 *
 * Flow:
 * 1. Check if user already exists
 * 2. Hash password
 * 3. Create user (emailVerified = false)
 * 4. Generate verification token
 * 5. Send verification email
 */
export async function register(req: Request, res: Response): Promise<void> {
  const { email, password, firstName, lastName } = req.body as RegisterBody;

  // Check if user already exists
  const existingUser = await storage.getUserByEmail(email);
  if (existingUser) {
    // User-friendly response instead of error
    res.status(200).json({
      emailExists: true,
      message: 'An account with this email already exists. Please login instead.',
      email: email,
    });
    return;
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create user
  const user = await storage.createUser({
    email,
    password: hashedPassword,
    firstName,
    lastName,
    emailVerified: false, // Will be set to true by storage for first user
    locale: 'en',
    role: 'user', // Will be set to 'admin' by storage for first user
  });

  // Create free tier subscription for new user
  await storage.createSubscription({
    userId: user.id,
    tier: 'free',
    status: 'active',
  });
  console.log(`[Auth] ✨ Created free tier subscription for new user: ${user.id}`);

  // Skip email verification for first user (auto-verified admin)
  if (!user.emailVerified) {
    // Generate verification token (24 hours expiry)
    const token = generateToken();
    const expiresAt = getExpirationDate(24);

    await storage.createVerificationToken({
      userId: user.id,
      token,
      expiresAt,
    });

    // Send verification email
    await emailService.sendEmailVerification(user.email!, token, user.locale);

    res.status(201).json({
      message: 'Registration successful. Please check your email to verify your account.',
      userId: user.id,
    });
  } else {
    // First user - auto-verified, no email needed
    console.log(`[Auth] 🎉 First user registered and auto-verified as admin: ${user.id}`);

    // Send welcome email directly
    await emailService.sendWelcomeEmail({
      email: user.email!,
      firstName: user.firstName!,
      lastName: user.lastName,
      locale: user.locale,
    });

    res.status(201).json({
      message: 'Registration successful. You can now login as admin.',
      userId: user.id,
      isFirstUser: true,
      autoVerified: true,
    });
  }
}

/**
 * Login with email/password
 * POST /api/auth/login
 *
 * Flow:
 * 1. Find user by email
 * 2. Verify password
 * 3. Check if email is verified
 * 4. Create session
 */
export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body as LoginBody;

  // Find user
  const user = await storage.getUserByEmail(email);
  if (!user || !user.password) {
    throw new UnauthorizedError('Invalid email or password');
  }

  // Verify password
  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) {
    throw new UnauthorizedError('Invalid email or password');
  }

  // Check if email is verified
  if (!user.emailVerified) {
    throw new UnauthorizedError(
      'Email not verified. Please check your email for verification link.'
    );
  }

  // Create session with regeneration to prevent session fixation
  if (req.session) {
    await new Promise<void>((resolve, reject) => {
      req.session.regenerate((err) => {
        if (err) {
          reject(err);
        } else {
          // Set user data on NEW session
          req.session.userId = user.id;
          req.session.provider = 'email';
          req.session.save((saveErr) => {
            if (saveErr) reject(saveErr);
            else resolve();
          });
        }
      });
    });
  }

  // Return user data (without password)
  const { password: _, ...userWithoutPassword } = user;
  res.json({
    message: 'Login successful',
    user: userWithoutPassword,
  });
}

/**
 * Verify email with token
 * POST /api/auth/verify-email
 *
 * Flow:
 * 1. Find token
 * 2. Check if expired
 * 3. Update user emailVerified = true
 * 4. Delete token
 * 5. Send welcome email
 */
export async function verifyEmail(req: Request, res: Response): Promise<void> {
  const { token } = req.body as VerifyEmailBody;

  // Find token
  const verificationToken = await storage.getVerificationToken(token);
  if (!verificationToken) {
    throw new NotFoundError('Invalid or expired verification token');
  }

  // Check if expired
  if (new Date() > new Date(verificationToken.expiresAt)) {
    await storage.deleteVerificationToken(token);
    throw new UnauthorizedError('Verification token has expired. Please request a new one.');
  }

  // Get user
  const user = await storage.getUser(verificationToken.userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Update user
  await storage.updateUser(user.id, { emailVerified: true });

  // Delete token
  await storage.deleteVerificationToken(token);

  // Send welcome email
  await emailService.sendWelcomeEmail({
    email: user.email!,
    firstName: user.firstName!,
    lastName: user.lastName,
    locale: user.locale,
  });

  res.json({
    message: 'Email verified successfully. You can now login.',
  });
}

/**
 * Resend verification email
 * POST /api/auth/resend-verification
 *
 * Flow:
 * 1. Find user
 * 2. Check if already verified
 * 3. Delete old tokens
 * 4. Generate new token
 * 5. Send verification email
 */
export async function resendVerification(req: Request, res: Response): Promise<void> {
  const { email } = req.body as ResendVerificationBody;

  // Find user
  const user = await storage.getUserByEmail(email);
  if (!user) {
    // Don't reveal if user exists or not
    res.json({
      message: 'If an account exists with this email, a verification link has been sent.',
    });
    return;
  }

  // Check if already verified
  if (user.emailVerified) {
    throw new ValidationError('Email is already verified');
  }

  // Generate new token and replace old ones atomically
  const token = generateToken();
  const expiresAt = getExpirationDate(24);

  await storage.replaceVerificationToken(user.id, {
    token,
    expiresAt,
  });

  // Send verification email
  await emailService.sendEmailVerification(user.email!, token, user.locale);

  res.json({
    message: 'Verification email sent. Please check your inbox.',
  });
}

/**
 * Request password reset
 * POST /api/auth/request-password-reset
 *
 * Flow:
 * 1. Find user
 * 2. Delete old reset tokens
 * 3. Generate new reset token
 * 4. Send password reset email
 */
export async function requestPasswordReset(req: Request, res: Response): Promise<void> {
  const { email } = req.body as RequestPasswordResetBody;

  // Find user
  const user = await storage.getUserByEmail(email);
  if (!user) {
    // Don't reveal if user exists or not (security best practice)
    res.json({
      message: 'If an account exists with this email, a password reset link has been sent.',
    });
    return;
  }

  // Generate new token and replace old ones atomically
  const token = generateToken();
  const expiresAt = getExpirationDate(1);

  await storage.replacePasswordResetToken(user.id, {
    token,
    expiresAt,
  });

  // Send password reset email
  await emailService.sendPasswordResetEmail(
    user.email!,
    token,
    user.locale
  );

  res.json({
    message: 'If an account exists with this email, a password reset link has been sent.',
  });
}

/**
 * Reset password with token
 * POST /api/auth/reset-password
 *
 * Flow:
 * 1. Find token
 * 2. Check if expired
 * 3. Hash new password
 * 4. Update user password
 * 5. Delete token
 * 6. Delete all other reset tokens for this user
 */
export async function resetPassword(req: Request, res: Response): Promise<void> {
  const { token, password } = req.body as ResetPasswordBody;

  // Find token
  const resetToken = await storage.getPasswordResetToken(token);
  if (!resetToken) {
    throw new NotFoundError('Invalid or expired reset token');
  }

  // Check if expired
  if (new Date() > new Date(resetToken.expiresAt)) {
    await storage.deletePasswordResetToken(token);
    throw new UnauthorizedError('Reset token has expired. Please request a new one.');
  }

  // Get user
  const user = await storage.getUser(resetToken.userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Update user password
  await storage.updateUser(user.id, { password: hashedPassword });

  // Delete all reset tokens for this user
  await storage.deletePasswordResetTokensByUserId(user.id);

  // Regenerate session if user is logged in (password change invalidates old sessions)
  if (req.session && req.session.userId === user.id) {
    await new Promise<void>((resolve, reject) => {
      req.session.regenerate((err) => {
        if (err) {
          // Don't fail the password reset if session regeneration fails
          console.error('[Auth] Failed to regenerate session after password reset:', err);
          resolve();
        } else {
          // Restore user session
          req.session.userId = user.id;
          req.session.provider = 'email';
          req.session.save((saveErr) => {
            if (saveErr) {
              console.error('[Auth] Failed to save session after password reset:', saveErr);
            }
            resolve();
          });
        }
      });
    });
  }

  res.json({
    message: 'Password reset successful. You can now login with your new password.',
  });
}

/**
 * Logout
 * POST /api/auth/logout
 *
 * Destroys session and clears cookie
 */
export async function logout(req: Request, res: Response): Promise<void> {
  if (req.session) {
    await new Promise<void>((resolve, reject) => {
      req.session.destroy((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  // Clear session cookie from client
  res.clearCookie('connect.sid');

  res.json({
    message: 'Logout successful',
  });
}

/**
 * Get current authenticated user
 * GET /api/auth/me
 */
export async function getCurrentUser(req: Request, res: Response): Promise<void> {
  const userId = req.session?.userId;

  if (!userId) {
    throw new UnauthorizedError('Not authenticated');
  }

  const user = await storage.getUser(userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Return user data (without password)
  const { password, ...userWithoutPassword } = user;
  res.json({
    user: userWithoutPassword,
  });
}
