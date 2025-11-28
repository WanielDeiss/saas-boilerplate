# Settings Frontend Completion - Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Connect the Settings page UI to backend APIs (Profile Save, Password Change, Account Deletion) to make all settings functional.

**Architecture:**
- Create React Query hooks for User API endpoints in `client/src/app/features/settings/hooks/`
- Add useMutation calls to SettingsTabs.tsx buttons
- Implement Password Change backend endpoint (missing)
- Follow existing patterns from billing hooks

**Tech Stack:** React Query (TanStack Query), Zod validation, Express.js, bcrypt

---

## Task 1: Create Settings API Hooks File

**Files:**
- Create: `client/src/app/features/settings/hooks/use-settings-api.tsx`

**Step 1: Create hooks directory**

```bash
mkdir -p client/src/app/features/settings/hooks
```

**Step 2: Write the hooks file with useUpdateProfile mutation**

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/shared/lib/queryClient';
import { useToast } from '@/shared/hooks/use-toast';

interface UpdateProfileData {
  firstName?: string;
  lastName?: string;
  locale?: 'en' | 'de';
}

interface UpdateProfileResponse {
  message: string;
  user: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    locale: 'en' | 'de';
    profileImageUrl: string | null;
  };
}

/**
 * Update user profile (firstName, lastName, locale)
 * PATCH /api/user/profile
 */
export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: UpdateProfileData) => {
      const res = await apiRequest('PATCH', '/api/user/profile', data);

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to update profile');
      }

      return (await res.json()) as UpdateProfileResponse;
    },
    onSuccess: (data) => {
      // Invalidate user query to refresh data
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      toast({
        title: 'Success',
        description: data.message,
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

/**
 * Delete user account
 * DELETE /api/user/account
 */
export function useDeleteAccount() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async () => {
      const res = await apiRequest('DELETE', '/api/user/account', undefined);

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to delete account');
      }

      return res.json();
    },
    onSuccess: () => {
      toast({
        title: 'Account Deleted',
        description: 'Your account has been permanently deleted.',
      });
      // Redirect to home page after deletion
      window.location.href = '/';
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

/**
 * Change user password
 * POST /api/user/change-password
 */
export function useChangePassword() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: ChangePasswordData) => {
      const res = await apiRequest('POST', '/api/user/change-password', data);

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to change password');
      }

      return res.json();
    },
    onSuccess: () => {
      toast({
        title: 'Success',
        description: 'Password changed successfully',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}
```

**Step 3: Verify file was created**

```bash
ls -la client/src/app/features/settings/hooks/
```

Expected: `use-settings-api.tsx` listed

**Step 4: Run type check**

```bash
npm run check 2>&1 | head -20
```

Expected: No errors related to use-settings-api.tsx (changePassword endpoint not yet created, but TypeScript should pass)

**Step 5: Commit**

```bash
git add client/src/app/features/settings/hooks/
git commit -m "feat(settings): add React Query hooks for user settings API"
```

---

## Task 2: Connect Save Profile Button

**Files:**
- Modify: `client/src/app/features/settings/SettingsTabs.tsx:204-209`

**Step 1: Import the new hook**

Add to imports at top of file (after line 14):

```typescript
import { useUpdateProfile, useDeleteAccount, useChangePassword } from './hooks/use-settings-api';
```

**Step 2: Initialize the mutation hook**

Add after line 26 (after emailNotifications state):

```typescript
// Profile update mutation
const updateProfileMutation = useUpdateProfile();
```

**Step 3: Create save handler function**

Add after line 100 (after handleFileChange function):

```typescript
const handleSaveProfile = () => {
  updateProfileMutation.mutate({
    firstName: firstName || undefined,
    lastName: lastName || undefined,
    locale,
  });
};
```

**Step 4: Connect button onClick**

Replace lines 204-209:

```typescript
<Button
  data-testid="button-save-profile"
  className="hover-elevate active-elevate-2"
  onClick={handleSaveProfile}
  disabled={updateProfileMutation.isPending}
>
  {updateProfileMutation.isPending ? 'Saving...' : 'Save Changes'}
</Button>
```

**Step 5: Run type check**

```bash
npm run check
```

Expected: PASS with no errors

**Step 6: Test manually (optional)**

```bash
npm run dev
```

Then go to Settings → Profile → Change name → Click Save → Should see success toast

**Step 7: Commit**

```bash
git add client/src/app/features/settings/SettingsTabs.tsx
git commit -m "feat(settings): connect Save Profile button to API"
```

---

## Task 3: Connect Delete Account Button

**Files:**
- Modify: `client/src/app/features/settings/SettingsTabs.tsx:280-285`

**Step 1: Initialize delete mutation hook**

Add after the updateProfileMutation initialization:

```typescript
const deleteAccountMutation = useDeleteAccount();
```

**Step 2: Create delete handler function**

Add after handleSaveProfile function:

```typescript
const handleDeleteAccount = () => {
  deleteAccountMutation.mutate();
};
```

**Step 3: Connect AlertDialogAction onClick**

Replace lines 280-285:

```typescript
<AlertDialogAction
  data-testid="button-confirm-delete"
  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
  onClick={handleDeleteAccount}
  disabled={deleteAccountMutation.isPending}
>
  {deleteAccountMutation.isPending ? 'Deleting...' : 'Delete Account'}
</AlertDialogAction>
```

**Step 4: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 5: Commit**

```bash
git add client/src/app/features/settings/SettingsTabs.tsx
git commit -m "feat(settings): connect Delete Account button to API"
```

---

## Task 4: Add Password Change Backend Endpoint - Schema

**Files:**
- Modify: `server/features/user/user.schema.ts`

**Step 1: Add changePassword schema**

Add at end of file (after line 37):

```typescript
/**
 * Schema for changing password
 * POST /api/user/change-password
 */
export const changePassword = z.object({
  currentPassword: z.string().min(8, { message: 'Current password must be at least 8 characters' }),
  newPassword: z.string().min(8, { message: 'New password must be at least 8 characters' }),
});

export type ChangePasswordInput = z.infer<typeof changePassword>;
```

**Step 2: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 3: Commit**

```bash
git add server/features/user/user.schema.ts
git commit -m "feat(user): add Zod schema for password change"
```

---

## Task 5: Add Password Change Backend Endpoint - Handler

**Files:**
- Modify: `server/features/user/user.handlers.ts`

**Step 1: Add bcrypt import**

Add at top of file (after line 6):

```typescript
import bcrypt from 'bcryptjs';
```

**Step 2: Add changePassword handler**

Add at end of file (after incrementUsage handler, after line 155):

```typescript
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
```

**Step 3: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 4: Commit**

```bash
git add server/features/user/user.handlers.ts
git commit -m "feat(user): add password change handler with bcrypt"
```

---

## Task 6: Add Password Change Backend Endpoint - Route

**Files:**
- Modify: `server/features/user/user.routes.ts`

**Step 1: Add route after avatar upload route**

Add after line 56 (after avatar upload route):

```typescript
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
```

**Step 2: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 3: Test endpoint exists**

```bash
npm run dev &
sleep 5
curl -X POST http://localhost:5000/api/user/change-password \
  -H "Content-Type: application/json" \
  -d '{"currentPassword": "test", "newPassword": "test1234"}' \
  | jq .
```

Expected: 401 Unauthorized (not logged in) - but route exists

**Step 4: Commit**

```bash
git add server/features/user/user.routes.ts
git commit -m "feat(user): add password change route with validation"
```

---

## Task 7: Add Password Change Dialog UI

**Files:**
- Modify: `client/src/app/features/settings/SettingsTabs.tsx`

**Step 1: Add Dialog imports**

Update imports at line 10 to add Dialog components:

```typescript
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shared/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
```

**Step 2: Add password state variables**

Add after emailNotifications state (after line 26):

```typescript
const [showPasswordDialog, setShowPasswordDialog] = useState(false);
const [currentPassword, setCurrentPassword] = useState('');
const [newPassword, setNewPassword] = useState('');
const [confirmPassword, setConfirmPassword] = useState('');
```

**Step 3: Initialize change password mutation**

Add after deleteAccountMutation:

```typescript
const changePasswordMutation = useChangePassword();
```

**Step 4: Add password change handler**

Add after handleDeleteAccount:

```typescript
const handleChangePassword = () => {
  if (newPassword !== confirmPassword) {
    toast({
      title: 'Error',
      description: 'New passwords do not match',
      variant: 'destructive',
    });
    return;
  }

  changePasswordMutation.mutate(
    {
      currentPassword,
      newPassword,
    },
    {
      onSuccess: () => {
        setShowPasswordDialog(false);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      },
    }
  );
};
```

**Step 5: Replace Change Password button with Dialog**

Replace lines 224-232 (the entire password section):

```typescript
<div>
  <h3 className="text-sm font-medium mb-4">Password</h3>
  <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
    <DialogTrigger asChild>
      <Button
        variant="outline"
        data-testid="button-change-password"
        className="hover-elevate active-elevate-2"
      >
        Change Password
      </Button>
    </DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Change Password</DialogTitle>
        <DialogDescription>
          Enter your current password and choose a new one.
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="current-password">Current Password</Label>
          <Input
            id="current-password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            data-testid="input-current-password"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="new-password">New Password</Label>
          <Input
            id="new-password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            data-testid="input-new-password"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm-password">Confirm New Password</Label>
          <Input
            id="confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            data-testid="input-confirm-password"
          />
        </div>
      </div>
      <DialogFooter>
        <Button
          variant="outline"
          onClick={() => setShowPasswordDialog(false)}
        >
          Cancel
        </Button>
        <Button
          onClick={handleChangePassword}
          disabled={changePasswordMutation.isPending || !currentPassword || !newPassword || !confirmPassword}
          data-testid="button-submit-password-change"
        >
          {changePasswordMutation.isPending ? 'Changing...' : 'Change Password'}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</div>
```

**Step 6: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 7: Commit**

```bash
git add client/src/app/features/settings/SettingsTabs.tsx
git commit -m "feat(settings): add Change Password dialog with form"
```

---

## Task 8: Write Tests for Settings Hooks

**Files:**
- Create: `client/src/app/features/settings/__tests__/use-settings-api.test.tsx`

**Step 1: Create test directory**

```bash
mkdir -p client/src/app/features/settings/__tests__
```

**Step 2: Write the test file**

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useUpdateProfile, useDeleteAccount, useChangePassword } from '../hooks/use-settings-api';
import * as queryClient from '@/shared/lib/queryClient';
import { Toaster } from '@/shared/components/ui/toaster';

// Mock apiRequest
vi.mock('@/shared/lib/queryClient', () => ({
  apiRequest: vi.fn(),
}));

// Mock useToast
const mockToast = vi.fn();
vi.mock('@/shared/hooks/use-toast', () => ({
  useToast: () => ({ toast: mockToast }),
}));

const createWrapper = () => {
  const testQueryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={testQueryClient}>
      {children}
      <Toaster />
    </QueryClientProvider>
  );
};

describe('useUpdateProfile', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should update profile successfully', async () => {
    const mockResponse = {
      ok: true,
      json: async () => ({
        message: 'Profile updated successfully',
        user: { id: '1', firstName: 'John', lastName: 'Doe', locale: 'en' },
      }),
    };
    vi.mocked(queryClient.apiRequest).mockResolvedValueOnce(mockResponse as Response);

    const { result } = renderHook(() => useUpdateProfile(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ firstName: 'John', lastName: 'Doe' });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(queryClient.apiRequest).toHaveBeenCalledWith('PATCH', '/api/user/profile', {
      firstName: 'John',
      lastName: 'Doe',
    });
    expect(mockToast).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Success',
      })
    );
  });

  it('should handle update profile error', async () => {
    const mockResponse = {
      ok: false,
      json: async () => ({ message: 'Validation error' }),
    };
    vi.mocked(queryClient.apiRequest).mockResolvedValueOnce(mockResponse as Response);

    const { result } = renderHook(() => useUpdateProfile(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ firstName: '' });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(mockToast).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Error',
        variant: 'destructive',
      })
    );
  });
});

describe('useDeleteAccount', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock window.location
    Object.defineProperty(window, 'location', {
      value: { href: '' },
      writable: true,
    });
  });

  it('should delete account and redirect', async () => {
    const mockResponse = {
      ok: true,
      json: async () => ({ message: 'Account deleted successfully' }),
    };
    vi.mocked(queryClient.apiRequest).mockResolvedValueOnce(mockResponse as Response);

    const { result } = renderHook(() => useDeleteAccount(), {
      wrapper: createWrapper(),
    });

    result.current.mutate();

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(queryClient.apiRequest).toHaveBeenCalledWith('DELETE', '/api/user/account', undefined);
    expect(window.location.href).toBe('/');
  });
});

describe('useChangePassword', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should change password successfully', async () => {
    const mockResponse = {
      ok: true,
      json: async () => ({ message: 'Password changed successfully' }),
    };
    vi.mocked(queryClient.apiRequest).mockResolvedValueOnce(mockResponse as Response);

    const { result } = renderHook(() => useChangePassword(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      currentPassword: 'oldpass123',
      newPassword: 'newpass123',
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(queryClient.apiRequest).toHaveBeenCalledWith('POST', '/api/user/change-password', {
      currentPassword: 'oldpass123',
      newPassword: 'newpass123',
    });
    expect(mockToast).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Success',
        description: 'Password changed successfully',
      })
    );
  });

  it('should handle wrong current password error', async () => {
    const mockResponse = {
      ok: false,
      json: async () => ({ message: 'Current password is incorrect' }),
    };
    vi.mocked(queryClient.apiRequest).mockResolvedValueOnce(mockResponse as Response);

    const { result } = renderHook(() => useChangePassword(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      currentPassword: 'wrongpass',
      newPassword: 'newpass123',
    });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(mockToast).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Error',
        description: 'Current password is incorrect',
        variant: 'destructive',
      })
    );
  });
});
```

**Step 3: Run tests**

```bash
npm run test:frontend client/src/app/features/settings/__tests__/use-settings-api.test.tsx
```

Expected: All tests PASS

**Step 4: Commit**

```bash
git add client/src/app/features/settings/__tests__/
git commit -m "test(settings): add tests for settings API hooks"
```

---

## Task 9: Write Tests for Password Change Handler

**Files:**
- Create: `server/features/user/__tests__/user.handlers.test.ts`

**Step 1: Create test directory**

```bash
mkdir -p server/features/user/__tests__
```

**Step 2: Write the test file**

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response } from 'express';
import * as handlers from '../user.handlers';
import { storage } from '../../../shared/storage';
import bcrypt from 'bcryptjs';
import type { AuthRequest } from '../../auth/auth.types';

// Mock storage
vi.mock('../../../shared/storage', () => ({
  storage: {
    getUser: vi.fn(),
    updateUser: vi.fn(),
  },
}));

// Mock bcrypt
vi.mock('bcryptjs', () => ({
  default: {
    compare: vi.fn(),
    hash: vi.fn(),
  },
}));

describe('changePassword handler', () => {
  let mockReq: Partial<AuthRequest>;
  let mockRes: Partial<Response>;

  beforeEach(() => {
    vi.clearAllMocks();

    mockReq = {
      userId: 'user-123',
      body: {
        currentPassword: 'oldpassword123',
        newPassword: 'newpassword123',
      },
    };

    mockRes = {
      json: vi.fn(),
    };
  });

  it('should change password successfully', async () => {
    const mockUser = {
      id: 'user-123',
      email: 'test@example.com',
      password: 'hashed_old_password',
    };

    vi.mocked(storage.getUser).mockResolvedValueOnce(mockUser as any);
    vi.mocked(bcrypt.compare).mockResolvedValueOnce(true as never);
    vi.mocked(bcrypt.hash).mockResolvedValueOnce('hashed_new_password' as never);
    vi.mocked(storage.updateUser).mockResolvedValueOnce(mockUser as any);

    await handlers.changePassword(mockReq as AuthRequest, mockRes as Response);

    expect(storage.getUser).toHaveBeenCalledWith('user-123');
    expect(bcrypt.compare).toHaveBeenCalledWith('oldpassword123', 'hashed_old_password');
    expect(bcrypt.hash).toHaveBeenCalledWith('newpassword123', 12);
    expect(storage.updateUser).toHaveBeenCalledWith('user-123', {
      password: 'hashed_new_password',
    });
    expect(mockRes.json).toHaveBeenCalledWith({
      message: 'Password changed successfully',
    });
  });

  it('should reject wrong current password', async () => {
    const mockUser = {
      id: 'user-123',
      email: 'test@example.com',
      password: 'hashed_old_password',
    };

    vi.mocked(storage.getUser).mockResolvedValueOnce(mockUser as any);
    vi.mocked(bcrypt.compare).mockResolvedValueOnce(false as never);

    await expect(
      handlers.changePassword(mockReq as AuthRequest, mockRes as Response)
    ).rejects.toThrow('Current password is incorrect');
  });

  it('should reject OAuth users without password', async () => {
    const mockUser = {
      id: 'user-123',
      email: 'test@example.com',
      password: null, // OAuth user
    };

    vi.mocked(storage.getUser).mockResolvedValueOnce(mockUser as any);

    await expect(
      handlers.changePassword(mockReq as AuthRequest, mockRes as Response)
    ).rejects.toThrow('Password change not available for OAuth users');
  });

  it('should reject same password', async () => {
    mockReq.body = {
      currentPassword: 'samepassword123',
      newPassword: 'samepassword123',
    };

    const mockUser = {
      id: 'user-123',
      email: 'test@example.com',
      password: 'hashed_password',
    };

    vi.mocked(storage.getUser).mockResolvedValueOnce(mockUser as any);
    vi.mocked(bcrypt.compare).mockResolvedValueOnce(true as never);

    await expect(
      handlers.changePassword(mockReq as AuthRequest, mockRes as Response)
    ).rejects.toThrow('New password must be different from current password');
  });

  it('should reject unauthenticated requests', async () => {
    mockReq.userId = undefined;

    await expect(
      handlers.changePassword(mockReq as AuthRequest, mockRes as Response)
    ).rejects.toThrow();
  });
});
```

**Step 3: Run tests**

```bash
npm run test server/features/user/__tests__/user.handlers.test.ts
```

Expected: All tests PASS

**Step 4: Commit**

```bash
git add server/features/user/__tests__/
git commit -m "test(user): add tests for password change handler"
```

---

## Task 10: Final Integration Test & Verification

**Files:**
- None (verification only)

**Step 1: Run all type checks**

```bash
npm run check
```

Expected: PASS with no errors

**Step 2: Run all tests**

```bash
npm test
```

Expected: All tests PASS

**Step 3: Start dev server and test manually**

```bash
npm run dev
```

Test checklist:
- [ ] Go to Settings → Profile
- [ ] Change firstName → Click Save → See success toast → Name updates
- [ ] Go to Account tab → Click Change Password → Dialog opens
- [ ] Enter passwords → Submit → See success/error toast
- [ ] Click Delete Account → Confirm → Account deleted → Redirect to home

**Step 4: Final commit with all changes**

```bash
git add -A
git status
git commit -m "feat: complete settings frontend-backend integration

- Add React Query hooks for user profile API
- Connect Save Profile button to PATCH /api/user/profile
- Connect Delete Account button to DELETE /api/user/account
- Add Password Change endpoint with bcrypt validation
- Add Password Change dialog UI
- Add comprehensive tests for hooks and handlers"
```

---

## Summary

This plan completes the Settings page by:

1. **Creating hooks** for user API endpoints (Update Profile, Delete Account, Change Password)
2. **Connecting UI** to backend (Save Profile, Delete Account buttons)
3. **Adding missing backend** (Password Change endpoint with security)
4. **Adding Password Change UI** (Dialog with form validation)
5. **Writing tests** for both frontend hooks and backend handlers

Total estimated time: 45-60 minutes for experienced developer.

All changes follow existing patterns from billing hooks and maintain the project's architecture standards (Feature-First, TDD, DRY).
