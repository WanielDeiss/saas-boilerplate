# Async Error Handling Fix + UX Improvement

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Fix server crashes caused by unhandled promise rejections in async handlers and improve UX for "email already exists" error

**Architecture:** Add asyncHandler wrapper to auth and invitation routes (following existing pattern from user/admin/settings). Implement user-friendly redirect flow from register to login when email exists.

**Tech Stack:** Express.js, TypeScript, React, Wouter (routing)

---

## Background

**Current Problem:**
- Server crashes when `ConflictError` is thrown in auth registration
- 13 async handlers in auth + invitation features are not wrapped
- User sees technical error message with no guidance

**Root Cause:**
- Auth and invitation features added recently didn't follow existing pattern
- User, admin, settings features already use `asyncHandler` correctly
- The middleware exists but wasn't applied to new routes

---

## Task 1: Fix Auth Routes (8 handlers)

**Files:**
- Modify: `/home/runner/workspace/server/features/auth/auth.routes.ts`

**Step 1: Add asyncHandler import**

At line 10 (after validate import), add:
```typescript
import { asyncHandler } from '@server/shared/middleware/async-handler';
```

**Step 2: Wrap register handler**

Change line 23 from:
```typescript
authRouter.post('/register', validate(schemas.registerSchema), handlers.register);
```

To:
```typescript
authRouter.post('/register', validate(schemas.registerSchema), asyncHandler(handlers.register));
```

**Step 3: Wrap login handler**

Change line 33 from:
```typescript
authRouter.post('/login', validate(schemas.loginSchema), handlers.login);
```

To:
```typescript
authRouter.post('/login', validate(schemas.loginSchema), asyncHandler(handlers.login));
```

**Step 4: Wrap verifyEmail handler**

Change line 43 from:
```typescript
authRouter.post('/verify-email', validate(schemas.verifyEmailSchema), handlers.verifyEmail);
```

To:
```typescript
authRouter.post('/verify-email', validate(schemas.verifyEmailSchema), asyncHandler(handlers.verifyEmail));
```

**Step 5: Wrap resendVerification handler**

Change line 55 from:
```typescript
authRouter.post(
  '/resend-verification',
  validate(schemas.resendVerificationSchema),
  handlers.resendVerification
);
```

To:
```typescript
authRouter.post(
  '/resend-verification',
  validate(schemas.resendVerificationSchema),
  asyncHandler(handlers.resendVerification)
);
```

**Step 6: Wrap requestPasswordReset handler**

Change line 69 from:
```typescript
authRouter.post(
  '/request-password-reset',
  validate(schemas.requestPasswordResetSchema),
  handlers.requestPasswordReset
);
```

To:
```typescript
authRouter.post(
  '/request-password-reset',
  validate(schemas.requestPasswordResetSchema),
  asyncHandler(handlers.requestPasswordReset)
);
```

**Step 7: Wrap resetPassword handler**

Change line 80 from:
```typescript
authRouter.post('/reset-password', validate(schemas.resetPasswordSchema), handlers.resetPassword);
```

To:
```typescript
authRouter.post('/reset-password', validate(schemas.resetPasswordSchema), asyncHandler(handlers.resetPassword));
```

**Step 8: Wrap logout handler**

Change line 89 from:
```typescript
authRouter.post('/logout', handlers.logout);
```

To:
```typescript
authRouter.post('/logout', asyncHandler(handlers.logout));
```

**Step 9: Wrap getCurrentUser handler**

Change line 98 from:
```typescript
authRouter.get('/me', handlers.getCurrentUser);
```

To:
```typescript
authRouter.get('/me', asyncHandler(handlers.getCurrentUser));
```

**Step 10: Run type check**

Run: `npm run check`
Expected: No errors (TypeScript should pass)

**Step 11: Test the fix**

Start server: `npm run dev`
Try to register with existing email: `hallo@marcusburk.de`
Expected: Server should NOT crash, should return 409 JSON response

**Step 12: Commit**

```bash
git add server/features/auth/auth.routes.ts
git commit -m "fix: wrap auth handlers with asyncHandler to prevent server crashes"
```

---

## Task 2: Fix Invitation Routes (5 handlers)

**Files:**
- Modify: `/home/runner/workspace/server/features/invitation/invitation.routes.ts`

**Step 1: Add asyncHandler import**

At line 8 (after validate import), add:
```typescript
import { asyncHandler } from '@server/shared/middleware/async-handler';
```

**Step 2: Wrap verifyInvitationToken handler**

Change line 21 from:
```typescript
invitationRouter.get('/verify/:token', handlers.verifyInvitationToken);
```

To:
```typescript
invitationRouter.get('/verify/:token', asyncHandler(handlers.verifyInvitationToken));
```

**Step 3: Wrap acceptInvitation handler**

Change line 28 from:
```typescript
invitationRouter.post('/accept', validate(schemas.acceptInvitationSchema), handlers.acceptInvitation);
```

To:
```typescript
invitationRouter.post('/accept', validate(schemas.acceptInvitationSchema), asyncHandler(handlers.acceptInvitation));
```

**Step 4: Wrap createInvitation handler**

Change line 41 from:
```typescript
invitationRouter.post(
  '/admin',
  authenticate,
  requireAdmin,
  validate(schemas.createInvitationSchema),
  handlers.createInvitation
);
```

To:
```typescript
invitationRouter.post(
  '/admin',
  authenticate,
  requireAdmin,
  validate(schemas.createInvitationSchema),
  asyncHandler(handlers.createInvitation)
);
```

**Step 5: Wrap listInvitations handler**

Change line 49 from:
```typescript
invitationRouter.get('/admin', authenticate, requireAdmin, handlers.listInvitations);
```

To:
```typescript
invitationRouter.get('/admin', authenticate, requireAdmin, asyncHandler(handlers.listInvitations));
```

**Step 6: Wrap deleteInvitation handler**

Change line 57 from:
```typescript
invitationRouter.delete('/admin/:id', authenticate, requireAdmin, handlers.deleteInvitation);
```

To:
```typescript
invitationRouter.delete('/admin/:id', authenticate, requireAdmin, asyncHandler(handlers.deleteInvitation));
```

**Step 7: Run type check**

Run: `npm run check`
Expected: No errors

**Step 8: Commit**

```bash
git add server/features/invitation/invitation.routes.ts
git commit -m "fix: wrap invitation handlers with asyncHandler"
```

---

## Task 3: Fix Inline Handler in routes.ts

**Files:**
- Modify: `/home/runner/workspace/server/routes.ts`

**Step 1: Add asyncHandler import**

At line 5 (after authenticate import), add:
```typescript
import { asyncHandler } from './shared/middleware/async-handler';
```

**Step 2: Wrap inline handler**

Change lines 32-44 from:
```typescript
app.get('/api/auth/user', authenticate, async (req, res) => {
  try {
    const userWithSubscription = await storage.getUserWithSubscription(req.userId!);
    if (!userWithSubscription) {
      return res.status(404).json({ message: 'User not found' });
    }
    const { password, ...sanitizedUser } = userWithSubscription;
    res.json(sanitizedUser);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ message: 'Failed to fetch user' });
  }
});
```

To:
```typescript
app.get('/api/auth/user', authenticate, asyncHandler(async (req, res) => {
  const userWithSubscription = await storage.getUserWithSubscription(req.userId!);
  if (!userWithSubscription) {
    return res.status(404).json({ message: 'User not found' });
  }
  const { password, ...sanitizedUser } = userWithSubscription;
  res.json(sanitizedUser);
}));
```

Note: Removed try-catch since asyncHandler will handle errors

**Step 3: Run type check**

Run: `npm run check`
Expected: No errors

**Step 4: Restart server and verify**

Run: `npm run dev`
Test: Navigate to `/api/auth/user` (should work without crashes)

**Step 5: Commit**

```bash
git add server/routes.ts
git commit -m "fix: wrap inline auth/user handler with asyncHandler"
```

---

## Task 4: Improve UX - Change ConflictError to Success Response

**Files:**
- Modify: `/home/runner/workspace/server/features/auth/auth.handlers.ts`

**Step 1: Change register handler response for existing email**

Change lines 57-61 from:
```typescript
// Check if user already exists
const existingUser = await storage.getUserByEmail(email);
if (existingUser) {
  throw new ConflictError('User with this email already exists');
}
```

To:
```typescript
// Check if user already exists
const existingUser = await storage.getUserByEmail(email);
if (existingUser) {
  // User-friendly response instead of error
  return res.status(200).json({
    emailExists: true,
    message: 'An account with this email already exists. Please login instead.',
    email: email,
  });
}
```

**Step 2: Run type check**

Run: `npm run check`
Expected: No errors

**Step 3: Test backend response**

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"hallo@marcusburk.de","password":"test1234","firstName":"Test","lastName":"User"}'
```

Expected: `{"emailExists":true,"message":"An account with this email already exists...","email":"hallo@marcusburk.de"}`

**Step 4: Commit**

```bash
git add server/features/auth/auth.handlers.ts
git commit -m "feat: return user-friendly response for existing email instead of error"
```

---

## Task 5: Frontend - Redirect from Register to Login on Existing Email

**Files:**
- Modify: `/home/runner/workspace/client/src/marketing/pages/Register.tsx`

**Step 1: Update handleSubmit to detect emailExists**

Change lines 77-89 from:
```typescript
if (!res.ok) {
  const errorData = await res.json();
  throw new Error(errorData.error || 'Registration failed');
}

// Success!
setSuccess(true);
} catch (err: any) {
  setError(err.message || 'Failed to register');
} finally {
  setSubmitting(false);
}
```

To:
```typescript
if (!res.ok) {
  const errorData = await res.json();
  throw new Error(errorData.error || 'Registration failed');
}

const data = await res.json();

// Check if email already exists (user-friendly flow)
if (data.emailExists) {
  setLocation(`/login?email=${encodeURIComponent(formData.email)}&reason=exists`);
  return;
}

// Success!
setSuccess(true);
} catch (err: any) {
  setError(err.message || 'Failed to register');
} finally {
  setSubmitting(false);
}
```

**Step 2: Run type check**

Run: `npm run check`
Expected: No errors

**Step 3: Test redirect**

Navigate to `/register`
Enter: `hallo@marcusburk.de`
Expected: Redirects to `/login?email=hallo@marcusburk.de&reason=exists`

**Step 4: Commit**

```bash
git add client/src/marketing/pages/Register.tsx
git commit -m "feat: redirect to login with pre-filled email when account exists"
```

---

## Task 6: Frontend - Pre-fill Email and Show Message on Login

**Files:**
- Modify: `/home/runner/workspace/client/src/marketing/pages/Login.tsx`

**Step 1: Add URL params reading**

At line 20 (after formErrors useState), add:
```typescript
// Read URL params for pre-filled email and messages
useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const emailParam = params.get('email');
  const reasonParam = params.get('reason');

  // Pre-fill email if provided
  if (emailParam) {
    setFormData(prev => ({ ...prev, email: emailParam }));
  }

  // Show friendly message if redirected from register
  if (reasonParam === 'exists') {
    setError('An account with this email already exists. Please login below.');
  }
}, []);
```

**Step 2: Add React import for useEffect**

At line 1, ensure useEffect is imported:
```typescript
import { useState, useEffect } from 'react';
```

**Step 3: Run type check**

Run: `npm run check`
Expected: No errors

**Step 4: Test full flow**

1. Navigate to `/register`
2. Enter `hallo@marcusburk.de` + password
3. Submit form
4. Should redirect to `/login` with email pre-filled and message shown
5. Enter password and login

**Step 5: Commit**

```bash
git add client/src/marketing/pages/Login.tsx
git commit -m "feat: pre-fill email from URL params and show friendly message"
```

---

## Task 7: Final Verification

**Step 1: Run full type check**

Run: `npm run check`
Expected: No TypeScript errors

**Step 2: Start server and test all scenarios**

```bash
npm run dev
```

Test scenarios:
1. ✅ Register with new email → Success
2. ✅ Register with existing email → Redirect to login
3. ✅ Login with correct password → Success
4. ✅ Login with wrong password → Error (server doesn't crash)
5. ✅ Verify email with invalid token → Error (server doesn't crash)
6. ✅ Password reset with invalid token → Error (server doesn't crash)

**Step 3: Check server logs**

Expected: No crashes, all errors returned as JSON responses

**Step 4: Final commit**

```bash
git add .
git commit -m "chore: verify async error handling and UX improvements"
```

---

## Summary of Changes

**Backend (3 files):**
- `server/features/auth/auth.routes.ts` - Wrapped 8 handlers
- `server/features/invitation/invitation.routes.ts` - Wrapped 5 handlers
- `server/routes.ts` - Wrapped 1 inline handler
- `server/features/auth/auth.handlers.ts` - Changed ConflictError to success response

**Frontend (2 files):**
- `client/src/marketing/pages/Register.tsx` - Redirect to login on existing email
- `client/src/marketing/pages/Login.tsx` - Pre-fill email and show message

**Result:**
- ✅ Server no longer crashes on validation errors
- ✅ All async errors properly caught and returned as HTTP responses
- ✅ User-friendly flow from register to login
- ✅ Consistent error handling across all features
