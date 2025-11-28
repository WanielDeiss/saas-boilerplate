# Auth Technical Debt Fixes - Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Fix 5 critical security vulnerabilities and 5 important architectural issues in the email authentication implementation identified by code review.

**Architecture:** This plan follows TDD principles (RED-GREEN-REFACTOR) and the project's architectural patterns (Strategy Pattern, Repository Pattern, Separation of Concerns). Changes are grouped into atomic, testable tasks with frequent commits.

**Tech Stack:** TypeScript, Express.js, Drizzle ORM, PostgreSQL, bcrypt, Zod, express-rate-limit

**Priority:** HIGH - Contains critical security fixes that block production deployment.

---

## Phase 1: Critical Security Fixes 🔴

### Task 1: Add Rate Limiting Middleware

**Goal:** Prevent brute-force attacks and account enumeration on auth endpoints.

**Files:**
- Create: `server/shared/middleware/rate-limit.ts`
- Modify: `server/features/auth/auth.routes.ts`

**Step 1: Write the failing test**

Create `server/shared/middleware/__tests__/rate-limit.test.ts`:

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import express from 'express';
import { createAuthRateLimiter, createPasswordResetRateLimiter } from '../rate-limit';

describe('Rate Limit Middleware', () => {
  let app: express.Application;

  beforeEach(() => {
    app = express();
    app.use(express.json());
  });

  it('should allow requests under the limit', async () => {
    const limiter = createAuthRateLimiter();
    app.post('/test', limiter, (req, res) => res.json({ success: true }));

    const response = await request(app).post('/test').send({});
    expect(response.status).toBe(200);
  });

  it('should block requests over the limit', async () => {
    const limiter = createAuthRateLimiter({ windowMs: 1000, max: 2 });
    app.post('/test', limiter, (req, res) => res.json({ success: true }));

    // Make 2 requests (should succeed)
    await request(app).post('/test').send({});
    await request(app).post('/test').send({});

    // 3rd request should fail
    const response = await request(app).post('/test').send({});
    expect(response.status).toBe(429);
    expect(response.body.message).toContain('Too many attempts');
  });

  it('should have stricter limits for password reset', async () => {
    const authLimiter = createAuthRateLimiter({ windowMs: 1000, max: 5 });
    const resetLimiter = createPasswordResetRateLimiter({ windowMs: 1000, max: 3 });

    // Auth endpoints allow 5
    app.post('/auth', authLimiter, (req, res) => res.json({ success: true }));
    // Reset endpoints allow 3
    app.post('/reset', resetLimiter, (req, res) => res.json({ success: true }));

    // Make 4 auth requests (should succeed)
    for (let i = 0; i < 4; i++) {
      const res = await request(app).post('/auth').send({});
      expect(res.status).toBe(200);
    }

    // Make 3 reset requests, 3rd should fail
    await request(app).post('/reset').send({});
    await request(app).post('/reset').send({});
    const res = await request(app).post('/reset').send({});
    expect(res.status).toBe(429);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- server/shared/middleware/__tests__/rate-limit.test.ts`
Expected: FAIL with "Cannot find module '../rate-limit'"

**Step 3: Write minimal implementation**

Create `server/shared/middleware/rate-limit.ts`:

```typescript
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
```

**Step 4: Install express-rate-limit dependency**

Run: `npm install express-rate-limit`
Expected: Package installed successfully

**Step 5: Run test to verify it passes**

Run: `npm test -- server/shared/middleware/__tests__/rate-limit.test.ts`
Expected: PASS (3 tests)

**Step 6: Apply rate limiters to auth routes**

Edit `server/features/auth/auth.routes.ts`:

```typescript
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
 */
authRouter.post(
  '/verify-email',
  validate(schemas.verifyEmailSchema),
  asyncHandler(handlers.verifyEmail)
);

/**
 * Resend verification email
 * POST /api/auth/resend-verification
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
 */
authRouter.post('/logout', asyncHandler(handlers.logout));

/**
 * Get current authenticated user
 * GET /api/auth/me
 */
authRouter.get('/me', asyncHandler(handlers.getCurrentUser));
```

**Step 7: Manual test rate limiting**

Run server: `npm run dev`

Test:
```bash
# Should succeed
for i in {1..5}; do curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d '{"email":"test@test.com","password":"test"}'; done

# 6th request should fail with 429
curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d '{"email":"test@test.com","password":"test"}'
```

Expected: First 5 succeed, 6th returns 429 with "Too many authentication attempts"

**Step 8: Commit**

```bash
git add server/shared/middleware/rate-limit.ts server/shared/middleware/__tests__/rate-limit.test.ts server/features/auth/auth.routes.ts package.json package-lock.json
git commit -m "feat(auth): add rate limiting to prevent brute-force attacks

- Add rate limiter middleware with 3 presets (auth, reset, verification)
- Apply strict limits: 5 login/register per 15min, 3 password resets per 15min
- Add tests for rate limiting behavior
- Fixes critical security vulnerability: brute-force attacks"
```

---

### Task 2: Fix Session Fixation Vulnerability

**Goal:** Regenerate session ID after login to prevent session hijacking.

**Files:**
- Modify: `server/features/auth/auth.handlers.ts:112-152` (login handler)
- Modify: `server/features/auth/auth.handlers.ts:315-348` (resetPassword handler)

**Step 1: Write the failing test**

Create `server/features/auth/__tests__/auth.handlers.test.ts`:

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Request, Response } from 'express';
import * as handlers from '../auth.handlers';
import { storage } from '@server/shared/storage';

// Mock dependencies
vi.mock('@server/shared/storage');
vi.mock('../../email/email.service');

describe('Auth Handlers - Session Security', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let jsonSpy: any;
  let statusSpy: any;

  beforeEach(() => {
    jsonSpy = vi.fn();
    statusSpy = vi.fn().mockReturnThis();

    mockRes = {
      json: jsonSpy,
      status: statusSpy,
    };

    vi.clearAllMocks();
  });

  describe('login', () => {
    it('should regenerate session on successful login', async () => {
      const regenerateSpy = vi.fn((cb) => cb(null));
      const saveSpy = vi.fn((cb) => cb(null));

      mockReq = {
        body: { email: 'test@example.com', password: 'password123' },
        session: {
          regenerate: regenerateSpy,
          save: saveSpy,
          userId: undefined,
          provider: undefined,
        } as any,
      };

      // Mock storage.getUserByEmail
      vi.mocked(storage.getUserByEmail).mockResolvedValue({
        id: 'user-123',
        email: 'test@example.com',
        password: '$2a$10$validhash', // bcrypt hash
        emailVerified: true,
        firstName: 'Test',
        lastName: 'User',
        role: 'user',
        locale: 'en',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      // Mock bcrypt.compare (need to setup before calling handler)
      const bcrypt = await import('bcryptjs');
      vi.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);

      await handlers.login(mockReq as Request, mockRes as Response);

      // Session should be regenerated
      expect(regenerateSpy).toHaveBeenCalledOnce();
      // Then userId should be set and saved
      expect(saveSpy).toHaveBeenCalledOnce();
      expect(mockReq.session?.userId).toBe('user-123');
      expect(mockReq.session?.provider).toBe('email');
    });

    it('should not set userId on old session', async () => {
      let oldSessionUserId: string | undefined;

      const regenerateSpy = vi.fn((cb) => {
        // Capture old session state before regeneration
        oldSessionUserId = (mockReq.session as any)?.userId;
        // Simulate session regeneration (clears session data)
        mockReq.session = { regenerate: regenerateSpy, save: vi.fn((cb) => cb(null)) } as any;
        cb(null);
      });

      mockReq = {
        body: { email: 'test@example.com', password: 'password123' },
        session: {
          regenerate: regenerateSpy,
        } as any,
      };

      vi.mocked(storage.getUserByEmail).mockResolvedValue({
        id: 'user-123',
        email: 'test@example.com',
        password: '$2a$10$validhash',
        emailVerified: true,
        firstName: 'Test',
        lastName: 'User',
        role: 'user',
        locale: 'en',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const bcrypt = await import('bcryptjs');
      vi.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);

      await handlers.login(mockReq as Request, mockRes as Response);

      // Old session should NOT have userId
      expect(oldSessionUserId).toBeUndefined();
      // New session should have userId
      expect(mockReq.session?.userId).toBe('user-123');
    });
  });

  describe('resetPassword', () => {
    it('should regenerate session after password reset if user is logged in', async () => {
      const regenerateSpy = vi.fn((cb) => cb(null));
      const saveSpy = vi.fn((cb) => cb(null));

      mockReq = {
        body: { token: 'valid-token', password: 'newpassword123' },
        session: {
          regenerate: regenerateSpy,
          save: saveSpy,
          userId: 'user-123', // User is logged in
          provider: 'email',
        } as any,
      };

      vi.mocked(storage.getPasswordResetToken).mockResolvedValue({
        id: 'token-id',
        userId: 'user-123',
        token: 'valid-token',
        expiresAt: new Date(Date.now() + 3600000), // 1 hour from now
        createdAt: new Date(),
      } as any);

      vi.mocked(storage.getUser).mockResolvedValue({
        id: 'user-123',
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        emailVerified: true,
        role: 'user',
        locale: 'en',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      vi.mocked(storage.updateUser).mockResolvedValue({} as any);
      vi.mocked(storage.deletePasswordResetTokensByUserId).mockResolvedValue(true);

      await handlers.resetPassword(mockReq as Request, mockRes as Response);

      // Session should be regenerated after password change
      expect(regenerateSpy).toHaveBeenCalledOnce();
    });
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- server/features/auth/__tests__/auth.handlers.test.ts`
Expected: FAIL - "Expected regenerate to be called but it was not"

**Step 3: Implement session regeneration in login handler**

Edit `server/features/auth/auth.handlers.ts` lines 134-144:

```typescript
// OLD CODE (VULNERABLE):
// Create session (unified format for all providers)
if (req.session) {
  req.session.userId = user.id;
  req.session.provider = 'email'; // Optional: for analytics/debugging
  await new Promise<void>((resolve, reject) => {
    req.session.save((err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

// NEW CODE (SECURE):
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
```

**Step 4: Implement session regeneration in resetPassword handler**

Edit `server/features/auth/auth.handlers.ts` after line 343:

```typescript
// Update user password
await storage.updateUser(user.id, { password: hashedPassword });

// Delete all reset tokens for this user
await storage.deletePasswordResetTokensByUserId(user.id);

// NEW: Regenerate session if user is logged in (password change invalidates old sessions)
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
```

**Step 5: Run tests to verify they pass**

Run: `npm test -- server/features/auth/__tests__/auth.handlers.test.ts`
Expected: PASS (3 tests)

**Step 6: Manual test**

Run server: `npm run dev`

Test session fixation fix:
1. Get session cookie before login
2. Login
3. Verify session cookie changed

```bash
# Get initial session cookie
curl -c cookies.txt http://localhost:5000/api/auth/me

# Login (should create new session)
curl -b cookies.txt -c cookies.txt -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123"}'

# Verify session cookie changed (different connect.sid)
cat cookies.txt
```

Expected: Session cookie (connect.sid) should be different after login

**Step 7: Commit**

```bash
git add server/features/auth/auth.handlers.ts server/features/auth/__tests__/auth.handlers.test.ts
git commit -m "fix(auth): prevent session fixation vulnerability

- Regenerate session ID after successful login
- Regenerate session after password reset (if user logged in)
- Add tests for session regeneration behavior
- Fixes critical security vulnerability: session hijacking

BREAKING CHANGE: Sessions are now regenerated on login, old session IDs are invalidated"
```

---

### Task 3: Fix Race Conditions in Token Management

**Goal:** Use database transactions to prevent race conditions when deleting and creating tokens.

**Files:**
- Modify: `server/shared/storage.ts` - Add transaction methods
- Modify: `server/features/auth/auth.handlers.ts:234-245` (resendVerification)
- Modify: `server/features/auth/auth.handlers.ts:278-289` (requestPasswordReset)

**Step 1: Write the failing test**

Add to `server/features/auth/__tests__/auth.handlers.test.ts`:

```typescript
describe('Token Management - Race Conditions', () => {
  it('should handle concurrent resendVerification requests safely', async () => {
    const mockUser = {
      id: 'user-123',
      email: 'test@example.com',
      emailVerified: false,
      firstName: 'Test',
      lastName: 'User',
      role: 'user',
      locale: 'en',
      createdAt: new Date(),
      updatedAt: new Date(),
    } as any;

    vi.mocked(storage.getUserByEmail).mockResolvedValue(mockUser);

    // Mock transaction-based token replacement
    vi.mocked(storage.replaceVerificationToken).mockResolvedValue({
      id: 'token-id',
      userId: 'user-123',
      token: 'new-token',
      expiresAt: new Date(Date.now() + 86400000),
      createdAt: new Date(),
    } as any);

    mockReq = {
      body: { email: 'test@example.com' },
    };

    // Send 3 concurrent requests
    const results = await Promise.all([
      handlers.resendVerification(mockReq as Request, mockRes as Response),
      handlers.resendVerification(mockReq as Request, mockRes as Response),
      handlers.resendVerification(mockReq as Request, mockRes as Response),
    ]);

    // All should succeed
    expect(jsonSpy).toHaveBeenCalledTimes(3);
    // replaceVerificationToken should be called atomically
    expect(vi.mocked(storage.replaceVerificationToken)).toHaveBeenCalledTimes(3);
  });

  it('should handle concurrent password reset requests safely', async () => {
    const mockUser = {
      id: 'user-123',
      email: 'test@example.com',
      emailVerified: true,
      firstName: 'Test',
      lastName: 'User',
      role: 'user',
      locale: 'en',
      createdAt: new Date(),
      updatedAt: new Date(),
    } as any;

    vi.mocked(storage.getUserByEmail).mockResolvedValue(mockUser);

    // Mock transaction-based token replacement
    vi.mocked(storage.replacePasswordResetToken).mockResolvedValue({
      id: 'token-id',
      userId: 'user-123',
      token: 'reset-token',
      expiresAt: new Date(Date.now() + 3600000),
      createdAt: new Date(),
    } as any);

    mockReq = {
      body: { email: 'test@example.com' },
    };

    // Send 3 concurrent requests
    const results = await Promise.all([
      handlers.requestPasswordReset(mockReq as Request, mockRes as Response),
      handlers.requestPasswordReset(mockReq as Request, mockRes as Response),
      handlers.requestPasswordReset(mockReq as Request, mockRes as Response),
    ]);

    // All should succeed
    expect(jsonSpy).toHaveBeenCalledTimes(3);
    // replacePasswordResetToken should be called atomically
    expect(vi.mocked(storage.replacePasswordResetToken)).toHaveBeenCalledTimes(3);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- server/features/auth/__tests__/auth.handlers.test.ts`
Expected: FAIL - "storage.replaceVerificationToken is not a function"

**Step 3: Add transaction methods to IStorage interface**

Edit `server/shared/storage.ts` after line 77:

```typescript
export interface IStorage {
  // ... existing methods ...

  // Email verification token operations
  createVerificationToken(data: InsertVerificationToken): Promise<VerificationToken>;
  getVerificationToken(token: string): Promise<VerificationToken | undefined>;
  deleteVerificationToken(token: string): Promise<boolean>;
  deleteVerificationTokensByUserId(userId: string): Promise<boolean>;
  // NEW: Atomic token replacement (delete old + create new in transaction)
  replaceVerificationToken(userId: string, data: Omit<InsertVerificationToken, 'userId'>): Promise<VerificationToken>;

  // Password reset token operations
  createPasswordResetToken(data: InsertPasswordResetToken): Promise<PasswordResetToken>;
  getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined>;
  deletePasswordResetToken(token: string): Promise<boolean>;
  deletePasswordResetTokensByUserId(userId: string): Promise<boolean>;
  // NEW: Atomic token replacement (delete old + create new in transaction)
  replacePasswordResetToken(userId: string, data: Omit<InsertPasswordResetToken, 'userId'>): Promise<PasswordResetToken>;
}
```

**Step 4: Implement transaction methods in DatabaseStorage**

Edit `server/shared/storage.ts` after line 703:

```typescript
  async deleteVerificationTokensByUserId(userId: string): Promise<boolean> {
    const result = await db
      .delete(verificationTokens)
      .where(eq(verificationTokens.userId, userId))
      .returning();
    return result.length > 0;
  }

  // NEW: Atomic verification token replacement
  async replaceVerificationToken(
    userId: string,
    data: Omit<InsertVerificationToken, 'userId'>
  ): Promise<VerificationToken> {
    // Use transaction to ensure atomicity
    const result = await db.transaction(async (tx) => {
      // Delete old tokens
      await tx
        .delete(verificationTokens)
        .where(eq(verificationTokens.userId, userId));

      // Create new token
      const [token] = await tx
        .insert(verificationTokens)
        .values({ ...data, userId })
        .returning();

      return token;
    });

    return result;
  }
```

And after line 736:

```typescript
  async deletePasswordResetTokensByUserId(userId: string): Promise<boolean> {
    const result = await db
      .delete(passwordResetTokens)
      .where(eq(passwordResetTokens.userId, userId))
      .returning();
    return result.length > 0;
  }

  // NEW: Atomic password reset token replacement
  async replacePasswordResetToken(
    userId: string,
    data: Omit<InsertPasswordResetToken, 'userId'>
  ): Promise<PasswordResetToken> {
    // Use transaction to ensure atomicity
    const result = await db.transaction(async (tx) => {
      // Delete old tokens
      await tx
        .delete(passwordResetTokens)
        .where(eq(passwordResetTokens.userId, userId));

      // Create new token
      const [token] = await tx
        .insert(passwordResetTokens)
        .values({ ...data, userId })
        .returning();

      return token;
    });

    return result;
  }
```

**Step 5: Use transaction methods in handlers**

Edit `server/features/auth/auth.handlers.ts` lines 234-245 (resendVerification):

```typescript
// OLD CODE (RACE CONDITION):
// Delete old tokens
await storage.deleteVerificationTokensByUserId(user.id);

// Generate new token
const token = generateToken();
const expiresAt = getExpirationDate(24);

await storage.createVerificationToken({
  userId: user.id,
  token,
  expiresAt,
});

// NEW CODE (ATOMIC):
// Generate new token and replace old ones atomically
const token = generateToken();
const expiresAt = getExpirationDate(24);

const verificationToken = await storage.replaceVerificationToken(user.id, {
  token,
  expiresAt,
});
```

Edit `server/features/auth/auth.handlers.ts` lines 278-289 (requestPasswordReset):

```typescript
// OLD CODE (RACE CONDITION):
// Delete old reset tokens
await storage.deletePasswordResetTokensByUserId(user.id);

// Generate new token (1 hour expiry)
const token = generateToken();
const expiresAt = getExpirationDate(1);

await storage.createPasswordResetToken({
  userId: user.id,
  token,
  expiresAt,
});

// NEW CODE (ATOMIC):
// Generate new token and replace old ones atomically
const token = generateToken();
const expiresAt = getExpirationDate(1);

const resetToken = await storage.replacePasswordResetToken(user.id, {
  token,
  expiresAt,
});
```

**Step 6: Run tests to verify they pass**

Run: `npm test -- server/features/auth/__tests__/auth.handlers.test.ts`
Expected: PASS (all tests including new race condition tests)

**Step 7: Manual concurrency test**

Create test script `scripts/test-race-condition.sh`:

```bash
#!/bin/bash
# Test concurrent token requests

echo "Testing concurrent verification token requests..."
for i in {1..5}; do
  curl -X POST http://localhost:5000/api/auth/resend-verification \
    -H "Content-Type: application/json" \
    -d '{"email":"test@example.com"}' &
done
wait

echo -e "\n\nChecking database for duplicate tokens..."
psql $DATABASE_URL -c "SELECT user_id, COUNT(*) as token_count FROM verification_tokens GROUP BY user_id HAVING COUNT(*) > 1;"

echo "Expected: No duplicate tokens (empty result)"
```

Run: `bash scripts/test-race-condition.sh`
Expected: No duplicate tokens in database

**Step 8: Commit**

```bash
git add server/shared/storage.ts server/features/auth/auth.handlers.ts server/features/auth/__tests__/auth.handlers.test.ts scripts/test-race-condition.sh
git commit -m "fix(auth): prevent race conditions in token management

- Add atomic token replacement methods using transactions
- Replace delete + create pattern with single transaction
- Prevents duplicate tokens and token loss in concurrent requests
- Add tests for concurrent token requests
- Fixes critical security vulnerability: race conditions

BREAKING CHANGE: Token replacement now atomic, may affect concurrent requests"
```

---

### Task 4: Add Password Strength Validation

**Goal:** Enforce strong password requirements to prevent weak passwords.

**Files:**
- Modify: `server/features/auth/auth.schema.ts:14` and `:58`

**Step 1: Write the failing test**

Create `server/features/auth/__tests__/auth.schema.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { registerSchema, resetPasswordSchema } from '../auth.schema';

describe('Auth Schemas - Password Validation', () => {
  describe('registerSchema', () => {
    it('should accept strong passwords', () => {
      const validData = {
        email: 'test@example.com',
        password: 'StrongP@ss123',
        firstName: 'Test',
        lastName: 'User',
      };

      const result = registerSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject passwords shorter than 8 characters', () => {
      const invalidData = {
        email: 'test@example.com',
        password: 'Short1!',
        firstName: 'Test',
        lastName: 'User',
      };

      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('at least 8 characters');
      }
    });

    it('should reject passwords longer than 128 characters', () => {
      const invalidData = {
        email: 'test@example.com',
        password: 'a'.repeat(129) + 'A1!',
        firstName: 'Test',
        lastName: 'User',
      };

      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('too long');
      }
    });

    it('should reject passwords without lowercase letters', () => {
      const invalidData = {
        email: 'test@example.com',
        password: 'UPPERCASE123!',
        firstName: 'Test',
        lastName: 'User',
      };

      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('lowercase');
      }
    });

    it('should reject passwords without uppercase letters', () => {
      const invalidData = {
        email: 'test@example.com',
        password: 'lowercase123!',
        firstName: 'Test',
        lastName: 'User',
      };

      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('uppercase');
      }
    });

    it('should reject passwords without numbers', () => {
      const invalidData = {
        email: 'test@example.com',
        password: 'NoNumbers!',
        firstName: 'Test',
        lastName: 'User',
      };

      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('number');
      }
    });

    it('should reject passwords without special characters', () => {
      const invalidData = {
        email: 'test@example.com',
        password: 'NoSpecial123',
        firstName: 'Test',
        lastName: 'User',
      };

      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('special character');
      }
    });
  });

  describe('resetPasswordSchema', () => {
    it('should enforce same password rules as registration', () => {
      const weakPassword = {
        token: 'valid-token',
        password: 'weak',
      };

      const result = resetPasswordSchema.safeParse(weakPassword);
      expect(result.success).toBe(false);
    });

    it('should accept strong passwords', () => {
      const strongPassword = {
        token: 'valid-token',
        password: 'StrongP@ss123',
      };

      const result = resetPasswordSchema.safeParse(strongPassword);
      expect(result.success).toBe(true);
    });
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- server/features/auth/__tests__/auth.schema.test.ts`
Expected: FAIL - Multiple tests fail because password validation is too weak

**Step 3: Implement strong password validation**

Edit `server/features/auth/auth.schema.ts`:

```typescript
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
```

**Step 4: Run tests to verify they pass**

Run: `npm test -- server/features/auth/__tests__/auth.schema.test.ts`
Expected: PASS (all 9 tests)

**Step 5: Manual test**

Run server: `npm run dev`

Test weak password rejection:
```bash
# Should fail - no uppercase
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123!","firstName":"Test","lastName":"User"}'

# Should succeed - strong password
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"StrongP@ss123","firstName":"Test","lastName":"User"}'
```

Expected: First request returns 400 with validation error, second succeeds

**Step 6: Update frontend validation (optional)**

Note: Frontend should mirror backend validation. Update client-side password field in registration form.

Edit `client/src/marketing/pages/Register.tsx` (if exists) to add password requirements hint:

```tsx
<div>
  <Label htmlFor="password">Password</Label>
  <Input
    id="password"
    type="password"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    required
  />
  <p className="text-sm text-muted-foreground mt-1">
    Must be 8+ characters with uppercase, lowercase, number, and special character
  </p>
</div>
```

**Step 7: Commit**

```bash
git add server/features/auth/auth.schema.ts server/features/auth/__tests__/auth.schema.test.ts client/src/marketing/pages/Register.tsx
git commit -m "feat(auth): enforce strong password requirements

- Add password strength validation: 8-128 chars, upper/lower/number/special
- Apply to registration and password reset
- Add comprehensive tests for password validation
- Update frontend with password requirements hint
- Fixes critical security vulnerability: weak passwords

BREAKING CHANGE: Existing weak passwords still work, but new registrations require strong passwords"
```

---

### Task 5: Add Token Cleanup Job

**Goal:** Automatically clean up expired tokens to prevent database bloat.

**Files:**
- Create: `server/features/auth/auth.cleanup.ts`
- Modify: `server/index.ts` - Register cleanup job

**Step 1: Write the failing test**

Create `server/features/auth/__tests__/auth.cleanup.test.ts`:

```typescript
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { cleanupExpiredTokens, startTokenCleanupJob, stopTokenCleanupJob } from '../auth.cleanup';
import { storage } from '@server/shared/storage';
import { db } from '../../../db';
import { verificationTokens, passwordResetTokens } from '@shared/schema';

vi.mock('@server/shared/storage');

describe('Auth Cleanup', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    stopTokenCleanupJob();
  });

  describe('cleanupExpiredTokens', () => {
    it('should delete expired verification tokens', async () => {
      const mockExpiredTokens = [
        { id: '1', userId: 'user-1', token: 'token1', expiresAt: new Date(Date.now() - 1000), createdAt: new Date() },
        { id: '2', userId: 'user-2', token: 'token2', expiresAt: new Date(Date.now() - 2000), createdAt: new Date() },
      ];

      // Mock db.delete to return deleted tokens
      const deleteSpy = vi.fn().mockResolvedValue({ rowCount: 2 });
      vi.spyOn(db, 'delete').mockReturnValue({
        where: vi.fn().mockReturnThis(),
        returning: vi.fn().mockResolvedValue(mockExpiredTokens),
      } as any);

      const result = await cleanupExpiredTokens();

      expect(result.verificationTokensDeleted).toBe(2);
      expect(result.passwordResetTokensDeleted).toBeGreaterThanOrEqual(0);
    });

    it('should delete expired password reset tokens', async () => {
      const mockExpiredResetTokens = [
        { id: '1', userId: 'user-1', token: 'reset1', expiresAt: new Date(Date.now() - 1000), createdAt: new Date() },
      ];

      const deleteSpy = vi.fn().mockResolvedValue({ rowCount: 1 });
      vi.spyOn(db, 'delete').mockReturnValue({
        where: vi.fn().mockReturnThis(),
        returning: vi.fn().mockResolvedValue(mockExpiredResetTokens),
      } as any);

      const result = await cleanupExpiredTokens();

      expect(result.passwordResetTokensDeleted).toBeGreaterThanOrEqual(0);
    });

    it('should return zero if no expired tokens exist', async () => {
      vi.spyOn(db, 'delete').mockReturnValue({
        where: vi.fn().mockReturnThis(),
        returning: vi.fn().mockResolvedValue([]),
      } as any);

      const result = await cleanupExpiredTokens();

      expect(result.verificationTokensDeleted).toBe(0);
      expect(result.passwordResetTokensDeleted).toBe(0);
    });
  });

  describe('Cleanup Job', () => {
    it('should start cleanup job with default interval', () => {
      const intervalSpy = vi.spyOn(global, 'setInterval');

      startTokenCleanupJob();

      expect(intervalSpy).toHaveBeenCalledWith(
        expect.any(Function),
        24 * 60 * 60 * 1000 // 24 hours
      );
    });

    it('should start cleanup job with custom interval', () => {
      const intervalSpy = vi.spyOn(global, 'setInterval');

      startTokenCleanupJob(60000); // 1 minute

      expect(intervalSpy).toHaveBeenCalledWith(expect.any(Function), 60000);
    });

    it('should stop cleanup job', () => {
      const clearIntervalSpy = vi.spyOn(global, 'clearInterval');

      startTokenCleanupJob();
      stopTokenCleanupJob();

      expect(clearIntervalSpy).toHaveBeenCalled();
    });

    it('should run cleanup immediately on start', async () => {
      const cleanupSpy = vi.spyOn({ cleanupExpiredTokens }, 'cleanupExpiredTokens');

      await startTokenCleanupJob(undefined, true);

      expect(cleanupSpy).toHaveBeenCalledOnce();
    });
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- server/features/auth/__tests__/auth.cleanup.test.ts`
Expected: FAIL - "Cannot find module '../auth.cleanup'"

**Step 3: Implement cleanup job**

Create `server/features/auth/auth.cleanup.ts`:

```typescript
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
    // Delete expired verification tokens
    const deletedVerificationTokens = await db
      .delete(verificationTokens)
      .where(sql`${verificationTokens.expiresAt} < NOW()`)
      .returning();

    // Delete expired password reset tokens
    const deletedPasswordResetTokens = await db
      .delete(passwordResetTokens)
      .where(sql`${passwordResetTokens.expiresAt} < NOW()`)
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
```

**Step 4: Run tests to verify they pass**

Run: `npm test -- server/features/auth/__tests__/auth.cleanup.test.ts`
Expected: PASS (7 tests)

**Step 5: Register cleanup job in server startup**

Edit `server/index.ts` (add after app initialization, before server start):

```typescript
// ... existing imports ...
import { startTokenCleanupJob, shutdownCleanupJob } from './features/auth/auth.cleanup';

// ... existing code ...

// Start token cleanup job (runs daily)
startTokenCleanupJob(
  24 * 60 * 60 * 1000, // 24 hours
  true // Run immediately on startup
);

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  shutdownCleanupJob();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully...');
  shutdownCleanupJob();
  process.exit(0);
});

const PORT = config.port;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

**Step 6: Manual test**

Run server: `npm run dev`

Check logs for:
```
[Auth Cleanup] Starting cleanup job (interval: 86400000ms)
[Auth Cleanup] Starting token cleanup...
[Auth Cleanup] Cleanup complete: { verificationTokensDeleted: X, passwordResetTokensDeleted: Y, timestamp: ... }
```

**Step 7: Add cleanup endpoint for manual testing (optional)**

Edit `server/features/auth/auth.routes.ts`:

```typescript
import { cleanupExpiredTokens } from './auth.cleanup';

// ... existing routes ...

/**
 * Manual token cleanup (admin only)
 * POST /api/auth/cleanup
 */
authRouter.post('/cleanup', authenticate, async (req, res) => {
  // Check if user is admin
  const user = await storage.getUser(req.session.userId);
  if (user?.role !== 'admin') {
    throw new UnauthorizedError('Admin access required');
  }

  const result = await cleanupExpiredTokens();
  res.json(result);
});
```

Test cleanup endpoint:
```bash
curl -X POST http://localhost:5000/api/auth/cleanup \
  -H "Cookie: connect.sid=<your-admin-session-cookie>"
```

Expected: JSON response with cleanup stats

**Step 8: Commit**

```bash
git add server/features/auth/auth.cleanup.ts server/features/auth/__tests__/auth.cleanup.test.ts server/index.ts server/features/auth/auth.routes.ts
git commit -m "feat(auth): add automatic token cleanup job

- Cleanup job runs daily to delete expired tokens
- Prevents database bloat from accumulating expired tokens
- Add manual cleanup endpoint for admins
- Add comprehensive tests for cleanup logic
- Graceful shutdown support
- Fixes critical issue: token accumulation

BREAKING CHANGE: Expired tokens are now automatically deleted"
```

---

## Phase 2: Important Architecture Fixes 🟠

### Task 6: Extract Business Logic to Auth Service

**Goal:** Move token generation and business logic from handlers to service layer for better separation of concerns.

**Files:**
- Create: `server/features/auth/auth.service.ts`
- Modify: `server/features/auth/auth.handlers.ts` - Use service methods

**Step 1: Create auth service with token generation logic**

Create `server/features/auth/auth.service.ts`:

```typescript
/**
 * Auth Service
 * Business logic for authentication operations
 * Separates business logic from HTTP handlers
 */

import * as crypto from 'crypto';
import { storage } from '@server/shared/storage';
import type { InsertVerificationToken, InsertPasswordResetToken } from '@shared/schema';

/**
 * Token expiration durations (hours)
 */
export const TOKEN_EXPIRATION = {
  VERIFICATION: 24, // 24 hours
  PASSWORD_RESET: 1, // 1 hour
} as const;

/**
 * Bcrypt configuration
 */
export const BCRYPT_CONFIG = {
  SALT_ROUNDS: 10,
} as const;

/**
 * Auth Service
 * Handles business logic for authentication operations
 */
export class AuthService {
  /**
   * Generate secure random token
   * Uses crypto.randomBytes for cryptographically secure tokens
   */
  generateToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Calculate expiration date for tokens
   * @param hours - Number of hours until expiration
   */
  getTokenExpiration(hours: number): Date {
    const expiry = new Date();
    expiry.setHours(expiry.getHours() + hours);
    return expiry;
  }

  /**
   * Create verification token for user
   * Replaces any existing tokens atomically
   * @param userId - User ID to create token for
   * @returns The created token
   */
  async createVerificationToken(userId: string): Promise<string> {
    const token = this.generateToken();
    const expiresAt = this.getTokenExpiration(TOKEN_EXPIRATION.VERIFICATION);

    await storage.replaceVerificationToken(userId, {
      token,
      expiresAt,
    });

    return token;
  }

  /**
   * Create password reset token for user
   * Replaces any existing tokens atomically
   * @param userId - User ID to create token for
   * @returns The created token
   */
  async createPasswordResetToken(userId: string): Promise<string> {
    const token = this.generateToken();
    const expiresAt = this.getTokenExpiration(TOKEN_EXPIRATION.PASSWORD_RESET);

    await storage.replacePasswordResetToken(userId, {
      token,
      expiresAt,
    });

    return token;
  }

  /**
   * Validate token expiration
   * @param expiresAt - Token expiration date
   * @returns True if token is expired
   */
  isTokenExpired(expiresAt: Date): boolean {
    return new Date() > new Date(expiresAt);
  }

  /**
   * Regenerate session after authentication
   * Prevents session fixation attacks
   * @param session - Express session object
   * @param userId - User ID to store in session
   * @param provider - Auth provider name
   */
  async regenerateSession(
    session: Express.Session,
    userId: string,
    provider: string
  ): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      session.regenerate((err) => {
        if (err) {
          reject(err);
        } else {
          session.userId = userId;
          session.provider = provider;
          session.save((saveErr) => {
            if (saveErr) reject(saveErr);
            else resolve();
          });
        }
      });
    });
  }
}

// Export singleton instance
export const authService = new AuthService();
```

**Step 2: Write tests for auth service**

Create `server/features/auth/__tests__/auth.service.test.ts`:

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authService, TOKEN_EXPIRATION } from '../auth.service';
import { storage } from '@server/shared/storage';

vi.mock('@server/shared/storage');

describe('AuthService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('generateToken', () => {
    it('should generate a 64-character hex string', () => {
      const token = authService.generateToken();
      expect(token).toHaveLength(64); // 32 bytes = 64 hex chars
      expect(token).toMatch(/^[a-f0-9]{64}$/);
    });

    it('should generate unique tokens', () => {
      const token1 = authService.generateToken();
      const token2 = authService.generateToken();
      expect(token1).not.toBe(token2);
    });
  });

  describe('getTokenExpiration', () => {
    it('should return date 24 hours in future', () => {
      const now = new Date();
      const expiry = authService.getTokenExpiration(24);
      const diff = expiry.getTime() - now.getTime();

      // Allow 1 second tolerance
      expect(diff).toBeGreaterThanOrEqual(24 * 60 * 60 * 1000 - 1000);
      expect(diff).toBeLessThanOrEqual(24 * 60 * 60 * 1000 + 1000);
    });

    it('should return date 1 hour in future', () => {
      const now = new Date();
      const expiry = authService.getTokenExpiration(1);
      const diff = expiry.getTime() - now.getTime();

      expect(diff).toBeGreaterThanOrEqual(60 * 60 * 1000 - 1000);
      expect(diff).toBeLessThanOrEqual(60 * 60 * 1000 + 1000);
    });
  });

  describe('createVerificationToken', () => {
    it('should create token with 24 hour expiration', async () => {
      vi.mocked(storage.replaceVerificationToken).mockResolvedValue({
        id: 'token-id',
        userId: 'user-123',
        token: 'generated-token',
        expiresAt: new Date(),
        createdAt: new Date(),
      } as any);

      const token = await authService.createVerificationToken('user-123');

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(vi.mocked(storage.replaceVerificationToken)).toHaveBeenCalledWith(
        'user-123',
        expect.objectContaining({
          token: expect.any(String),
          expiresAt: expect.any(Date),
        })
      );
    });
  });

  describe('createPasswordResetToken', () => {
    it('should create token with 1 hour expiration', async () => {
      vi.mocked(storage.replacePasswordResetToken).mockResolvedValue({
        id: 'token-id',
        userId: 'user-123',
        token: 'reset-token',
        expiresAt: new Date(),
        createdAt: new Date(),
      } as any);

      const token = await authService.createPasswordResetToken('user-123');

      expect(token).toBeDefined();
      expect(vi.mocked(storage.replacePasswordResetToken)).toHaveBeenCalledWith(
        'user-123',
        expect.objectContaining({
          token: expect.any(String),
          expiresAt: expect.any(Date),
        })
      );
    });
  });

  describe('isTokenExpired', () => {
    it('should return true for expired token', () => {
      const expiredDate = new Date(Date.now() - 1000); // 1 second ago
      expect(authService.isTokenExpired(expiredDate)).toBe(true);
    });

    it('should return false for valid token', () => {
      const futureDate = new Date(Date.now() + 1000); // 1 second from now
      expect(authService.isTokenExpired(futureDate)).toBe(false);
    });
  });

  describe('regenerateSession', () => {
    it('should regenerate session and set userId', async () => {
      const mockSession = {
        regenerate: vi.fn((cb) => cb(null)),
        save: vi.fn((cb) => cb(null)),
      } as any;

      await authService.regenerateSession(mockSession, 'user-123', 'email');

      expect(mockSession.regenerate).toHaveBeenCalledOnce();
      expect(mockSession.save).toHaveBeenCalledOnce();
      expect(mockSession.userId).toBe('user-123');
      expect(mockSession.provider).toBe('email');
    });

    it('should reject if regeneration fails', async () => {
      const mockSession = {
        regenerate: vi.fn((cb) => cb(new Error('Regeneration failed'))),
      } as any;

      await expect(
        authService.regenerateSession(mockSession, 'user-123', 'email')
      ).rejects.toThrow('Regeneration failed');
    });
  });
});
```

**Step 3: Run tests to verify they pass**

Run: `npm test -- server/features/auth/__tests__/auth.service.test.ts`
Expected: PASS (9 tests)

**Step 4: Refactor handlers to use auth service**

Edit `server/features/auth/auth.handlers.ts`:

Remove old helper functions (lines 26-41):
```typescript
// DELETE THESE:
function generateToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

function getExpirationDate(hours: number): Date {
  const expiry = new Date();
  expiry.setHours(expiry.getHours() + hours);
  return expiry;
}
```

Add import at top:
```typescript
import { authService, BCRYPT_CONFIG } from './auth.service';
```

Update register handler (lines 54-100):
```typescript
export async function register(req: Request, res: Response): Promise<void> {
  const { email, password, firstName, lastName } = req.body as RegisterBody;

  // Check if user already exists
  const existingUser = await storage.getUserByEmail(email);
  if (existingUser) {
    res.status(200).json({
      emailExists: true,
      message: 'An account with this email already exists. Please login instead.',
      email: email,
    });
    return;
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, BCRYPT_CONFIG.SALT_ROUNDS);

  // Create user
  const user = await storage.createUser({
    email,
    password: hashedPassword,
    firstName,
    lastName,
    emailVerified: false,
    locale: 'en',
    role: 'user',
  });

  // Generate and send verification token
  const token = await authService.createVerificationToken(user.id);
  await emailService.sendEmailVerification(user.email!, token, user.locale);

  res.status(201).json({
    message: 'Registration successful. Please check your email to verify your account.',
    userId: user.id,
  });
}
```

Update login handler (lines 112-152):
```typescript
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

  // Create session with regeneration (prevents session fixation)
  if (req.session) {
    await authService.regenerateSession(req.session, user.id, 'email');
  }

  // Return user data (without password)
  const { password: _, ...userWithoutPassword } = user;
  res.json({
    message: 'Login successful',
    user: userWithoutPassword,
  });
}
```

Update verifyEmail handler (lines 165-203):
```typescript
export async function verifyEmail(req: Request, res: Response): Promise<void> {
  const { token } = req.body as VerifyEmailBody;

  // Find token
  const verificationToken = await storage.getVerificationToken(token);
  if (!verificationToken) {
    throw new NotFoundError('Invalid or expired verification token');
  }

  // Check if expired
  if (authService.isTokenExpired(verificationToken.expiresAt)) {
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
```

Update resendVerification handler (lines 216-253):
```typescript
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

  // Generate and send new verification token
  const token = await authService.createVerificationToken(user.id);
  await emailService.sendEmailVerification(user.email!, token, user.locale);

  res.json({
    message: 'Verification email sent. Please check your inbox.',
  });
}
```

Update requestPasswordReset handler (lines 265-301):
```typescript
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

  // Generate and send password reset token
  const token = await authService.createPasswordResetToken(user.id);
  await emailService.sendPasswordResetEmail(
    user.email!,
    user.firstName || 'User',
    token
  );

  res.json({
    message: 'If an account exists with this email, a password reset link has been sent.',
  });
}
```

Update resetPassword handler (lines 315-348):
```typescript
export async function resetPassword(req: Request, res: Response): Promise<void> {
  const { token, password } = req.body as ResetPasswordBody;

  // Find token
  const resetToken = await storage.getPasswordResetToken(token);
  if (!resetToken) {
    throw new NotFoundError('Invalid or expired reset token');
  }

  // Check if expired
  if (authService.isTokenExpired(resetToken.expiresAt)) {
    await storage.deletePasswordResetToken(token);
    throw new UnauthorizedError('Reset token has expired. Please request a new one.');
  }

  // Get user
  const user = await storage.getUser(resetToken.userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(password, BCRYPT_CONFIG.SALT_ROUNDS);

  // Update user password
  await storage.updateUser(user.id, { password: hashedPassword });

  // Delete all reset tokens for this user
  await storage.deletePasswordResetTokensByUserId(user.id);

  // Regenerate session if user is logged in (password change invalidates old sessions)
  if (req.session && req.session.userId === user.id) {
    await authService.regenerateSession(req.session, user.id, 'email');
  }

  res.json({
    message: 'Password reset successful. You can now login with your new password.',
  });
}
```

**Step 5: Run all auth tests**

Run: `npm test -- server/features/auth`
Expected: PASS (all existing tests still pass with refactored code)

**Step 6: Commit**

```bash
git add server/features/auth/auth.service.ts server/features/auth/__tests__/auth.service.test.ts server/features/auth/auth.handlers.ts
git commit -m "refactor(auth): extract business logic to service layer

- Create AuthService class for token generation and business logic
- Move token expiration, generation, and session management to service
- Replace magic numbers with named constants (BCRYPT_CONFIG, TOKEN_EXPIRATION)
- Improve separation of concerns (handlers → service → storage)
- All existing tests still pass

BREAKING CHANGE: Internal refactoring, no API changes"
```

---

### Task 7: Add User + Subscription Transaction

**Goal:** Ensure users are always created with a subscription in a single transaction.

**Files:**
- Modify: `server/shared/storage.ts` - Update createUser method
- Modify: `server/features/auth/auth.handlers.ts:73-81` - Use transaction

**Step 1: Write the failing test**

Add to `server/shared/storage.test.ts` (or create if missing):

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { storage } from './storage';
import { db } from '../db';

describe('DatabaseStorage - User Creation', () => {
  it('should create user with default free subscription', async () => {
    const userData = {
      email: 'newuser@example.com',
      password: 'hashedpassword',
      firstName: 'New',
      lastName: 'User',
      emailVerified: false,
      locale: 'en',
      role: 'user' as const,
    };

    const user = await storage.createUser(userData);

    expect(user).toBeDefined();
    expect(user.email).toBe(userData.email);

    // Check that subscription was created
    const subscription = await storage.getSubscriptionByUserId(user.id);
    expect(subscription).toBeDefined();
    expect(subscription?.tier).toBe('free');
    expect(subscription?.status).toBe('active');
  });

  it('should rollback user creation if subscription fails', async () => {
    // This test verifies transaction behavior
    // Mock subscription insert to fail
    const originalCreate = storage.createSubscription;
    storage.createSubscription = async () => {
      throw new Error('Subscription creation failed');
    };

    const userData = {
      email: 'testfail@example.com',
      password: 'hashedpassword',
      firstName: 'Test',
      lastName: 'Fail',
      emailVerified: false,
      locale: 'en',
      role: 'user' as const,
    };

    await expect(storage.createUser(userData)).rejects.toThrow();

    // Verify user was NOT created (transaction rollback)
    const user = await storage.getUserByEmail('testfail@example.com');
    expect(user).toBeUndefined();

    // Restore original method
    storage.createSubscription = originalCreate;
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- server/shared/storage.test.ts`
Expected: FAIL - User created without subscription

**Step 3: Update createUser to use transaction**

Edit `server/shared/storage.ts` lines 183-202:

```typescript
async createUser(insertUser: InsertUser): Promise<User> {
  // Check if this is the first user (make them admin)
  const [existingUserCount] = await db
    .select({ count: count() })
    .from(users);

  const isFirstUser = Number(existingUserCount?.count || 0) === 0;

  if (isFirstUser) {
    console.log('[Storage] First user detected - assigning admin role');
  }

  // Use transaction to ensure user + subscription are created atomically
  const result = await db.transaction(async (tx) => {
    // Create user
    const [user] = await tx
      .insert(users)
      .values({
        ...insertUser,
        role: isFirstUser ? 'admin' : 'user',
      })
      .returning();

    // Create default free subscription
    await tx.insert(subscriptions).values({
      userId: user.id,
      tier: 'free',
      status: 'active',
    });

    return user;
  });

  return result;
}
```

**Step 4: Run tests to verify they pass**

Run: `npm test -- server/shared/storage.test.ts`
Expected: PASS (both tests)

**Step 5: Verify existing auth tests still pass**

Run: `npm test -- server/features/auth`
Expected: PASS (all tests)

**Step 6: Manual test**

Run server: `npm run dev`

Test user registration creates subscription:
```bash
# Register new user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"StrongP@ss123","firstName":"Test","lastName":"User"}'

# Check database for user and subscription
psql $DATABASE_URL -c "SELECT u.id, u.email, s.tier, s.status FROM users u LEFT JOIN subscriptions s ON u.id = s.user_id WHERE u.email = 'test@example.com';"
```

Expected: User has a subscription with tier='free' and status='active'

**Step 7: Commit**

```bash
git add server/shared/storage.ts server/shared/__tests__/storage.test.ts
git commit -m "fix(storage): create user with subscription in transaction

- Wrap user + subscription creation in database transaction
- Ensures users always have a subscription (no orphaned users)
- Rollback user creation if subscription fails
- Add tests for transaction behavior
- Fixes important issue: data consistency

BREAKING CHANGE: User creation now requires subscription, may affect tests"
```

---

### Task 8: Replace Magic Numbers with Constants

**Goal:** Improve code readability by replacing hardcoded numbers with named constants.

**Files:**
- Modify: `server/features/auth/auth.handlers.ts` - Already done in Task 6!
- Verify: Check that all magic numbers are replaced

**Step 1: Verify constants are used**

This was already completed in Task 6 when we refactored to use authService. Verify by searching for magic numbers:

```bash
# Search for remaining magic numbers in auth.handlers.ts
grep -n "10\|24\|1" server/features/auth/auth.handlers.ts
```

Expected: Only find constants like `BCRYPT_CONFIG.SALT_ROUNDS` and `TOKEN_EXPIRATION.*`

**Step 2: Document constants in auth.service.ts**

Edit `server/features/auth/auth.service.ts` to add JSDoc comments to constants:

```typescript
/**
 * Token expiration durations (hours)
 *
 * VERIFICATION: Email verification tokens (24 hours)
 *   - Long expiration to accommodate delayed email delivery
 *   - Users may not check email immediately
 *
 * PASSWORD_RESET: Password reset tokens (1 hour)
 *   - Short expiration for security (password reset is sensitive)
 *   - Forces users to complete reset quickly
 */
export const TOKEN_EXPIRATION = {
  /** Email verification token expiration (24 hours) */
  VERIFICATION: 24,
  /** Password reset token expiration (1 hour) */
  PASSWORD_RESET: 1,
} as const;

/**
 * Bcrypt configuration
 *
 * SALT_ROUNDS: Number of bcrypt salt rounds (10)
 *   - Balance between security and performance
 *   - 10 rounds = ~100ms hashing time (acceptable for auth)
 *   - Industry standard for 2025
 */
export const BCRYPT_CONFIG = {
  /** Number of bcrypt salt rounds (10 = ~100ms hashing time) */
  SALT_ROUNDS: 10,
} as const;
```

**Step 3: Commit**

```bash
git add server/features/auth/auth.service.ts
git commit -m "docs(auth): document constants and remove magic numbers

- Add JSDoc comments explaining token expiration times
- Document bcrypt salt rounds choice
- All magic numbers replaced with named constants

No functional changes"
```

---

### Task 9: Make Email Error Handling Consistent

**Goal:** Ensure email sending failures don't block user flows and are handled consistently.

**Files:**
- Modify: `server/features/email/email.service.ts` - Make all methods non-throwing
- Modify: `server/features/auth/auth.handlers.ts` - Remove try/catch (if any)

**Step 1: Read email service implementation**

```bash
# Check current error handling in email service
cat server/features/email/email.service.ts
```

**Step 2: Write tests for consistent error handling**

Create `server/features/email/__tests__/email.service.test.ts`:

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { emailService } from '../email.service';

// Mock Resend
vi.mock('resend', () => ({
  Resend: vi.fn().mockImplementation(() => ({
    emails: {
      send: vi.fn(),
    },
  })),
}));

describe('EmailService - Error Handling', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should not throw when verification email fails', async () => {
    const mockResend = {
      emails: {
        send: vi.fn().mockRejectedValue(new Error('Resend API error')),
      },
    };
    (emailService as any).resend = mockResend;

    // Should NOT throw
    await expect(
      emailService.sendEmailVerification('test@example.com', 'token123', 'en')
    ).resolves.not.toThrow();
  });

  it('should not throw when welcome email fails', async () => {
    const mockResend = {
      emails: {
        send: vi.fn().mockRejectedValue(new Error('Resend API error')),
      },
    };
    (emailService as any).resend = mockResend;

    // Should NOT throw
    await expect(
      emailService.sendWelcomeEmail({
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        locale: 'en',
      })
    ).resolves.not.toThrow();
  });

  it('should not throw when password reset email fails', async () => {
    const mockResend = {
      emails: {
        send: vi.fn().mockRejectedValue(new Error('Resend API error')),
      },
    };
    (emailService as any).resend = mockResend;

    // Should NOT throw
    await expect(
      emailService.sendPasswordResetEmail('test@example.com', 'Test', 'token123')
    ).resolves.not.toThrow();
  });

  it('should log errors but continue execution', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const mockResend = {
      emails: {
        send: vi.fn().mockRejectedValue(new Error('Resend API error')),
      },
    };
    (emailService as any).resend = mockResend;

    await emailService.sendEmailVerification('test@example.com', 'token', 'en');

    expect(consoleErrorSpy).toHaveBeenCalledWith(
      expect.stringContaining('[Email]'),
      expect.any(Error)
    );

    consoleErrorSpy.mockRestore();
  });
});
```

**Step 3: Run tests (should fail if email methods throw)**

Run: `npm test -- server/features/email/__tests__/email.service.test.ts`
Expected: FAIL if any email methods throw errors

**Step 4: Update email service to never throw**

Edit `server/features/email/email.service.ts` - wrap all send calls in try/catch:

```typescript
/**
 * Email Service
 * Handles all email sending via Resend
 *
 * Error Handling Policy:
 * - Email failures should NEVER block user flows
 * - Log errors but don't throw
 * - User sees success even if email fails
 */

// ... imports ...

export class EmailService {
  // ... constructor ...

  async sendEmailVerification(email: string, token: string, locale: string = 'en'): Promise<void> {
    try {
      const verificationUrl = `${config.appUrl}/verify-email?token=${token}`;

      await this.resend.emails.send({
        from: config.email.from,
        to: email,
        subject: 'Verify your email address',
        html: this.templates.emailVerification(verificationUrl, locale),
      });

      console.log(`[Email] Verification email sent to ${email}`);
    } catch (error) {
      console.error('[Email] Failed to send verification email:', error);
      // Don't throw - email failure shouldn't block user registration
    }
  }

  async sendWelcomeEmail(user: { email: string; firstName: string; lastName?: string | null; locale: string }): Promise<void> {
    try {
      await this.resend.emails.send({
        from: config.email.from,
        to: user.email,
        subject: 'Welcome to our platform!',
        html: this.templates.welcome(user),
      });

      console.log(`[Email] Welcome email sent to ${user.email}`);
    } catch (error) {
      console.error('[Email] Failed to send welcome email:', error);
      // Don't throw - email failure shouldn't block verification
    }
  }

  async sendPasswordResetEmail(email: string, firstName: string, token: string): Promise<void> {
    try {
      const resetUrl = `${config.appUrl}/reset-password?token=${token}`;

      await this.resend.emails.send({
        from: config.email.from,
        to: email,
        subject: 'Reset your password',
        html: this.templates.passwordReset(resetUrl, firstName),
      });

      console.log(`[Email] Password reset email sent to ${email}`);
    } catch (error) {
      console.error('[Email] Failed to send password reset email:', error);
      // Don't throw - email failure shouldn't block password reset request
    }
  }
}

export const emailService = new EmailService();
```

**Step 5: Run tests to verify they pass**

Run: `npm test -- server/features/email/__tests__/email.service.test.ts`
Expected: PASS (all 4 tests)

**Step 6: Remove any try/catch around email calls in handlers**

Search for try/catch blocks around email calls:

```bash
grep -n "try" server/features/auth/auth.handlers.ts
```

If any exist around `emailService.send*` calls, remove them (email service handles errors internally now).

**Step 7: Commit**

```bash
git add server/features/email/email.service.ts server/features/email/__tests__/email.service.test.ts server/features/auth/auth.handlers.ts
git commit -m "fix(email): make error handling consistent - never throw

- Wrap all email sends in try/catch
- Log errors but don't throw (email failures shouldn't block users)
- Document error handling policy in EmailService
- Add tests for error handling
- Remove redundant try/catch from handlers

BREAKING CHANGE: Email failures no longer throw errors"
```

---

### Task 10: Clear Cookies on Logout

**Goal:** Properly clear session cookies on logout to prevent stale cookie issues.

**Files:**
- Modify: `server/features/auth/auth.handlers.ts:356-369` (logout handler)

**Step 1: Write the failing test**

Add to `server/features/auth/__tests__/auth.handlers.test.ts`:

```typescript
describe('logout', () => {
  it('should destroy session and clear cookie', async () => {
    const destroySpy = vi.fn((cb) => cb(null));
    const clearCookieSpy = vi.fn();

    mockReq = {
      session: {
        destroy: destroySpy,
      } as any,
    };

    mockRes = {
      json: jsonSpy,
      clearCookie: clearCookieSpy,
    };

    await handlers.logout(mockReq as Request, mockRes as Response);

    expect(destroySpy).toHaveBeenCalledOnce();
    expect(clearCookieSpy).toHaveBeenCalledWith('connect.sid');
    expect(jsonSpy).toHaveBeenCalledWith({
      message: 'Logout successful',
    });
  });

  it('should handle missing session gracefully', async () => {
    const clearCookieSpy = vi.fn();

    mockReq = {
      session: undefined,
    };

    mockRes = {
      json: jsonSpy,
      clearCookie: clearCookieSpy,
    };

    await handlers.logout(mockReq as Request, mockRes as Response);

    // Should still clear cookie even if no session
    expect(clearCookieSpy).toHaveBeenCalledWith('connect.sid');
    expect(jsonSpy).toHaveBeenCalledWith({
      message: 'Logout successful',
    });
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- server/features/auth/__tests__/auth.handlers.test.ts`
Expected: FAIL - "Expected clearCookie to be called but it was not"

**Step 3: Update logout handler to clear cookie**

Edit `server/features/auth/auth.handlers.ts` lines 356-369:

```typescript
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
```

**Step 4: Run tests to verify they pass**

Run: `npm test -- server/features/auth/__tests__/auth.handlers.test.ts`
Expected: PASS (including new logout tests)

**Step 5: Manual test**

Run server: `npm run dev`

Test logout clears cookie:
```bash
# Login and save cookies
curl -c cookies.txt -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"StrongP@ss123"}'

# Verify cookie exists
grep connect.sid cookies.txt

# Logout
curl -b cookies.txt -c cookies.txt -X POST http://localhost:5000/api/auth/logout

# Verify cookie is cleared (expires in past)
grep connect.sid cookies.txt
```

Expected: Cookie has expiration date in the past after logout

**Step 6: Commit**

```bash
git add server/features/auth/auth.handlers.ts server/features/auth/__tests__/auth.handlers.test.ts
git commit -m "fix(auth): clear session cookie on logout

- Call res.clearCookie('connect.sid') after session destroy
- Prevents stale session cookies on client
- Add tests for cookie clearing
- Fixes minor issue: cookie cleanup

No breaking changes"
```

---

## Phase 3: Optional Enhancements (Nice-to-Have) 🟡

### Task 11: Add Integration Tests (Optional)

**Goal:** Add end-to-end integration tests for complete auth flows.

**Files:**
- Create: `server/features/auth/__tests__/auth.integration.test.ts`

**Implementation:** (Abbreviated - full implementation would be very long)

```typescript
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../../../index';
import { db } from '../../../db';
import { users } from '@shared/schema';

describe('Auth Integration Tests', () => {
  // Full registration → verification → login flow
  it('should complete full user registration flow', async () => {
    // 1. Register
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'integration@test.com',
        password: 'StrongP@ss123',
        firstName: 'Integration',
        lastName: 'Test',
      });

    expect(registerRes.status).toBe(201);

    // 2. Extract token from database (in real world, from email)
    // ... implementation ...

    // 3. Verify email
    // ... implementation ...

    // 4. Login
    // ... implementation ...
  });

  // Password reset flow
  it('should complete full password reset flow', async () => {
    // ... implementation ...
  });
});
```

**Commit:**
```bash
git add server/features/auth/__tests__/auth.integration.test.ts
git commit -m "test(auth): add integration tests for complete auth flows"
```

---

### Task 12: Add Audit Logging (Optional)

**Goal:** Log authentication events for security monitoring.

**Files:**
- Create: `server/features/auth/auth.audit.ts`
- Create: `shared/schema.ts` - Add audit_logs table
- Modify: `server/features/auth/auth.handlers.ts` - Log events

**Implementation:** (Abbreviated)

```typescript
// server/features/auth/auth.audit.ts
export enum AuditEvent {
  LOGIN_SUCCESS = 'login_success',
  LOGIN_FAILED = 'login_failed',
  LOGOUT = 'logout',
  REGISTER = 'register',
  PASSWORD_RESET_REQUEST = 'password_reset_request',
  PASSWORD_RESET_COMPLETE = 'password_reset_complete',
}

export async function logAuditEvent(
  event: AuditEvent,
  userId: string | null,
  metadata: Record<string, any>
): Promise<void> {
  // Log to database
  await db.insert(auditLogs).values({
    event,
    userId,
    metadata,
    ipAddress: metadata.ipAddress,
    userAgent: metadata.userAgent,
  });
}
```

**Commit:**
```bash
git add server/features/auth/auth.audit.ts shared/schema.ts server/features/auth/auth.handlers.ts
git commit -m "feat(auth): add audit logging for security monitoring"
```

---

## Summary

**Phase 1 (Critical):** 5 tasks - Rate limiting, session fixation, race conditions, password strength, token cleanup
**Phase 2 (Important):** 5 tasks - Service layer, transactions, constants, email errors, logout cookies
**Phase 3 (Optional):** 2 tasks - Integration tests, audit logging

**Total Estimated Time:**
- Phase 1: 3-4 hours
- Phase 2: 2-3 hours
- Phase 3: 4-6 hours (optional)

**All critical security vulnerabilities addressed! 🎉**
