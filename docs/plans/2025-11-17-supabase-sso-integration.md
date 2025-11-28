# Supabase SSO Integration - Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add Supabase OAuth provider support for Google and Apple Sign-In, following existing auth architecture patterns.

**Architecture:**
- Implement new `SupabaseAuthProvider` class following `IAuthProvider` interface (Strategy Pattern)
- Use Supabase only for OAuth flow, convert to local PostgreSQL session (consistency with existing providers)
- Add database fields to track auth provider and external user IDs
- Frontend OAuth buttons redirect to backend endpoints which initiate OAuth flow

**Tech Stack:** @supabase/supabase-js, Express.js, PostgreSQL, React

---

## Task 1: Add Database Schema Fields

**Files:**
- Modify: `shared/schema.ts`

**Step 1: Add authProvider and externalId columns**

Add after `emailVerified` field (around line 30):

```typescript
authProvider: text("auth_provider").default("email"), // 'email' | 'google' | 'apple' | 'replit' | 'github'
externalId: text("external_id"), // External provider user ID (Supabase auth.users.id)
```

**Step 2: Run type check**

```bash
npm run check
```

Expected: PASS (no errors related to schema)

**Step 3: Push schema to database**

```bash
npm run db:push
```

Expected: Schema changes applied to database

**Step 4: Commit**

```bash
git add shared/schema.ts
git commit -m "feat(auth): add authProvider and externalId fields to users schema"
```

---

## Task 2: Add Storage Methods for OAuth Users

**Files:**
- Modify: `server/shared/storage.ts`

**Step 1: Add interface methods**

Add to `IStorage` interface:

```typescript
getUserByExternalId(externalId: string, provider: string): Promise<User | null>;
upsertOAuthUser(data: {
  externalId: string;
  authProvider: string;
  email: string;
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string;
}): Promise<User>;
```

**Step 2: Implement getUserByExternalId**

Add to `DatabaseStorage` class:

```typescript
async getUserByExternalId(externalId: string, provider: string): Promise<User | null> {
  const [user] = await db
    .select()
    .from(users)
    .where(
      and(
        eq(users.externalId, externalId),
        eq(users.authProvider, provider)
      )
    )
    .limit(1);
  return user || null;
}
```

**Step 3: Implement upsertOAuthUser**

Add to `DatabaseStorage` class:

```typescript
async upsertOAuthUser(data: {
  externalId: string;
  authProvider: string;
  email: string;
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string;
}): Promise<User> {
  // Try to find existing user by externalId
  let user = await this.getUserByExternalId(data.externalId, data.authProvider);

  if (user) {
    // Update existing user
    const [updated] = await db
      .update(users)
      .set({
        email: data.email,
        firstName: data.firstName || user.firstName,
        lastName: data.lastName || user.lastName,
        profileImageUrl: data.profileImageUrl || user.profileImageUrl,
        emailVerified: true, // OAuth emails are pre-verified
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id))
      .returning();
    return updated;
  }

  // Check if user exists with same email (link accounts)
  const [existingByEmail] = await db
    .select()
    .from(users)
    .where(eq(users.email, data.email))
    .limit(1);

  if (existingByEmail) {
    // Link OAuth to existing account
    const [updated] = await db
      .update(users)
      .set({
        externalId: data.externalId,
        authProvider: data.authProvider,
        firstName: data.firstName || existingByEmail.firstName,
        lastName: data.lastName || existingByEmail.lastName,
        profileImageUrl: data.profileImageUrl || existingByEmail.profileImageUrl,
        emailVerified: true,
        updatedAt: new Date(),
      })
      .where(eq(users.id, existingByEmail.id))
      .returning();
    return updated;
  }

  // Create new user
  const [newUser] = await db
    .insert(users)
    .values({
      email: data.email,
      externalId: data.externalId,
      authProvider: data.authProvider,
      firstName: data.firstName || null,
      lastName: data.lastName || null,
      profileImageUrl: data.profileImageUrl || null,
      emailVerified: true,
      locale: 'en',
      role: 'user',
    })
    .returning();

  // Create free subscription
  await this.createSubscription({
    userId: newUser.id,
    tier: 'free',
    status: 'active',
  });

  return newUser;
}
```

**Step 4: Add missing import**

Add at top of file with other imports:

```typescript
import { and } from 'drizzle-orm';
```

**Step 5: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 6: Commit**

```bash
git add server/shared/storage.ts
git commit -m "feat(auth): add storage methods for OAuth user management"
```

---

## Task 3: Install Supabase Dependencies

**Files:**
- Modify: `package.json`

**Step 1: Install Supabase packages**

```bash
npm install @supabase/supabase-js@2
```

**Step 2: Verify installation**

```bash
npm ls @supabase/supabase-js
```

Expected: Shows @supabase/supabase-js@2.x.x

**Step 3: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 4: Commit**

```bash
git add package.json package-lock.json
git commit -m "feat(deps): add Supabase client library"
```

---

## Task 4: Create Supabase Auth Provider

**Files:**
- Create: `server/features/auth/providers/supabase.ts`

**Step 1: Create the provider file**

```typescript
import type { Express, RequestHandler, Request, Response, NextFunction } from 'express';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { IAuthProvider } from './base';
import type { ProviderMetadata } from '../auth.types';
import { storage } from '../../../shared/storage';
import { UnauthorizedError, ValidationError } from '../../../shared/lib/errors';

/**
 * Supabase OAuth Provider
 * Supports Google and Apple Sign-In via Supabase Auth
 *
 * Flow:
 * 1. User clicks OAuth button → GET /api/auth/oauth/:provider
 * 2. Server generates Supabase OAuth URL → Redirect to provider
 * 3. Provider authenticates → Redirect back to /api/auth/callback
 * 4. Server exchanges code for session → Upsert user in local DB
 * 5. Set req.session.userId → Redirect to app
 */
export class SupabaseAuthProvider implements IAuthProvider {
  readonly metadata: ProviderMetadata = {
    name: 'Supabase OAuth',
    type: 'oauth',
    requiresPassword: false,
  };

  private supabase: SupabaseClient;
  private callbackUrl: string;

  constructor() {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_ANON_KEY;

    if (!url || !key) {
      throw new Error(
        'Missing Supabase configuration. Set SUPABASE_URL and SUPABASE_ANON_KEY environment variables.'
      );
    }

    this.supabase = createClient(url, key);

    // Determine callback URL based on environment
    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    this.callbackUrl = `${baseUrl}/api/auth/callback`;
  }

  async setup(app: Express): Promise<void> {
    // OAuth initiation endpoints
    app.get('/api/auth/oauth/:provider', this.initiateOAuth);

    // OAuth callback handler
    app.get('/api/auth/callback', this.handleCallback);

    // Get current user
    app.get('/api/auth/user', this.requireAuth(), this.getCurrentUser);

    // Logout
    app.post('/api/logout', this.handleLogout);

    console.log('[SupabaseAuth] Routes registered: /api/auth/oauth/:provider, /api/auth/callback');
  }

  requireAuth(): RequestHandler {
    return (req: Request, res: Response, next: NextFunction) => {
      const userId = this.getUserId(req);
      if (!userId) {
        throw new UnauthorizedError('Authentication required');
      }
      next();
    };
  }

  getUserId(req: any): string | undefined {
    return req.session?.userId;
  }

  /**
   * Initiate OAuth flow with specified provider
   * GET /api/auth/oauth/:provider (google, apple, github)
   */
  private initiateOAuth = async (req: Request, res: Response) => {
    const { provider } = req.params;

    // Validate provider
    const supportedProviders = ['google', 'apple', 'github'];
    if (!supportedProviders.includes(provider)) {
      throw new ValidationError(
        `Unsupported OAuth provider: ${provider}. Supported: ${supportedProviders.join(', ')}`
      );
    }

    // Get redirect URL from query params or default to app root
    const redirectTo = (req.query.redirectTo as string) || '/';

    // Store redirect URL in session for after callback
    req.session.oauthRedirect = redirectTo;

    try {
      const { data, error } = await this.supabase.auth.signInWithOAuth({
        provider: provider as 'google' | 'apple' | 'github',
        options: {
          redirectTo: this.callbackUrl,
          scopes: provider === 'google' ? 'email profile' : undefined,
        },
      });

      if (error) {
        throw new Error(`OAuth initiation failed: ${error.message}`);
      }

      if (!data.url) {
        throw new Error('No OAuth URL returned from Supabase');
      }

      // Redirect to OAuth provider
      res.redirect(data.url);
    } catch (error: any) {
      console.error('[SupabaseAuth] OAuth initiation error:', error);
      res.redirect(`/login?error=${encodeURIComponent(error.message || 'OAuth failed')}`);
    }
  };

  /**
   * Handle OAuth callback from provider
   * GET /api/auth/callback?code=...
   */
  private handleCallback = async (req: Request, res: Response) => {
    const { code, error: oauthError, error_description } = req.query;

    // Check for OAuth errors
    if (oauthError) {
      console.error('[SupabaseAuth] OAuth error:', oauthError, error_description);
      return res.redirect(
        `/login?error=${encodeURIComponent((error_description as string) || (oauthError as string))}`
      );
    }

    if (!code || typeof code !== 'string') {
      return res.redirect('/login?error=Missing%20authorization%20code');
    }

    try {
      // Exchange code for session
      const { data: sessionData, error: sessionError } =
        await this.supabase.auth.exchangeCodeForSession(code);

      if (sessionError) {
        throw new Error(`Session exchange failed: ${sessionError.message}`);
      }

      if (!sessionData.user) {
        throw new Error('No user data returned from Supabase');
      }

      const supabaseUser = sessionData.user;

      // Extract user info from Supabase user
      const userData = {
        externalId: supabaseUser.id,
        authProvider: supabaseUser.app_metadata?.provider || 'oauth',
        email: supabaseUser.email!,
        firstName: supabaseUser.user_metadata?.full_name?.split(' ')[0] || supabaseUser.user_metadata?.name?.split(' ')[0] || null,
        lastName: supabaseUser.user_metadata?.full_name?.split(' ').slice(1).join(' ') || supabaseUser.user_metadata?.name?.split(' ').slice(1).join(' ') || null,
        profileImageUrl: supabaseUser.user_metadata?.avatar_url || supabaseUser.user_metadata?.picture || null,
      };

      // Upsert user in local database
      const user = await storage.upsertOAuthUser(userData);

      // Set session (unified format)
      req.session.userId = user.id;
      req.session.provider = 'supabase';

      // Get redirect URL from session or default to dashboard
      const redirectTo = req.session.oauthRedirect || '/';
      delete req.session.oauthRedirect;

      // Save session before redirect
      req.session.save((err) => {
        if (err) {
          console.error('[SupabaseAuth] Session save error:', err);
          return res.redirect('/login?error=Session%20error');
        }
        res.redirect(redirectTo);
      });
    } catch (error: any) {
      console.error('[SupabaseAuth] Callback error:', error);
      res.redirect(`/login?error=${encodeURIComponent(error.message || 'Authentication failed')}`);
    }
  };

  /**
   * Get current authenticated user
   * GET /api/auth/user
   */
  private getCurrentUser = async (req: Request, res: Response) => {
    const userId = this.getUserId(req);
    if (!userId) {
      throw new UnauthorizedError();
    }

    const userWithSubscription = await storage.getUserWithSubscription(userId);
    if (!userWithSubscription) {
      // Session exists but user doesn't - clear session
      req.session.destroy(() => {});
      throw new UnauthorizedError('User not found');
    }

    // Remove password from response
    const { password, ...sanitizedUser } = userWithSubscription;
    res.json(sanitizedUser);
  };

  /**
   * Logout user
   * POST /api/logout
   */
  private handleLogout = (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        console.error('[SupabaseAuth] Logout error:', err);
      }
      res.clearCookie('connect.sid');
      res.json({ message: 'Logged out successfully' });
    });
  };
}
```

**Step 2: Run type check**

```bash
npm run check
```

Expected: PASS (may show errors in other files, but not in supabase.ts)

**Step 3: Commit**

```bash
git add server/features/auth/providers/supabase.ts
git commit -m "feat(auth): add Supabase OAuth provider implementation"
```

---

## Task 5: Register Supabase Provider in Manager

**Files:**
- Modify: `server/shared/lib/auth/provider-manager.ts`

**Step 1: Add import for Supabase provider**

Uncomment line 5:

```typescript
import { SupabaseAuthProvider } from '../../../features/auth/providers/supabase';
```

**Step 2: Enable Supabase case in switch**

Uncomment lines 43-45:

```typescript
case 'supabase':
  this.activeProvider = new SupabaseAuthProvider();
  break;
```

**Step 3: Update error message**

Change line 49 to include supabase in supported providers:

```typescript
throw new Error(
  `Unknown auth provider: ${type}. Supported providers: replit, email, supabase`
);
```

**Step 4: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 5: Commit**

```bash
git add server/shared/lib/auth/provider-manager.ts
git commit -m "feat(auth): register Supabase provider in auth manager"
```

---

## Task 6: Add OAuth Buttons to Login Page

**Files:**
- Modify: `client/src/marketing/pages/Login.tsx`

**Step 1: Add OAuth button section**

Add after the closing `</form>` tag (around line 158) but before the closing `</Card>`:

```tsx
<CardFooter className="flex flex-col gap-4">
  <div className="relative w-full">
    <div className="absolute inset-0 flex items-center">
      <span className="w-full border-t" />
    </div>
    <div className="relative flex justify-center text-xs uppercase">
      <span className="bg-background px-2 text-muted-foreground">
        Or continue with
      </span>
    </div>
  </div>

  <div className="grid grid-cols-1 gap-2 w-full">
    <Button
      variant="outline"
      type="button"
      onClick={() => (window.location.href = '/api/auth/oauth/google')}
      className="w-full"
    >
      <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
        <path
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          fill="#4285F4"
        />
        <path
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          fill="#34A853"
        />
        <path
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          fill="#FBBC05"
        />
        <path
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          fill="#EA4335"
        />
      </svg>
      Continue with Google
    </Button>

    <Button
      variant="outline"
      type="button"
      onClick={() => (window.location.href = '/api/auth/oauth/apple')}
      className="w-full"
    >
      <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M17.05 20.28c-.98.95-2.05.88-3.08.41-1.09-.47-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.41C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
      </svg>
      Continue with Apple
    </Button>

    <Button
      variant="outline"
      type="button"
      onClick={() => (window.location.href = '/api/auth/oauth/github')}
      className="w-full"
    >
      <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
      </svg>
      Continue with GitHub
    </Button>
  </div>

  <p className="text-center text-sm text-muted-foreground">
    Don't have an account?{' '}
    <a
      href="/register"
      className="text-primary hover:underline"
      onClick={(e) => {
        e.preventDefault();
        setLocation('/register');
      }}
    >
      Sign up
    </a>
  </p>
</CardFooter>
```

**Step 2: Remove duplicate footer if exists**

Check if there's already a CardFooter with "Don't have an account?" - if so, remove it as we included it in the new section.

**Step 3: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 4: Commit**

```bash
git add client/src/marketing/pages/Login.tsx
git commit -m "feat(auth): add Google, Apple, GitHub OAuth buttons to Login page"
```

---

## Task 7: Add OAuth Buttons to Register Page

**Files:**
- Modify: `client/src/marketing/pages/Register.tsx`

**Step 1: Add OAuth button section**

Add the same OAuth buttons section as in Login.tsx, after the form closing tag but before the Card closing tag. Modify the footer text to say "Already have an account? Sign in" instead.

```tsx
<CardFooter className="flex flex-col gap-4">
  <div className="relative w-full">
    <div className="absolute inset-0 flex items-center">
      <span className="w-full border-t" />
    </div>
    <div className="relative flex justify-center text-xs uppercase">
      <span className="bg-background px-2 text-muted-foreground">
        Or continue with
      </span>
    </div>
  </div>

  <div className="grid grid-cols-1 gap-2 w-full">
    <Button
      variant="outline"
      type="button"
      onClick={() => (window.location.href = '/api/auth/oauth/google')}
      className="w-full"
    >
      <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
        <path
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          fill="#4285F4"
        />
        <path
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          fill="#34A853"
        />
        <path
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          fill="#FBBC05"
        />
        <path
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          fill="#EA4335"
        />
      </svg>
      Continue with Google
    </Button>

    <Button
      variant="outline"
      type="button"
      onClick={() => (window.location.href = '/api/auth/oauth/apple')}
      className="w-full"
    >
      <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M17.05 20.28c-.98.95-2.05.88-3.08.41-1.09-.47-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.41C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
      </svg>
      Continue with Apple
    </Button>

    <Button
      variant="outline"
      type="button"
      onClick={() => (window.location.href = '/api/auth/oauth/github')}
      className="w-full"
    >
      <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
      </svg>
      Continue with GitHub
    </Button>
  </div>

  <p className="text-center text-sm text-muted-foreground">
    Already have an account?{' '}
    <a
      href="/login"
      className="text-primary hover:underline"
      onClick={(e) => {
        e.preventDefault();
        setLocation('/login');
      }}
    >
      Sign in
    </a>
  </p>
</CardFooter>
```

**Step 2: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 3: Commit**

```bash
git add client/src/marketing/pages/Register.tsx
git commit -m "feat(auth): add Google, Apple, GitHub OAuth buttons to Register page"
```

---

## Task 8: Create Setup Documentation

**Files:**
- Create: `docs/SUPABASE_SETUP.md`

**Step 1: Create setup guide**

```markdown
# Supabase OAuth Setup Guide

This guide explains how to configure Supabase OAuth for Google and Apple Sign-In.

## Prerequisites

- Supabase project (create at https://supabase.com)
- Google Cloud Console account (for Google OAuth)
- Apple Developer account (for Apple Sign-In, $99/year)

## 1. Environment Variables

Add to your Replit Secrets:

```bash
# Supabase Core
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Auth Provider Selection
AUTH_PROVIDER=supabase

# Base URL for OAuth callbacks
BASE_URL=https://your-app-url.com
```

## 2. Supabase Dashboard Configuration

1. Go to your Supabase project dashboard
2. Navigate to **Authentication** → **Providers**
3. Enable desired providers (Google, Apple, GitHub)

### Site URL Configuration

1. Go to **Authentication** → **URL Configuration**
2. Set **Site URL** to your app URL (e.g., `https://your-app.com`)
3. Add **Redirect URLs**:
   - `https://your-app.com/api/auth/callback`
   - `http://localhost:5000/api/auth/callback` (for development)

## 3. Google OAuth Setup

### Google Cloud Console

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Go to **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **OAuth client ID**
5. Select **Web application**
6. Add **Authorized redirect URIs**:
   - `https://your-project-id.supabase.co/auth/v1/callback`
7. Copy **Client ID** and **Client Secret**

### Supabase Configuration

1. In Supabase dashboard, go to **Authentication** → **Providers**
2. Enable **Google**
3. Paste **Client ID** and **Client Secret** from Google Cloud Console
4. Save

## 4. Apple Sign-In Setup

### Apple Developer Portal

1. Go to [Apple Developer Portal](https://developer.apple.com/)
2. Enroll in Apple Developer Program ($99/year)
3. Go to **Certificates, Identifiers & Profiles**
4. Create a **Services ID**:
   - Description: Your app name
   - Identifier: `com.yourapp.auth`
5. Configure Sign in with Apple:
   - Domains: `your-project-id.supabase.co`
   - Return URLs: `https://your-project-id.supabase.co/auth/v1/callback`

### Generate Client Secret

Apple requires a JWT-based client secret. See [Supabase Apple Auth Guide](https://supabase.com/docs/guides/auth/social-login/auth-apple) for detailed instructions.

### Supabase Configuration

1. In Supabase dashboard, enable **Apple**
2. Enter Services ID and Client Secret
3. Save

## 5. GitHub OAuth Setup (Bonus)

### GitHub Developer Settings

1. Go to GitHub → Settings → Developer settings → OAuth Apps
2. Create new OAuth App:
   - Application name: Your app name
   - Homepage URL: `https://your-app.com`
   - Authorization callback URL: `https://your-project-id.supabase.co/auth/v1/callback`
3. Copy Client ID and generate Client Secret

### Supabase Configuration

1. Enable **GitHub** provider
2. Enter Client ID and Client Secret
3. Save

## 6. Testing

### Start Development Server

```bash
AUTH_PROVIDER=supabase npm run dev
```

### Test OAuth Flow

1. Visit `http://localhost:5000/login`
2. Click "Continue with Google" (or other provider)
3. Authenticate with provider
4. Should redirect back to app with session established

### Verify User Creation

Check database for new user with:
- `auth_provider` = 'google' (or 'apple', 'github')
- `external_id` = Supabase user ID
- `email_verified` = true

## 7. Troubleshooting

### Common Issues

**"Missing Supabase configuration"**
- Ensure `SUPABASE_URL` and `SUPABASE_ANON_KEY` are set
- Restart server after adding environment variables

**"Redirect URI mismatch"**
- Verify callback URL matches exactly in both app and OAuth provider
- Check for trailing slashes

**"OAuth state mismatch"**
- Clear browser cookies
- Ensure `BASE_URL` environment variable is correct

**"User not created in database"**
- Check storage method logs
- Verify database migration ran (`npm run db:push`)

## 8. Security Considerations

- Keep `SUPABASE_ANON_KEY` confidential
- Use HTTPS in production
- Validate all OAuth state parameters
- Monitor for suspicious authentication patterns
- Implement rate limiting on OAuth endpoints

## 9. Account Linking

The current implementation links OAuth accounts by email:
- If user with same email exists, OAuth is linked to existing account
- This allows users to sign in with email/password AND OAuth
- External ID and auth provider are updated on the existing account

## 10. Next Steps

After successful OAuth setup:
1. Test all providers (Google, Apple, GitHub)
2. Verify user profiles sync correctly
3. Test account linking scenarios
4. Monitor authentication logs
5. Set up error alerting
```

**Step 2: Commit**

```bash
git add docs/SUPABASE_SETUP.md
git commit -m "docs(auth): add Supabase OAuth setup guide"
```

---

## Task 9: Write Tests for Supabase Provider

**Files:**
- Create: `server/features/auth/__tests__/supabase.test.ts`

**Step 1: Create test directory if not exists**

```bash
mkdir -p server/features/auth/__tests__
```

**Step 2: Create test file**

```typescript
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { Request, Response } from 'express';

// Mock storage before importing provider
vi.mock('../../../shared/storage', () => ({
  storage: {
    upsertOAuthUser: vi.fn(),
    getUserWithSubscription: vi.fn(),
  },
}));

// Mock Supabase client
vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    auth: {
      signInWithOAuth: vi.fn(),
      exchangeCodeForSession: vi.fn(),
    },
  })),
}));

describe('SupabaseAuthProvider', () => {
  let SupabaseAuthProvider: any;
  let provider: any;
  let mockSupabase: any;

  beforeEach(async () => {
    // Set environment variables
    process.env.SUPABASE_URL = 'https://test.supabase.co';
    process.env.SUPABASE_ANON_KEY = 'test-key';
    process.env.BASE_URL = 'http://localhost:5000';

    // Clear module cache to reload with mocks
    vi.resetModules();

    // Import after mocks are set up
    const supabaseModule = await import('@supabase/supabase-js');
    mockSupabase = (supabaseModule.createClient as any)();

    const providerModule = await import('../providers/supabase');
    SupabaseAuthProvider = providerModule.SupabaseAuthProvider;
    provider = new SupabaseAuthProvider();
  });

  afterEach(() => {
    vi.clearAllMocks();
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_ANON_KEY;
    delete process.env.BASE_URL;
  });

  describe('metadata', () => {
    it('should have correct provider metadata', () => {
      expect(provider.metadata).toEqual({
        name: 'Supabase OAuth',
        type: 'oauth',
        requiresPassword: false,
      });
    });
  });

  describe('getUserId', () => {
    it('should return userId from session', () => {
      const mockReq = {
        session: { userId: 'user-123' },
      };
      expect(provider.getUserId(mockReq)).toBe('user-123');
    });

    it('should return undefined if no session', () => {
      const mockReq = {};
      expect(provider.getUserId(mockReq)).toBeUndefined();
    });

    it('should return undefined if no userId in session', () => {
      const mockReq = { session: {} };
      expect(provider.getUserId(mockReq)).toBeUndefined();
    });
  });

  describe('requireAuth', () => {
    it('should call next if authenticated', () => {
      const mockReq = { session: { userId: 'user-123' } } as unknown as Request;
      const mockRes = {} as Response;
      const mockNext = vi.fn();

      const middleware = provider.requireAuth();
      middleware(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it('should throw UnauthorizedError if not authenticated', () => {
      const mockReq = { session: {} } as unknown as Request;
      const mockRes = {} as Response;
      const mockNext = vi.fn();

      const middleware = provider.requireAuth();

      expect(() => middleware(mockReq, mockRes, mockNext)).toThrow(
        'Authentication required'
      );
    });
  });

  describe('constructor', () => {
    it('should throw error if SUPABASE_URL is missing', async () => {
      delete process.env.SUPABASE_URL;
      vi.resetModules();

      const module = await import('../providers/supabase');
      expect(() => new module.SupabaseAuthProvider()).toThrow(
        'Missing Supabase configuration'
      );
    });

    it('should throw error if SUPABASE_ANON_KEY is missing', async () => {
      delete process.env.SUPABASE_ANON_KEY;
      vi.resetModules();

      const module = await import('../providers/supabase');
      expect(() => new module.SupabaseAuthProvider()).toThrow(
        'Missing Supabase configuration'
      );
    });
  });
});
```

**Step 3: Run tests**

```bash
npx vitest run server/features/auth/__tests__/supabase.test.ts
```

Expected: All tests PASS

**Step 4: Commit**

```bash
git add server/features/auth/__tests__/
git commit -m "test(auth): add unit tests for Supabase provider"
```

---

## Task 10: Write Tests for OAuth Storage Methods

**Files:**
- Create: `server/shared/__tests__/storage-oauth.test.ts`

**Step 1: Create test file**

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { storage } from '../storage';

// Mock the database
vi.mock('../../db', () => ({
  db: {
    select: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
  },
}));

// This is a basic structure test - full integration tests would use test database
describe('OAuth Storage Methods', () => {
  describe('getUserByExternalId', () => {
    it('should have getUserByExternalId method', () => {
      expect(storage.getUserByExternalId).toBeDefined();
      expect(typeof storage.getUserByExternalId).toBe('function');
    });
  });

  describe('upsertOAuthUser', () => {
    it('should have upsertOAuthUser method', () => {
      expect(storage.upsertOAuthUser).toBeDefined();
      expect(typeof storage.upsertOAuthUser).toBe('function');
    });
  });
});
```

**Step 2: Run tests**

```bash
npx vitest run server/shared/__tests__/storage-oauth.test.ts
```

Expected: PASS (basic structure verification)

**Step 3: Commit**

```bash
git add server/shared/__tests__/
git commit -m "test(storage): add basic tests for OAuth storage methods"
```

---

## Task 11: Final Verification

**Files:**
- None (verification only)

**Step 1: Run type check**

```bash
npm run check
```

Expected: PASS (no errors in new Supabase files)

**Step 2: Run all tests**

```bash
npx vitest run server/features/auth server/shared/__tests__
```

Expected: All new tests PASS

**Step 3: Verify schema migration**

```bash
npm run db:push
```

Expected: Schema changes applied

**Step 4: Test OAuth routes exist (without Supabase credentials)**

Start server with email provider (default):

```bash
npm run dev
```

Visit `http://localhost:5000/login` - OAuth buttons should be visible.

**Step 5: Final commit**

```bash
git log --oneline HEAD~10..HEAD
git add -A
git status
```

If any uncommitted changes, commit them.

---

## Summary

This plan implements:

1. **Database Schema** - Added `authProvider` and `externalId` columns for OAuth support
2. **Storage Methods** - Added `getUserByExternalId` and `upsertOAuthUser` for OAuth user management
3. **Supabase Client** - Installed `@supabase/supabase-js` package
4. **Supabase Provider** - Full implementation following `IAuthProvider` interface
5. **Provider Registration** - Enabled Supabase in auth provider manager
6. **Frontend OAuth Buttons** - Google, Apple, GitHub buttons on Login/Register pages
7. **Setup Documentation** - Comprehensive guide for Supabase configuration
8. **Tests** - Unit tests for provider and storage methods

**What's ready to use:**
- Complete OAuth infrastructure
- Frontend UI with OAuth buttons
- Backend OAuth flow handling
- User account linking by email
- Session management (consistent with other providers)

**What needs external setup:**
- Supabase project creation
- Google Cloud OAuth credentials
- Apple Developer credentials (optional, paid)
- GitHub OAuth app (optional)

**Estimated time:** 45-60 minutes for implementation + external service setup time.
