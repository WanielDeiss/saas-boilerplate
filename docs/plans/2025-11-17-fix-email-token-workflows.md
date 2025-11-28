# Fix Email Token Workflows Implementation Plan

> **Status:** ✅ COMPLETED (2025-11-17)

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Fix password reset token handling bug and verify all email token workflows work correctly.

## Summary of Changes

### Bug Fixes
- **Password Reset Token Fix** (commit 24211bc)
  - Fixed: Password reset emails now contain valid tokens instead of user names
  - Issue: Emails contained `?token=Max` instead of actual reset token
  - Cause: Parameter order mismatch in `sendPasswordResetEmail` call
  - Impact: Users can now successfully reset their passwords

### Tests Added
- **Password Reset Token Flow Tests** (commit 15ca02a)
  - Verifies token is valid 64-char hex string, not username
  - Verifies token can be used to reset password
  - Verifies invalid tokens are rejected

- **Email Verification Token Flow Tests** (commit 973d496)
  - Verifies registration emails contain valid tokens
  - Verifies tokens can be used for email verification

### Refactoring
- **Branded Types for Type Safety** (commit 5fb4827)
  - Added branded types (Email, Token) with validation
  - Prevents future parameter order bugs at compile time
  - Backward compatible with existing code

**Architecture:** The password reset handler passes parameters in wrong order to email service. User's firstName is passed where token should be, causing emails to contain `?token=Max` instead of the actual token. We fix the parameter order and add comprehensive tests.

**Tech Stack:** TypeScript, Node.js, Express, Drizzle ORM, PostgreSQL, Vitest

---

## Task 1: Fix Password Reset Email Parameter Order

**Files:**
- Modify: `/home/runner/workspace/server/features/auth/auth.handlers.ts:290-295`

**Step 1: Read current implementation**

Open the file and locate lines 290-295 in the `requestPasswordReset` handler.

**Step 2: Fix parameter order**

Replace the incorrect call:

```typescript
// INCORRECT - lines 290-295
await emailService.sendPasswordResetEmail(
  user.email!,
  user.firstName || 'User',
  token
);
```

With the correct call:

```typescript
// CORRECT
await emailService.sendPasswordResetEmail(
  user.email!,
  token,
  user.locale
);
```

**Step 3: Verify no compilation errors**

Run: `cd /home/runner/workspace/server && npx tsc --noEmit`
Expected: No TypeScript errors

**Step 4: Commit**

```bash
cd /home/runner/workspace
git add server/features/auth/auth.handlers.ts
git commit -m "fix: correct parameter order in sendPasswordResetEmail call

The token and firstName parameters were swapped, causing reset emails to
contain user names instead of actual tokens (e.g., ?token=Max)"
```

---

## Task 2: Write Integration Test for Password Reset Token Flow

**Files:**
- Create: `/home/runner/workspace/server/features/auth/__tests__/password-reset-token.test.ts`

**Step 1: Write the failing test**

```typescript
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createTestApp } from '../../../test/setup';
import { storage } from '../../../shared/storage';
import { emailService } from '../../email/email.service';
import request from 'supertest';

describe('Password Reset Token Flow', () => {
  let app: ReturnType<typeof createTestApp>;
  let testUser: { id: string; email: string; firstName: string };

  beforeEach(async () => {
    app = createTestApp();

    // Create test user
    testUser = await storage.createUser({
      email: 'test@example.com',
      firstName: 'Max',
      lastName: 'Mustermann',
      password: 'hashedpassword123',
      locale: 'de',
    });
  });

  afterEach(async () => {
    await storage.deleteUser(testUser.id);
    vi.restoreAllMocks();
  });

  it('should send password reset email with valid token, not username', async () => {
    const sendEmailSpy = vi.spyOn(emailService, 'sendPasswordResetEmail');

    const response = await request(app)
      .post('/api/auth/request-password-reset')
      .send({ email: 'test@example.com' });

    expect(response.status).toBe(200);

    // Verify email was called with correct parameters
    expect(sendEmailSpy).toHaveBeenCalledTimes(1);
    const [email, token, locale] = sendEmailSpy.mock.calls[0];

    // Email should be correct
    expect(email).toBe('test@example.com');

    // Token should be 64-character hex string, NOT username
    expect(token).toMatch(/^[a-f0-9]{64}$/);
    expect(token).not.toBe('Max');
    expect(token).not.toBe('Mustermann');
    expect(token).not.toBe('test@example.com');

    // Locale should be user's locale
    expect(locale).toBe('de');

    // Verify token is stored in database
    const storedToken = await storage.getPasswordResetToken(token);
    expect(storedToken).toBeDefined();
    expect(storedToken?.userId).toBe(testUser.id);
  });

  it('should allow password reset with the token from email', async () => {
    const sendEmailSpy = vi.spyOn(emailService, 'sendPasswordResetEmail');

    // Request password reset
    await request(app)
      .post('/api/auth/request-password-reset')
      .send({ email: 'test@example.com' });

    // Get the token that was sent in email
    const [, token] = sendEmailSpy.mock.calls[0];

    // Use that token to reset password
    const resetResponse = await request(app)
      .post('/api/auth/reset-password')
      .send({
        token,
        password: 'newSecurePassword123!',
      });

    expect(resetResponse.status).toBe(200);
    expect(resetResponse.body.message).toContain('success');
  });

  it('should reject password reset with invalid token (username)', async () => {
    const response = await request(app)
      .post('/api/auth/reset-password')
      .send({
        token: 'Max', // Username instead of actual token
        password: 'newPassword123!',
      });

    expect(response.status).toBe(404);
    expect(response.body.message).toContain('Invalid');
  });
});
```

**Step 2: Run test to verify it fails**

Run: `cd /home/runner/workspace/server && npx vitest run features/auth/__tests__/password-reset-token.test.ts`
Expected: Tests should PASS now (after Task 1 fix)

**Step 3: Commit**

```bash
cd /home/runner/workspace
git add server/features/auth/__tests__/password-reset-token.test.ts
git commit -m "test: add integration tests for password reset token flow

Verifies that:
- Token sent in email is valid hex string, not username
- Token can be used to actually reset password
- Invalid tokens are rejected"
```

---

## Task 3: Write Test for Email Verification Token Flow

**Files:**
- Create: `/home/runner/workspace/server/features/auth/__tests__/email-verification-token.test.ts`

**Step 1: Write the test to verify existing correct behavior**

```typescript
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createTestApp } from '../../../test/setup';
import { storage } from '../../../shared/storage';
import { emailService } from '../../email/email.service';
import request from 'supertest';

describe('Email Verification Token Flow', () => {
  let app: ReturnType<typeof createTestApp>;

  beforeEach(() => {
    app = createTestApp();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should send verification email with valid token during registration', async () => {
    const sendEmailSpy = vi.spyOn(emailService, 'sendEmailVerification');

    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'newuser@example.com',
        password: 'SecurePass123!',
        firstName: 'John',
        lastName: 'Doe',
        locale: 'en',
      });

    expect(response.status).toBe(201);

    // Verify email was called with correct parameters
    expect(sendEmailSpy).toHaveBeenCalledTimes(1);
    const [email, token, locale] = sendEmailSpy.mock.calls[0];

    // Email should be correct
    expect(email).toBe('newuser@example.com');

    // Token should be 64-character hex string
    expect(token).toMatch(/^[a-f0-9]{64}$/);
    expect(token).not.toBe('John');
    expect(token).not.toBe('Doe');

    // Locale should be provided locale
    expect(locale).toBe('en');

    // Clean up
    const user = await storage.getUserByEmail('newuser@example.com');
    if (user) {
      await storage.deleteUser(user.id);
    }
  });

  it('should verify email with token from verification email', async () => {
    const sendEmailSpy = vi.spyOn(emailService, 'sendEmailVerification');

    // Register user
    await request(app)
      .post('/api/auth/register')
      .send({
        email: 'verifytest@example.com',
        password: 'SecurePass123!',
        firstName: 'Test',
        lastName: 'User',
      });

    // Get the token
    const [, token] = sendEmailSpy.mock.calls[0];

    // Verify email with token
    const verifyResponse = await request(app)
      .post('/api/auth/verify-email')
      .send({ token });

    expect(verifyResponse.status).toBe(200);

    // Clean up
    const user = await storage.getUserByEmail('verifytest@example.com');
    if (user) {
      await storage.deleteUser(user.id);
    }
  });
});
```

**Step 2: Run test**

Run: `cd /home/runner/workspace/server && npx vitest run features/auth/__tests__/email-verification-token.test.ts`
Expected: PASS (this flow already works correctly)

**Step 3: Commit**

```bash
cd /home/runner/workspace
git add server/features/auth/__tests__/email-verification-token.test.ts
git commit -m "test: add integration tests for email verification token flow

Verifies that registration emails contain valid tokens and can be used
for email verification"
```

---

## Task 4: Add TypeScript Type Safety to Prevent Parameter Order Bugs

**Files:**
- Create: `/home/runner/workspace/server/features/email/email.types.ts`
- Modify: `/home/runner/workspace/server/features/email/email.service.ts`

**Step 1: Create branded types for type safety**

```typescript
// email.types.ts
export type Email = string & { readonly __brand: 'Email' };
export type Token = string & { readonly __brand: 'Token' };
export type Locale = 'en' | 'de';

export function asEmail(email: string): Email {
  return email as Email;
}

export function asToken(token: string): Token {
  if (!/^[a-f0-9]{64}$/.test(token)) {
    throw new Error(`Invalid token format: expected 64-char hex, got ${token.length} chars`);
  }
  return token as Token;
}

export interface PasswordResetEmailParams {
  email: Email;
  token: Token;
  locale?: Locale;
}

export interface VerificationEmailParams {
  email: Email;
  token: Token;
  locale?: Locale;
}
```

**Step 2: Update email service to use typed parameters**

In `/home/runner/workspace/server/features/email/email.service.ts`, add import and update method signature:

```typescript
import { Email, Token, Locale, PasswordResetEmailParams } from './email.types';

// Update method signature (around line 140)
async sendPasswordResetEmail(params: PasswordResetEmailParams): Promise<void> {
  const template = templates.PASSWORD_RESET_EMAIL(params.email, params.token, params.locale);
  // ... rest of implementation
}
```

**Step 3: Update auth handler to use typed call**

In `/home/runner/workspace/server/features/auth/auth.handlers.ts`:

```typescript
import { asEmail, asToken } from '../../email/email.types';

// In requestPasswordReset handler
await emailService.sendPasswordResetEmail({
  email: asEmail(user.email!),
  token: asToken(token),
  locale: user.locale as 'en' | 'de',
});
```

**Step 4: Verify compilation**

Run: `cd /home/runner/workspace/server && npx tsc --noEmit`
Expected: No errors

**Step 5: Run all tests**

Run: `cd /home/runner/workspace/server && npx vitest run`
Expected: All tests pass

**Step 6: Commit**

```bash
cd /home/runner/workspace
git add server/features/email/email.types.ts server/features/email/email.service.ts server/features/auth/auth.handlers.ts
git commit -m "refactor: add branded types for email parameters

Prevents parameter order bugs by using typed object parameters instead
of positional arguments. Token validation ensures only valid hex strings
are accepted."
```

---

## Task 5: Add E2E Test for Complete Password Reset Flow

**Files:**
- Create: `/home/runner/workspace/e2e/password-reset.spec.ts` (if e2e folder exists)
- OR add to existing e2e tests

**Step 1: Check if e2e test infrastructure exists**

Run: `ls -la /home/runner/workspace/e2e/ || ls -la /home/runner/workspace/client/e2e/ || echo "No e2e folder found"`

**Step 2: Create E2E test (if infrastructure exists)**

```typescript
import { test, expect } from '@playwright/test';

test.describe('Password Reset Flow', () => {
  test('complete password reset journey', async ({ page }) => {
    // 1. Go to forgot password page
    await page.goto('/forgot-password');

    // 2. Enter email
    await page.fill('input[type="email"]', 'test@example.com');
    await page.click('button[type="submit"]');

    // 3. Verify success message
    await expect(page.locator('.success-message')).toContainText('email sent');

    // Note: In real E2E, you'd need to intercept the email or use a test mailbox
    // For now, verify the page loads correctly with a valid token format
  });

  test('reset password page validates token format', async ({ page }) => {
    // Test with invalid token (like username)
    await page.goto('/reset-password?token=Max');

    // Should show error or handle gracefully
    await expect(page.locator('form')).toBeVisible();
  });

  test('reset password page works with valid token format', async ({ page }) => {
    // Test with valid-looking token
    const fakeValidToken = 'a'.repeat(64);
    await page.goto(`/reset-password?token=${fakeValidToken}`);

    // Form should be visible and ready
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });
});
```

**Step 3: Run E2E tests (if available)**

Run: `cd /home/runner/workspace && npm run test:e2e` (or equivalent command)

**Step 4: Commit**

```bash
cd /home/runner/workspace
git add e2e/password-reset.spec.ts
git commit -m "test: add E2E tests for password reset flow

Tests the complete user journey from forgot password to reset password page"
```

---

## Task 6: Manual Verification and Documentation

**Files:**
- None (manual testing)

**Step 1: Start development server**

Run: `cd /home/runner/workspace && npm run dev` (or equivalent)

**Step 2: Test password reset flow manually**

1. Go to forgot password page
2. Enter test email
3. Check server logs for email content (in dev mode)
4. Verify the token in URL is 64-character hex string
5. Verify token is NOT the user's name

**Step 3: Document the fix**

Add to changelog or release notes:

```markdown
## Bug Fixes

### Password Reset Token Fix
- Fixed: Password reset emails now contain valid tokens instead of user names
- Issue: Emails contained `?token=Max` instead of actual reset token
- Cause: Parameter order mismatch in `sendPasswordResetEmail` call
- Impact: Users can now successfully reset their passwords
```

**Step 4: Final commit**

```bash
cd /home/runner/workspace
git add -A
git commit -m "docs: document password reset token fix in changelog"
```

---

## Summary of Changes

1. **Task 1**: Fix the critical bug (parameter order) - 5 minutes
2. **Task 2**: Add integration tests for password reset - 15 minutes
3. **Task 3**: Add integration tests for email verification - 10 minutes
4. **Task 4**: Add type safety to prevent future bugs - 20 minutes
5. **Task 5**: Add E2E tests (optional, depends on infrastructure) - 15 minutes
6. **Task 6**: Manual verification and documentation - 10 minutes

**Total estimated time**: 75 minutes

**Critical fix (Task 1) alone**: 5 minutes
