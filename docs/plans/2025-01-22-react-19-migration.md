# React 19 Migration Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Migrate NoCodeReviews SaaS Boilerplate from React 18.3.1 to React 19 stable

**Architecture:** Progressive migration approach with comprehensive testing at each stage. Upgrade core React packages first, then update types, fix breaking changes, update dependencies, and finally adopt new React 19 features where beneficial.

**Tech Stack:** React 19, TypeScript 5.6.3, Vite 5, Vitest 4, TanStack Query v5, Radix UI (latest), Wouter 3

**Context:** This is a POST-v1.0.0 migration (recommended for v1.1.0 or v2.0.0). Complete all TypeScript errors and publication readiness tasks BEFORE starting this migration.

---

## Prerequisites Verification

**BEFORE starting this migration, verify:**
- [ ] All 26 TypeScript errors are resolved (`npm run check` returns 0 errors)
- [ ] All tests pass (`npm test` and `npm run test:frontend` both green)
- [ ] Production build succeeds (`npm run build`)
- [ ] Current branch is clean or on dedicated migration branch
- [ ] You have reviewed React 19 breaking changes: https://react.dev/blog/2024/12/05/react-19

**If prerequisites not met:** STOP and complete publication readiness plan first.

---

## Task 1: Create Migration Branch & Backup

**Files:**
- Modify: `N/A` (Git operations only)

**Step 1: Create feature branch**

```bash
git checkout -b feature/react-19-migration
```

**Expected:** New branch created

**Step 2: Verify clean working directory**

```bash
git status
```

**Expected:** No uncommitted changes except known files from gitStatus

**Step 3: Create backup tag**

```bash
git tag -a pre-react-19 -m "Backup before React 19 migration"
```

**Expected:** Tag created

**Step 4: Commit branch creation**

```bash
git commit --allow-empty -m "chore: start React 19 migration branch"
```

**Expected:** Empty commit created for branch tracking

---

## Task 2: Update Core React Dependencies

**Files:**
- Modify: `package.json:94-96,131-132`

**Step 1: Update React and React DOM to v19**

Edit `package.json`:

```json
{
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0"
  }
}
```

**Step 2: Install updated dependencies**

```bash
npm install
```

**Expected:** Dependencies installed successfully (warnings about peer dependencies are OK for now)

**Step 3: Verify installation**

```bash
npm list react react-dom
```

**Expected:** Shows React 19.0.0 and React-DOM 19.0.0

**Step 4: Run type check**

```bash
npm run check
```

**Expected:** May show errors - that's OK, we'll fix in next tasks. Note error count.

**Step 5: Commit dependency updates**

```bash
git add package.json package-lock.json
git commit -m "chore: upgrade React to v19.0.0"
```

---

## Task 3: Fix TypeScript Type Errors - Part 1 (React Types)

**Context:** React 19 removes some deprecated types and changes others.

**Files:**
- Review all TypeScript errors from `npm run check`
- Common files to fix: All `.tsx` files using React components

**Step 1: Identify type errors**

```bash
npm run check 2>&1 | tee react-19-errors.txt
```

**Expected:** Error output saved to `react-19-errors.txt`

**Step 2: Fix common type changes**

React 19 type changes to apply globally:

**Change 1: `React.FC` no longer has implicit `children` prop**

```typescript
// ❌ Before (React 18)
const Component: React.FC = ({ children }) => {
  return <div>{children}</div>
}

// ✅ After (React 19) - explicitly type children
const Component: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  return <div>{children}</div>
}

// ✅ Alternative (preferred) - don't use React.FC
const Component = ({ children }: { children?: React.ReactNode }) => {
  return <div>{children}</div>
}
```

**Change 2: `ref` is now a regular prop (no more `forwardRef` needed in many cases)**

```typescript
// ❌ Before (React 18)
import { forwardRef } from 'react'

const Input = forwardRef<HTMLInputElement, Props>((props, ref) => {
  return <input ref={ref} {...props} />
})

// ✅ After (React 19) - ref is a prop
const Input = ({ ref, ...props }: Props & { ref?: React.Ref<HTMLInputElement> }) => {
  return <input ref={ref} {...props} />
}
```

**Step 3: Search for React.FC usage**

```bash
npx rg "React\.FC(?!<)" client/src --type tsx
```

**Expected:** List of files using `React.FC` without children type

**Step 4: Fix each React.FC usage (manual process)**

For each file found:
1. Open file
2. Add explicit `children` type if component uses children
3. Or remove `React.FC` and use regular function typing

**Example fix in `client/src/shared/components/layouts/DashboardLayout.tsx`:**

```typescript
// Before
const DashboardLayout: React.FC = ({ children }) => {
  // ...
}

// After
const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  // ...
}
```

**Step 5: Run type check after fixes**

```bash
npm run check
```

**Expected:** Fewer errors than before (track progress)

**Step 6: Commit type fixes**

```bash
git add -A
git commit -m "fix: update React.FC types for React 19"
```

---

## Task 4: Fix TypeScript Type Errors - Part 2 (Event Handlers)

**Context:** React 19 changes some event handler types for better accuracy.

**Files:**
- Any files with event handlers that show type errors

**Step 1: Identify event handler type errors**

```bash
npm run check 2>&1 | grep -i "event"
```

**Expected:** List of event-related type errors

**Step 2: Common event handler fixes**

```typescript
// ❌ Before - generic Event type
const handleClick = (e: React.MouseEvent) => {
  // ...
}

// ✅ After - specify element type
const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
  // ...
}

// ❌ Before - SyntheticEvent
const handleChange = (e: React.SyntheticEvent) => {
  // ...
}

// ✅ After - specific event type
const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  // ...
}
```

**Step 3: Fix event handler types in components**

Manually review and fix each error.

**Step 4: Run type check**

```bash
npm run check
```

**Expected:** Progress toward 0 errors

**Step 5: Commit event handler fixes**

```bash
git add -A
git commit -m "fix: update event handler types for React 19"
```

---

## Task 5: Update Radix UI Dependencies

**Context:** Radix UI components need updates for React 19 compatibility.

**Files:**
- Modify: `package.json:31-57` (Radix UI packages)

**Step 1: Update all Radix UI packages to latest**

```bash
npm install @radix-ui/react-accordion@latest @radix-ui/react-alert-dialog@latest @radix-ui/react-aspect-ratio@latest @radix-ui/react-avatar@latest @radix-ui/react-checkbox@latest @radix-ui/react-collapsible@latest @radix-ui/react-context-menu@latest @radix-ui/react-dialog@latest @radix-ui/react-dropdown-menu@latest @radix-ui/react-hover-card@latest @radix-ui/react-label@latest @radix-ui/react-menubar@latest @radix-ui/react-navigation-menu@latest @radix-ui/react-popover@latest @radix-ui/react-progress@latest @radix-ui/react-radio-group@latest @radix-ui/react-scroll-area@latest @radix-ui/react-select@latest @radix-ui/react-separator@latest @radix-ui/react-slider@latest @radix-ui/react-slot@latest @radix-ui/react-switch@latest @radix-ui/react-tabs@latest @radix-ui/react-toast@latest @radix-ui/react-toggle@latest @radix-ui/react-toggle-group@latest @radix-ui/react-tooltip@latest
```

**Expected:** All Radix packages updated

**Step 2: Check for deprecation warnings**

```bash
npm run dev 2>&1 | grep -i "deprecated"
```

**Expected:** Note any deprecation warnings to address

**Step 3: Run type check**

```bash
npm run check
```

**Expected:** May introduce new errors - note them

**Step 4: Commit Radix updates**

```bash
git add package.json package-lock.json
git commit -m "chore: update Radix UI to React 19 compatible versions"
```

---

## Task 6: Update Other React-Dependent Packages

**Files:**
- Modify: `package.json` (various React-dependent packages)

**Step 1: Update testing libraries**

```bash
npm install @testing-library/react@latest @testing-library/user-event@latest --save-dev
```

**Expected:** Testing libraries updated to React 19 compatible versions

**Step 2: Update React-specific libraries**

```bash
npm install react-hook-form@latest react-i18next@latest framer-motion@latest @stripe/react-stripe-js@latest embla-carousel-react@latest react-day-picker@latest react-resizable-panels@latest next-themes@latest vaul@latest
```

**Expected:** All React ecosystem packages updated

**Step 3: Verify Vite plugin compatibility**

```bash
npm install @vitejs/plugin-react-swc@latest --save-dev
```

**Expected:** Vite React plugin updated

**Step 4: Run type check**

```bash
npm run check
```

**Expected:** Track error count

**Step 5: Commit dependency updates**

```bash
git add package.json package-lock.json
git commit -m "chore: update React ecosystem packages for v19"
```

---

## Task 7: Fix Build Configuration Issues

**Files:**
- Review: `vite.config.ts`
- Review: `vitest.config.frontend.ts`
- Review: `tsconfig.json`

**Step 1: Verify Vite build config**

Edit `vite.config.ts` if needed - ensure React plugin is using latest:

```typescript
import react from "@vitejs/plugin-react-swc";

export default defineConfig({
  plugins: [
    react({
      // React 19 is backward compatible, no config changes needed
    }),
    // ... other plugins
  ],
  // ... rest of config
});
```

**Step 2: Verify Vitest config**

Edit `vitest.config.frontend.ts` - ensure jsdom environment is set:

```typescript
export default defineConfig({
  plugins: [react()],
  test: {
    name: 'frontend',
    globals: true,
    environment: 'jsdom', // ✅ jsdom works with React 19
    setupFiles: ['./client/test-setup.ts'],
    // ... rest
  },
});
```

**Step 3: Check TypeScript config**

Review `tsconfig.json` - ensure JSX is preserved:

```json
{
  "compilerOptions": {
    "jsx": "preserve", // ✅ Correct for Vite
    "lib": ["esnext", "dom", "dom.iterable"],
    // ... rest
  }
}
```

**Step 4: Test build**

```bash
npm run build
```

**Expected:** Build completes successfully (warnings OK, errors NOT OK)

**Step 5: Commit config changes (if any)**

```bash
git add vite.config.ts vitest.config.frontend.ts tsconfig.json
git commit -m "chore: verify build configs for React 19"
```

---

## Task 8: Run Full Test Suite

**Files:**
- Review test failures in all test files

**Step 1: Run backend tests**

```bash
npm test
```

**Expected:** All backend tests pass (React changes shouldn't affect backend)

**Step 2: Run frontend tests**

```bash
npm run test:frontend
```

**Expected:** Check for failures related to React 19 changes

**Step 3: Common test fixes for React 19**

**Fix 1: Update render imports if needed**

```typescript
// ✅ Still correct in React 19
import { render, screen } from '@testing-library/react';
```

**Fix 2: Wrap state updates in act() if needed**

```typescript
// React 19 is stricter about act() warnings
import { render, screen, waitFor } from '@testing-library/react';
import { act } from 'react';

test('async state update', async () => {
  render(<Component />);

  await act(async () => {
    // async operations
  });

  expect(screen.getByText('Updated')).toBeInTheDocument();
});
```

**Step 4: Fix failing tests individually**

For each failing test:
1. Read error message
2. Apply appropriate React 19 fix
3. Re-run test
4. Commit fix

**Step 5: Run full test suite with coverage**

```bash
npm run test:coverage
npm run test:frontend:coverage
```

**Expected:** All tests pass, coverage maintained

**Step 6: Commit test fixes**

```bash
git add -A
git commit -m "test: fix tests for React 19 compatibility"
```

---

## Task 9: Manual Testing - Critical User Flows

**Context:** Automated tests may not catch all runtime issues. Manual testing required.

**Files:**
- N/A (manual browser testing)

**Step 1: Start development server**

```bash
npm run dev
```

**Expected:** Server starts without errors

**Step 2: Test authentication flow**

1. Navigate to `http://localhost:5000`
2. Click "Login"
3. Enter credentials and submit
4. Verify successful login
5. Logout
6. Verify successful logout

**Expected:** Auth works without console errors

**Step 3: Test dashboard rendering**

1. Login
2. Navigate to `/dashboard`
3. Check all widgets render
4. Check sidebar navigation works
5. Open browser DevTools console
6. Verify no React warnings

**Expected:** Dashboard renders perfectly, no warnings

**Step 4: Test billing flow**

1. Navigate to `/billing`
2. View subscription plans
3. Click "Upgrade" (test mode)
4. Verify Stripe checkout loads
5. Cancel and return

**Expected:** Billing integration works

**Step 5: Test admin panel (if admin role)**

1. Navigate to `/admin`
2. Verify user list loads
3. Test user edit dialog
4. Test user creation

**Expected:** Admin features work

**Step 6: Test demo features**

Navigate through all demo features:
- `/analytics`
- `/calendar`
- `/crm`
- `/expenses`
- `/files`
- `/kanban`
- `/knowledge-base`
- `/notifications`
- `/projects`
- `/team`
- `/timeline`

**Expected:** All pages render without errors

**Step 7: Test theme switching**

1. Click theme toggle (light/dark)
2. Verify smooth transition
3. Check no flash of unstyled content (FOUC)

**Expected:** Theme switch works perfectly

**Step 8: Test language switching**

1. Open language switcher
2. Switch between German/English
3. Verify translations load
4. Check no missing keys errors

**Expected:** i18n works correctly

**Step 9: Document any issues found**

Create file `docs/plans/react-19-manual-test-issues.md`:

```markdown
# React 19 Manual Testing Issues

## Issues Found
- [ ] Issue 1: Description
- [ ] Issue 2: Description

## Status
- Total issues: X
- Resolved: Y
- Remaining: Z
```

**Step 10: Fix critical issues (if any)**

For each issue found:
1. Identify root cause
2. Create fix
3. Re-test
4. Commit

---

## Task 10: Update Documentation

**Files:**
- Modify: `package.json:2` (version bump)
- Modify: `docs/project/CHANGELOG.md`
- Create: `docs/migration-guides/REACT_18_TO_19.md`
- Modify: `.claude/CLAUDE.md` (update tech stack reference)

**Step 1: Bump version in package.json**

```json
{
  "name": "rest-express",
  "version": "1.1.0",
  "type": "module",
  "license": "MIT"
}
```

**Step 2: Create migration guide**

Create `docs/migration-guides/REACT_18_TO_19.md`:

```markdown
# React 18 to React 19 Migration Guide

**Version:** 1.1.0
**Date:** 2025-01-22
**Status:** Complete

## Overview

This guide documents the migration from React 18.3.1 to React 19.0.0 in the NoCodeReviews SaaS Boilerplate.

## Changes Made

### 1. Core Dependencies Updated

- `react`: 18.3.1 → 19.0.0
- `react-dom`: 18.3.1 → 19.0.0
- `@types/react`: 18.3.11 → 19.0.0
- `@types/react-dom`: 18.3.1 → 19.0.0

### 2. Ecosystem Packages Updated

- All Radix UI packages updated to latest versions
- `@testing-library/react` updated to React 19 compatible version
- All React-dependent packages verified compatible

### 3. Breaking Changes Addressed

#### React.FC No Longer Has Implicit Children

**Before:**
```typescript
const Component: React.FC = ({ children }) => <div>{children}</div>
```

**After:**
```typescript
const Component = ({ children }: { children: React.ReactNode }) => <div>{children}</div>
```

#### ref Is Now a Regular Prop

Many cases no longer need `forwardRef`. See React 19 docs for details.

### 4. New Features Available

React 19 introduces several new features (not yet adopted in this codebase):

- **Actions API**: Simplified form handling with automatic pending states
- **use() Hook**: Directly read Promises in render
- **Document Metadata**: Set `<title>` and `<meta>` tags directly in components
- **ref as Prop**: No more `forwardRef` in many cases

Future versions may adopt these features.

## Migration Steps for Users

If you forked this boilerplate before v1.1.0:

1. **Pull latest changes**: `git pull upstream main`
2. **Update dependencies**: `npm install`
3. **Run type check**: `npm run check`
4. **Fix any type errors** in your custom code (follow patterns above)
5. **Run tests**: `npm test && npm run test:frontend`
6. **Manual testing**: Test all custom features
7. **Deploy**: Follow normal deployment process

## Known Issues

None at this time.

## Resources

- [React 19 Release Blog](https://react.dev/blog/2024/12/05/react-19)
- [React 19 Upgrade Guide](https://react.dev/blog/2024/12/05/react-19-upgrade-guide)

## Support

If you encounter issues during migration, please:
1. Check this guide first
2. Review React 19 upgrade guide
3. Open GitHub issue with details
```

**Step 3: Update CHANGELOG.md**

Edit `docs/project/CHANGELOG.md`:

```markdown
# Changelog

All notable changes to this project will be documented in this file.

## [1.1.0] - 2025-01-22

### Added
- React 19 support with full migration
- Migration guide for React 18 to React 19

### Changed
- **BREAKING**: Upgraded React from 18.3.1 to 19.0.0
- Updated all Radix UI components to React 19 compatible versions
- Updated all React ecosystem packages
- Fixed TypeScript types for React 19 compatibility

### Migration Guide
See `docs/migration-guides/REACT_18_TO_19.md` for detailed migration instructions.

## [1.0.0] - [Previous Date]

[Previous changelog content...]
```

**Step 4: Update CLAUDE.md tech stack section**

Edit `.claude/CLAUDE.md:11`:

```markdown
**Frontend:**
- React 19 + TypeScript (strict mode)
- Vite 5 (build tool with HMR)
- Wouter (lightweight routing, 1.5kb)
```

**Step 5: Commit documentation updates**

```bash
git add package.json docs/project/CHANGELOG.md docs/migration-guides/REACT_18_TO_19.md .claude/CLAUDE.md
git commit -m "docs: add React 19 migration documentation"
```

---

## Task 11: Final Verification & Merge

**Files:**
- N/A (verification only)

**Step 1: Clean install test**

```bash
rm -rf node_modules package-lock.json
npm install
```

**Expected:** Clean install succeeds

**Step 2: Full type check**

```bash
npm run check
```

**Expected:** 0 errors

**Step 3: Full test suite**

```bash
npm test
npm run test:frontend
```

**Expected:** All tests pass

**Step 4: Production build test**

```bash
npm run build
```

**Expected:** Build succeeds, no errors

**Step 5: Production runtime test**

```bash
npm start
```

Then navigate to `http://localhost:5000` and verify:
- App loads
- No console errors
- Can login
- Can navigate

**Expected:** Production build works perfectly

**Step 6: Create pull request**

```bash
git push origin feature/react-19-migration
```

Then create PR with this description:

```markdown
# React 19 Migration

## Summary
Migrates the SaaS boilerplate from React 18.3.1 to React 19.0.0.

## Changes
- ✅ Updated React core to 19.0.0
- ✅ Updated all Radix UI components
- ✅ Updated React ecosystem packages
- ✅ Fixed all TypeScript type errors
- ✅ Updated tests for React 19 compatibility
- ✅ Manual testing completed (all features work)
- ✅ Documentation updated

## Testing
- [x] All backend tests pass
- [x] All frontend tests pass
- [x] Production build succeeds
- [x] Manual testing of all critical flows
- [x] No console errors or warnings

## Migration Guide
See `docs/migration-guides/REACT_18_TO_19.md`

## Breaking Changes
Users on forked versions need to update their code for React 19 compatibility. See migration guide.
```

**Step 7: Merge to main (after approval)**

```bash
git checkout main
git merge feature/react-19-migration
git push origin main
```

**Step 8: Tag release**

```bash
git tag -a v1.1.0 -m "Release v1.1.0: React 19 Migration"
git push origin v1.1.0
```

---

## Task 12: (Optional) Adopt React 19 New Features

**Context:** This is OPTIONAL post-migration work to leverage React 19's new APIs.

**Files:**
- Various components where new features would be beneficial

**Step 1: Identify components that could benefit from Actions API**

Example candidates:
- `client/src/marketing/pages/Login.tsx` - login form
- `client/src/app/features/settings/Settings.tsx` - settings forms
- `client/src/app/features/billing/Billing.tsx` - checkout forms

**Step 2: Example Actions API migration**

**Before (React 18 pattern):**
```typescript
function LoginForm() {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsPending(true);
    setError(null);

    try {
      const formData = new FormData(e.currentTarget);
      await login(formData);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* fields */}
      <Button disabled={isPending}>
        {isPending ? 'Logging in...' : 'Login'}
      </Button>
      {error && <p>{error}</p>}
    </form>
  );
}
```

**After (React 19 Actions API):**
```typescript
import { useActionState } from 'react';

function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    async (previousState: any, formData: FormData) => {
      try {
        await login(formData);
        return { error: null };
      } catch (err) {
        return { error: err.message };
      }
    },
    { error: null }
  );

  return (
    <form action={formAction}>
      {/* fields */}
      <Button disabled={isPending}>
        {isPending ? 'Logging in...' : 'Login'}
      </Button>
      {state.error && <p>{state.error}</p>}
    </form>
  );
}
```

**Benefits:**
- Less boilerplate
- Automatic pending state management
- Built-in error handling pattern
- Better progressive enhancement

**Step 3: Example use() Hook migration**

**Before (React 18 pattern):**
```typescript
function UserProfile({ userId }: { userId: string }) {
  const { data: user, isLoading } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => fetchUser(userId),
  });

  if (isLoading) return <LoadingSpinner />;

  return <div>{user.name}</div>;
}
```

**After (React 19 use() hook with Suspense):**
```typescript
import { use, Suspense } from 'react';

function UserProfile({ userPromise }: { userPromise: Promise<User> }) {
  const user = use(userPromise);
  return <div>{user.name}</div>;
}

// Parent component
function Page({ userId }: { userId: string }) {
  const userPromise = fetchUser(userId); // No hook needed!

  return (
    <Suspense fallback={<LoadingSpinner />}>
      <UserProfile userPromise={userPromise} />
    </Suspense>
  );
}
```

**Step 4: Example Document Metadata**

**Before (React 18 with react-helmet-async):**
```typescript
import { Helmet } from 'react-helmet-async';

function PricingPage() {
  return (
    <>
      <Helmet>
        <title>Pricing - NoCodeReviews</title>
        <meta name="description" content="Affordable pricing plans" />
      </Helmet>
      <div>Content</div>
    </>
  );
}
```

**After (React 19 built-in):**
```typescript
function PricingPage() {
  return (
    <>
      <title>Pricing - NoCodeReviews</title>
      <meta name="description" content="Affordable pricing plans" />
      <div>Content</div>
    </>
  );
}
```

**Benefits:**
- No additional library needed
- Simpler API
- Better SSR support (if added in future)

**Step 5: Decide on adoption timeline**

Options:
1. **Adopt immediately** (adds complexity to this migration)
2. **Adopt in v1.2.0** (recommended - separate migration)
3. **Adopt gradually** as features are touched

**Step 6: If adopting, create separate tasks**

Each new feature adoption should be:
1. Isolated change
2. Tested thoroughly
3. Documented in migration guide
4. Committed separately

**Step 7: Update migration guide with feature adoption notes**

Add section to `docs/migration-guides/REACT_18_TO_19.md`:

```markdown
## Optional: Adopting React 19 Features

This boilerplate has not yet adopted React 19's new features (Actions, use(), etc.) to maintain backward compatibility and simplicity.

If you want to adopt these features in your fork:

### Actions API
- Best for: Form handling with async operations
- See example: [link to example]

### use() Hook
- Best for: Reading promises/context without hooks
- Requires: Suspense boundaries
- See example: [link to example]

### Document Metadata
- Best for: Setting page titles/meta tags
- Can replace: react-helmet-async
- See example: [link to example]
```

---

## Rollback Plan

**If migration fails and needs rollback:**

**Step 1: Checkout backup tag**

```bash
git checkout pre-react-19
```

**Step 2: Create rollback branch**

```bash
git checkout -b rollback-from-react-19
```

**Step 3: Restore package.json**

```bash
git checkout pre-react-19 -- package.json package-lock.json
```

**Step 4: Reinstall old dependencies**

```bash
rm -rf node_modules
npm install
```

**Step 5: Verify working state**

```bash
npm run check
npm test
npm run test:frontend
npm run build
```

**Step 6: Document rollback reason**

Create `docs/plans/react-19-rollback-YYYY-MM-DD.md` with:
- Why rollback was necessary
- What issues were encountered
- When to retry migration

---

## Success Criteria

Migration is successful when ALL of these are true:

- [x] `npm run check` returns 0 errors
- [x] `npm test` passes (100% backend tests)
- [x] `npm run test:frontend` passes (100% frontend tests)
- [x] `npm run build` succeeds with no errors
- [x] Production runtime works (`npm start` + manual testing)
- [x] All critical user flows tested manually
- [x] No console errors or warnings in browser
- [x] Documentation updated (CHANGELOG, migration guide, CLAUDE.md)
- [x] Git history clean (atomic commits, good messages)
- [x] Pull request reviewed and approved

**ONLY merge when all criteria met.**

---

## Timeline Estimate

**Total:** 4-6 hours for experienced developer with zero codebase context

- Task 1: 5 min
- Task 2: 10 min
- Task 3: 60 min (depends on error count)
- Task 4: 30 min
- Task 5: 10 min
- Task 6: 10 min
- Task 7: 15 min
- Task 8: 60 min (depends on test failures)
- Task 9: 90 min (comprehensive manual testing)
- Task 10: 30 min
- Task 11: 30 min
- Task 12: N/A (optional, separate effort)

**Note:** These are estimates. Take breaks. Don't rush. Quality over speed.

---

## Post-Migration

After successful merge:

1. **Monitor production** for any runtime issues
2. **Update user documentation** if you have external users
3. **Create GitHub release** with migration notes
4. **Consider blog post** about the migration experience
5. **Plan feature adoption** (Task 12) for future version

---

## Resources

- [React 19 Release Blog](https://react.dev/blog/2024/12/05/react-19)
- [React 19 Upgrade Guide](https://react.dev/blog/2024/12/05/react-19-upgrade-guide)
- [React 19 Breaking Changes](https://react.dev/blog/2024/12/05/react-19-breaking-changes)
- [Vite + React 19](https://vitejs.dev/guide/)
- [TypeScript + React 19](https://www.typescriptlang.org/docs/handbook/react.html)

---

**Plan completed:** 2025-01-22
**Ready for execution:** After publication readiness complete
