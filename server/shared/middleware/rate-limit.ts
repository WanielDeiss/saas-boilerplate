/**
 * Rate Limiting Middleware
 * Prevents brute-force attacks and account enumeration
 */

import rateLimit, { type Options } from 'express-rate-limit';

/**
 * Standard rate limiter for auth endpoints (login, register)
 * Allows 5 requests per 15 minutes per IP
 */
export function createAuthRateLimiter(customOptions?: Partial<Options>) {
  return rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 requests per window
    message: {
      message: 'Too many authentication attempts. Please try again later.',
      retryAfter: '15 minutes',
    },
    standardHeaders: true, // Return rate limit info in headers
    legacyHeaders: false,
    ...customOptions,
  });
}

/**
 * Stricter rate limiter for password reset endpoints
 * Allows 3 requests per 15 minutes per IP
 */
export function createPasswordResetRateLimiter(customOptions?: Partial<Options>) {
  return rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 3, // 3 requests per window
    message: {
      message: 'Too many password reset attempts. Please try again later.',
      retryAfter: '15 minutes',
    },
    standardHeaders: true,
    legacyHeaders: false,
    ...customOptions,
  });
}

/**
 * Loose rate limiter for verification email resend
 * Allows 10 requests per hour per IP
 */
export function createVerificationRateLimiter(customOptions?: Partial<Options>) {
  return rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // 10 requests per window
    message: {
      message: 'Too many verification email requests. Please try again later.',
      retryAfter: '1 hour',
    },
    standardHeaders: true,
    legacyHeaders: false,
    ...customOptions,
  });
}
