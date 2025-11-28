/**
 * Auth Token Cleanup
 * Automatically deletes expired verification and password reset tokens
 */

import { db } from '../../db';
import { verificationTokens, passwordResetTokens } from '@shared/schema';
import { sql } from 'drizzle-orm';

// Cleanup job interval (default: 24 hours)
const DEFAULT_CLEANUP_INTERVAL = 24 * 60 * 60 * 1000; // 24 hours

let cleanupJobInterval: NodeJS.Timeout | null = null;

export interface CleanupResult {
  verificationTokensDeleted: number;
  passwordResetTokensDeleted: number;
  timestamp: Date;
}

/**
 * Clean up expired tokens
 * Deletes verification tokens and password reset tokens past their expiry
 */
export async function cleanupExpiredTokens(): Promise<CleanupResult> {
  console.log('[Auth Cleanup] Starting token cleanup...');

  try {
    // Delete expired verification tokens (with 1-hour grace period to prevent race conditions)
    const deletedVerificationTokens = await db
      .delete(verificationTokens)
      .where(sql`${verificationTokens.expiresAt} < NOW() - INTERVAL '1 hour'`)
      .returning();

    // Delete expired password reset tokens (with 1-hour grace period to prevent race conditions)
    const deletedPasswordResetTokens = await db
      .delete(passwordResetTokens)
      .where(sql`${passwordResetTokens.expiresAt} < NOW() - INTERVAL '1 hour'`)
      .returning();

    const result: CleanupResult = {
      verificationTokensDeleted: deletedVerificationTokens.length,
      passwordResetTokensDeleted: deletedPasswordResetTokens.length,
      timestamp: new Date(),
    };

    console.log('[Auth Cleanup] Cleanup complete:', result);

    return result;
  } catch (error) {
    console.error('[Auth Cleanup] Failed to clean up tokens:', error);
    throw error;
  }
}

/**
 * Start automatic token cleanup job
 * @param intervalMs - Cleanup interval in milliseconds (default: 24 hours)
 * @param runImmediately - Run cleanup immediately on start (default: false)
 */
export function startTokenCleanupJob(
  intervalMs: number = DEFAULT_CLEANUP_INTERVAL,
  runImmediately: boolean = false
): void {
  if (cleanupJobInterval) {
    console.warn('[Auth Cleanup] Cleanup job already running');
    return;
  }

  console.log(`[Auth Cleanup] Starting cleanup job (interval: ${intervalMs}ms)`);

  // Run immediately if requested
  if (runImmediately) {
    cleanupExpiredTokens().catch((error) => {
      console.error('[Auth Cleanup] Initial cleanup failed:', error);
    });
  }

  // Schedule recurring cleanup
  cleanupJobInterval = setInterval(() => {
    cleanupExpiredTokens().catch((error) => {
      console.error('[Auth Cleanup] Scheduled cleanup failed:', error);
    });
  }, intervalMs);
}

/**
 * Stop automatic token cleanup job
 */
export function stopTokenCleanupJob(): void {
  if (cleanupJobInterval) {
    clearInterval(cleanupJobInterval);
    cleanupJobInterval = null;
    console.log('[Auth Cleanup] Cleanup job stopped');
  }
}

/**
 * Graceful shutdown handler
 */
export function shutdownCleanupJob(): void {
  stopTokenCleanupJob();
}
