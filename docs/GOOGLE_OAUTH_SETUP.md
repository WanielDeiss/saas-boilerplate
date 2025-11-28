# Google OAuth Setup Guide

This guide walks you through setting up Google OAuth authentication for your SaaS application.

## Overview

Google OAuth provides a secure, user-friendly authentication method without requiring users to create passwords. Users can sign in with their existing Google accounts.

**Architecture:**
```
User → Google Login → Your App → Local PostgreSQL Database
```

**Important:** User data is stored in YOUR database, not Google's. Google only handles authentication.

---

## Prerequisites

- Google Cloud Platform account (free)
- Your app running locally or deployed
- Database configured (see main README)

---

## Step 1: Google Cloud Console Setup

### 1.1 Create a Project

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Click **Select a project** → **New Project**
3. Enter project name (e.g., "My SaaS App")
4. Click **Create**

### 1.2 Configure OAuth Consent Screen

1. Navigate to **APIs & Services → OAuth consent screen**
2. Select **External** (for public apps) or **Internal** (for Google Workspace only)
3. Click **Create**
4. Fill in required fields:
   - **App name:** Your app name (e.g., "NoCodeReviews SaaS")
   - **User support email:** Your email
   - **Developer contact:** Your email
5. Click **Save and Continue**
6. **Scopes:** Click **Add or Remove Scopes**
   - Select: `openid`, `email`, `profile`
   - Click **Update** → **Save and Continue**
7. **Test users** (only for development):
   - Add your email and any testers
   - Click **Save and Continue**
8. Review summary → Click **Back to Dashboard**

### 1.3 Create OAuth Client ID

1. Navigate to **APIs & Services → Credentials**
2. Click **+ CREATE CREDENTIALS → OAuth client ID**
3. **Application type:** Web application
4. **Name:** "Web Client" (or any name)
5. **Authorized JavaScript origins:**
   - Development: `http://localhost:5000`
   - Production: `https://yourdomain.com`
6. **Authorized redirect URIs:**
   - Development: `http://localhost:5000/api/auth/google/callback`
   - Production: `https://yourdomain.com/api/auth/google/callback`
7. Click **Create**
8. **Copy the credentials:**
   - Client ID (e.g., `123456789-abc.apps.googleusercontent.com`)
   - Client Secret (e.g., `GOCSPX-abc123...`)

---

## Step 2: Configure Your Application

### 2.1 Update Environment Variables

Create or update your `.env` file:

```env
# ==============================================================================
# AUTHENTICATION PROVIDER
# ==============================================================================

# Switch to Google OAuth
AUTH_PROVIDER=google

# Google OAuth Credentials (from Step 1.3)
GOOGLE_CLIENT_ID=123456789-abc.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abc123def456ghi789

# Base URL (used for OAuth callback)
BASE_URL=http://localhost:5000  # Change to your domain in production

# ==============================================================================
# REQUIRED CONFIGURATION
# ==============================================================================

# Database (already configured)
DATABASE_URL=postgresql://username:password@host:5432/database

# Session Secret (already configured)
SESSION_SECRET=your-existing-session-secret-32-chars
```

### 2.2 Restart Your Application

```bash
npm run dev
```

You should see in the logs:
```
[Auth] Initialized provider: Google OAuth
[GoogleOAuth] Redirect URI: http://localhost:5000/api/auth/google/callback
[GoogleOAuth] Routes registered: /api/auth/google, /api/auth/google/callback
```

---

## Step 3: Test the Integration

### 3.1 Test Login Flow

1. Open your app: `http://localhost:5000/login`
2. Click **"Continue with Google"**
3. **Expected behavior:**
   - Redirects to Google login page
   - Shows OAuth consent screen (first time only)
   - Redirects back to your app
   - User is logged in and redirected to dashboard

### 3.2 Verify Database Entry

Check your database to confirm user was created:

```sql
SELECT id, email, "authProvider", "externalId", "firstName", "lastName", "emailVerified"
FROM users
WHERE "authProvider" = 'google';
```

**Expected result:**
```
id                  | email             | authProvider | externalId      | emailVerified
--------------------|-------------------|--------------|-----------------|---------------
550e8400-e29b-...   | user@gmail.com    | google       | 123456789...    | true
```

---

## How It Works

### Authentication Flow

```
┌─────────────┐
│    User     │ Clicks "Continue with Google"
└─────────────┘
      │
      ↓ GET /api/auth/google
┌─────────────────────────────────┐
│  Your Server                    │
│  1. Generate OAuth URL          │
│  2. Save state (CSRF protection)│
└─────────────────────────────────┘
      │
      ↓ Redirect to Google
┌─────────────────────────────────┐
│  Google OAuth                   │
│  - User logs in                 │
│  - Grants permissions           │
└─────────────────────────────────┘
      │
      ↓ Callback: /api/auth/google/callback?code=...
┌─────────────────────────────────┐
│  Your Server                    │
│  1. Verify state (CSRF)         │
│  2. Exchange code for token     │
│  3. Get user info from Google   │
│  4. Upsert user in local DB     │
│  5. Create session              │
│  6. Redirect to dashboard       │
└─────────────────────────────────┘
```

### Account Linking

The system automatically handles three scenarios:

#### 1. New Google User
```typescript
// Creates new user with Google profile
INSERT INTO users (email, externalId, authProvider, firstName, lastName, emailVerified)
VALUES ('user@gmail.com', 'google-123456', 'google', 'John', 'Doe', true);
```

#### 2. Existing Email/Password User
```typescript
// Links Google to existing account
UPDATE users
SET externalId = 'google-123456',
    authProvider = 'google',
    emailVerified = true
WHERE email = 'user@gmail.com';
```

#### 3. Returning Google User
```typescript
// Updates profile data
UPDATE users
SET firstName = 'John',
    lastName = 'Doe',
    updatedAt = now()
WHERE externalId = 'google-123456' AND authProvider = 'google';
```

---

## Production Deployment

### Update Environment Variables

```env
AUTH_PROVIDER=google
GOOGLE_CLIENT_ID=your-production-client-id
GOOGLE_CLIENT_SECRET=your-production-client-secret
BASE_URL=https://yourdomain.com  # ← Change this!
```

### Update Google Cloud Console

1. Navigate to **APIs & Services → Credentials**
2. Click on your OAuth Client ID
3. Add production URLs:
   - **Authorized JavaScript origins:** `https://yourdomain.com`
   - **Authorized redirect URIs:** `https://yourdomain.com/api/auth/google/callback`
4. Click **Save**

### Publish OAuth Consent Screen (Optional)

For public apps:
1. Go to **OAuth consent screen**
2. Click **Publish App**
3. This removes the "unverified app" warning

---

## Troubleshooting

### Error: "redirect_uri_mismatch"

**Cause:** Redirect URI in your app doesn't match Google Cloud Console configuration.

**Solution:**
1. Check `BASE_URL` in `.env` matches your actual URL
2. Verify redirect URI in Google Cloud Console:
   - Should be: `{BASE_URL}/api/auth/google/callback`
   - Example: `http://localhost:5000/api/auth/google/callback`

### Error: "invalid_client"

**Cause:** Client ID or Client Secret is incorrect.

**Solution:**
1. Double-check credentials in `.env` file
2. Re-copy from Google Cloud Console (Credentials page)
3. Ensure no extra spaces or line breaks

### Error: "access_denied"

**Cause:** User declined OAuth consent or app is not verified.

**Solution:**
1. Click "Advanced" → "Go to [Your App] (unsafe)" during testing
2. For production, verify your app or publish OAuth consent screen

### User Not Created in Database

**Check logs for errors:**
```bash
# Look for these log messages:
[GoogleOAuth] User authenticated: { id, email, name }
[GoogleOAuth] User logged in successfully: <userId>
```

**Common causes:**
- Database connection issue (check `DATABASE_URL`)
- Missing required columns in `users` table (run migrations)
- Storage method error (check server logs)

### Session Not Persisting

**Solution:**
1. Verify `SESSION_SECRET` is set (min 32 characters)
2. Check `sessions` table exists in database
3. Clear browser cookies and try again

---

## Security Best Practices

### 1. Keep Credentials Secret

- ✅ Never commit `.env` file to Git
- ✅ Use different credentials for development/production
- ✅ Rotate secrets periodically

### 2. Validate Redirect URIs

- ✅ Only add trusted domains to Google Cloud Console
- ✅ Use exact URLs (no wildcards in production)

### 3. CSRF Protection

- ✅ Already implemented via `state` parameter
- ✅ State is verified on callback

### 4. HTTPS in Production

- ✅ Always use HTTPS in production
- ✅ Set `BASE_URL` to `https://yourdomain.com`

---

## Multi-Provider Setup (Optional)

Want to support both Email/Password AND Google OAuth?

### Option 1: Primary Provider

Choose one as primary in `.env`:
```env
AUTH_PROVIDER=google  # Primary method
```

Users can still use email/password via API endpoints at `/api/auth/login`.

### Option 2: Hybrid Setup

See [docs/MULTI_AUTH_SETUP.md](./MULTI_AUTH_SETUP.md) for advanced configuration.

---

## Next Steps

- **Add more OAuth providers:** See [docs/OAUTH_PROVIDERS.md](./OAUTH_PROVIDERS.md)
- **Customize user flow:** Edit `server/features/auth/providers/google.ts`
- **Add profile completion:** Edit onboarding flow after OAuth login

---

## Support

**Issues?** Open a GitHub issue or contact support.

**Working?** Great! Your users can now sign in with Google. 🎉
