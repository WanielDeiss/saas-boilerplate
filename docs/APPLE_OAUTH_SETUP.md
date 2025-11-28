# Apple Sign-In Setup Guide

This guide walks you through setting up Apple Sign-In authentication for your SaaS application.

## Overview

Apple Sign-In provides a secure, privacy-focused authentication method. Users can sign in with their Apple ID, and Apple provides built-in privacy features like email relay.

**Architecture:**
```
User → Apple Sign-In → Your App → Local PostgreSQL Database
```

**Important:** User data is stored in YOUR database, not Apple's. Apple only handles authentication.

---

## Prerequisites

- Apple Developer Account ($99/year or free for testing)
- Your app running locally or deployed with HTTPS
- Database configured (see main README)

**Note:** Apple Sign-In requires HTTPS in production. Use ngrok/localtunnel for local testing.

---

## Step 1: Apple Developer Portal Setup

### 1.1 Create App ID

1. Go to [Apple Developer Portal](https://developer.apple.com/account)
2. Navigate to **Certificates, Identifiers & Profiles**
3. Click **Identifiers** → **+** (Add button)
4. Select **App IDs** → **Continue**
5. Choose **App** → **Continue**
6. Fill in:
   - **Description:** "My SaaS App"
   - **Bundle ID:** `com.yourdomain.app` (or explicit bundle ID)
   - **Capabilities:** Check **Sign in with Apple**
7. Click **Continue** → **Register**

### 1.2 Create Service ID

1. In **Identifiers**, click **+** again
2. Select **Services IDs** → **Continue**
3. Fill in:
   - **Description:** "My SaaS Web Service"
   - **Identifier:** `com.yourdomain.service` (must be different from App ID)
4. Click **Continue** → **Register**
5. Click on the newly created Service ID
6. Check **Sign in with Apple** → **Configure**
7. In the popup:
   - **Primary App ID:** Select your App ID from Step 1.1
   - **Domains and Subdomains:**
     - Development: Use ngrok domain (e.g., `abc123.ngrok.io`)
     - Production: Your domain (e.g., `yourdomain.com`)
   - **Return URLs:**
     - Development: `https://abc123.ngrok.io/api/auth/apple/callback`
     - Production: `https://yourdomain.com/api/auth/apple/callback`
8. Click **Save** → **Continue** → **Register**

### 1.3 Create Private Key

1. Navigate to **Keys** → **+** (Add button)
2. Fill in:
   - **Key Name:** "Sign in with Apple Key"
   - Check **Sign in with Apple**
   - Click **Configure** → Select your Primary App ID
3. Click **Continue** → **Register**
4. **Download the key file** (`.p8` file)
   - ⚠️ **Important:** You can only download this ONCE! Save it securely.
   - File name format: `AuthKey_ABC123DEFG.p8`
5. Note the **Key ID** (10-character string, e.g., `ABC123DEFG`)

### 1.4 Find Your Team ID

1. Navigate to **Membership** in the sidebar
2. Copy your **Team ID** (10-character string, e.g., `XYZ789ABCD`)

---

## Step 2: Prepare Private Key for Environment Variable

### 2.1 Read the P8 File

Open the `.p8` file you downloaded. It looks like this:

```
-----BEGIN PRIVATE KEY-----
MIGTAgEAMBMGByqGSM49AgEGCCqGSM49AwEHBHkwdwIBAQQg...
(multiple lines)
...xyz123==
-----END PRIVATE KEY-----
```

### 2.2 Format for .env File

**Option A: Multi-line (Recommended)**

Keep the newlines and wrap in double quotes:

```env
APPLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----
MIGTAgEAMBMGByqGSM49AgEGCCqGSM49AwEHBHkwdwIBAQQg...
...xyz123==
-----END PRIVATE KEY-----"
```

**Option B: Single-line**

Replace newlines with `\n`:

```env
APPLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIGTAgEAMBMGByqGSM49AgEGCCqGSM49AwEHBHkwdwIBAQQg...\n...xyz123==\n-----END PRIVATE KEY-----"
```

---

## Step 3: Configure Your Application

### 3.1 Update Environment Variables

Create or update your `.env` file:

```env
# ==============================================================================
# AUTHENTICATION PROVIDER
# ==============================================================================

# Switch to Apple Sign-In
AUTH_PROVIDER=apple

# Apple Sign-In Credentials
APPLE_CLIENT_ID=com.yourdomain.service  # Service ID from Step 1.2
APPLE_TEAM_ID=XYZ789ABCD  # Team ID from Step 1.4
APPLE_KEY_ID=ABC123DEFG  # Key ID from Step 1.3

# Private Key (multi-line format)
APPLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----
MIGTAgEAMBMGByqGSM49AgEGCCqGSM49AwEHBHkwdwIBAQQg...
(paste full key here)
...xyz123==
-----END PRIVATE KEY-----"

# Base URL (MUST be HTTPS for Apple, use ngrok for local testing)
BASE_URL=https://abc123.ngrok.io  # ngrok URL for local testing
# BASE_URL=https://yourdomain.com  # Production

# ==============================================================================
# REQUIRED CONFIGURATION
# ==============================================================================

# Database (already configured)
DATABASE_URL=postgresql://username:password@host:5432/database

# Session Secret (already configured)
SESSION_SECRET=your-existing-session-secret-32-chars
```

### 3.2 Local Testing with ngrok (Required for HTTPS)

Apple requires HTTPS for OAuth. Use ngrok for local development:

```bash
# Install ngrok (if not installed)
# Download from: https://ngrok.com/download

# Start your app
npm run dev

# In another terminal, start ngrok
ngrok http 5000

# Copy the HTTPS URL (e.g., https://abc123.ngrok.io)
# Update BASE_URL in .env and Apple Developer Portal return URLs
```

### 3.3 Restart Your Application

```bash
npm run dev
```

You should see in the logs:
```
[Auth] Initialized provider: Apple Sign-In
[AppleOAuth] Redirect URI: https://abc123.ngrok.io/api/auth/apple/callback
[AppleOAuth] Routes registered: /api/auth/apple, /api/auth/apple/callback
```

---

## Step 4: Test the Integration

### 4.1 Test Login Flow

1. Open your app via ngrok URL: `https://abc123.ngrok.io/login`
2. Click **"Sign in with Apple"**
3. **Expected behavior:**
   - Redirects to Apple Sign-In page
   - Shows "Continue with Apple" dialog
   - On first login: Asks for name/email permissions
   - Redirects back to your app
   - User is logged in and redirected to dashboard

### 4.2 Verify Database Entry

Check your database to confirm user was created:

```sql
SELECT id, email, "authProvider", "externalId", "firstName", "lastName", "emailVerified"
FROM users
WHERE "authProvider" = 'apple';
```

**Expected result:**
```
id                  | email             | authProvider | externalId      | emailVerified
--------------------|-------------------|--------------|-----------------|---------------
550e8400-e29b-...   | user@icloud.com   | apple        | 001234.abc...   | true
```

---

## How It Works

### Authentication Flow

```
┌─────────────┐
│    User     │ Clicks "Sign in with Apple"
└─────────────┘
      │
      ↓ GET /api/auth/apple
┌─────────────────────────────────┐
│  Your Server                    │
│  1. Generate Client Secret (JWT)│
│  2. Build Apple OAuth URL       │
│  3. Save state (CSRF protection)│
└─────────────────────────────────┘
      │
      ↓ Redirect to Apple
┌─────────────────────────────────┐
│  Apple Sign-In                  │
│  - User logs in with Apple ID   │
│  - Grants permissions           │
│  - May use Face ID/Touch ID     │
└─────────────────────────────────┘
      │
      ↓ POST /api/auth/apple/callback (form_post)
┌─────────────────────────────────┐
│  Your Server                    │
│  1. Verify state (CSRF)         │
│  2. Exchange code for ID token  │
│  3. Decode ID token             │
│  4. Extract user info           │
│  5. Upsert user in local DB     │
│  6. Create session              │
│  7. Redirect to dashboard       │
└─────────────────────────────────┘
```

### Important: First Login vs Returning User

**First Login:**
- Apple sends user info (name, email) in `user` parameter
- We store this in database
- User sees permission dialog

**Returning User:**
- Apple only sends `code` and `state`
- NO user info sent!
- We look up user by `externalId` in database

This is why we store user data in local DB on first login.

### Apple Privacy Features

**Email Relay (Hide My Email):**
If user chooses "Hide My Email", Apple provides a relay address:
```
user-random@privaterelay.appleid.com
```

This forwards to user's real email. Your app should:
- ✅ Accept relay emails as valid
- ✅ Send emails to relay address (Apple forwards them)
- ❌ Don't try to "detect" or "validate" relay emails

---

## Production Deployment

### Update Environment Variables

```env
AUTH_PROVIDER=apple
APPLE_CLIENT_ID=com.yourdomain.service
APPLE_TEAM_ID=XYZ789ABCD
APPLE_KEY_ID=ABC123DEFG
APPLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"
BASE_URL=https://yourdomain.com  # ← Change to production domain!
```

### Update Apple Developer Portal

1. Navigate to **Certificates, Identifiers & Profiles → Identifiers**
2. Click on your Service ID
3. Click **Configure** for Sign in with Apple
4. Update:
   - **Domains and Subdomains:** `yourdomain.com`
   - **Return URLs:** `https://yourdomain.com/api/auth/apple/callback`
5. Click **Save**

### SSL Certificate Required

Apple Sign-In requires valid SSL certificate:
- ✅ Use Let's Encrypt, Cloudflare, or your hosting provider's SSL
- ❌ Self-signed certificates won't work
- ❌ HTTP not supported (except localhost for iOS app testing)

---

## Troubleshooting

### Error: "invalid_client"

**Cause:** Client Secret (JWT) is invalid or expired.

**Solution:**
1. Verify `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_CLIENT_ID` are correct
2. Check private key format (newlines preserved)
3. Ensure private key matches Key ID in Apple Developer Portal

### Error: "invalid_grant"

**Cause:** Authorization code already used or expired.

**Solution:**
- Authorization codes expire after 5 minutes
- Each code can only be used once
- Try logging in again (get fresh code)

### Error: "redirect_uri_mismatch"

**Cause:** Return URL doesn't match Apple Developer Portal configuration.

**Solution:**
1. Check `BASE_URL` in `.env` matches redirect URL in Apple Developer Portal
2. Ensure URL uses HTTPS (not HTTP)
3. URL must be exact match (no trailing slash differences)

### User Data Not Saved

**Apple only sends user info on FIRST login!**

**Solution:**
1. Revoke app access: Apple ID Settings → Security → Apps Using Apple ID → Your App → Stop Using Apple ID
2. Clear browser cookies
3. Try logging in again (will be treated as first login)

### Private Key Error

**Error:** `error:0909006C:PEM routines:get_name:no start line`

**Cause:** Private key format is incorrect.

**Solution:**
1. Ensure key starts with `-----BEGIN PRIVATE KEY-----`
2. Check newlines are preserved (not replaced with literal `\n`)
3. Verify no extra spaces or characters

### HTTPS Required Error

**Error:** "The provided redirect_uri is not using https"

**Solution:**
- Use ngrok for local testing
- Ensure `BASE_URL` starts with `https://`
- Apple requires HTTPS (except for iOS app testing on localhost)

---

## Security Best Practices

### 1. Keep Private Key Secret

- ✅ Never commit `.p8` file or `.env` to Git
- ✅ Store key in environment variables or secure vault
- ✅ Use different keys for development/production
- ✅ Rotate keys annually

### 2. Validate ID Tokens

- ✅ Verify token signature (handled by provider)
- ✅ Check `aud` matches your `APPLE_CLIENT_ID`
- ✅ Verify `iss` is `https://appleid.apple.com`
- ✅ Check token expiration

### 3. CSRF Protection

- ✅ Already implemented via `state` parameter
- ✅ State is verified on callback

### 4. Email Privacy

- ✅ Accept relay emails (`@privaterelay.appleid.com`)
- ✅ Don't try to "unmask" or validate relay emails
- ✅ Respect user's privacy choice

---

## Apple Human Interface Guidelines

When adding "Sign in with Apple" button, follow Apple's guidelines:

### Button Requirements

✅ **Do:**
- Use official Apple button design
- Display "Sign in with Apple" (not "Login" or "Continue")
- Make button prominent and easy to find
- Use standard Apple button colors (black or white)

❌ **Don't:**
- Modify Apple logo
- Change button text
- Use custom colors (except black/white)
- Make button smaller than other OAuth buttons

### Example (Already implemented in Login.tsx):

```tsx
<Button
  variant="outline"
  onClick={() => (window.location.href = '/api/auth/apple')}
>
  <AppleIcon />
  Sign in with Apple
</Button>
```

---

## Comparison with Google OAuth

| Feature | Google OAuth | Apple Sign-In |
|---------|-------------|---------------|
| **Setup Complexity** | Easy | Complex (private key, JWT) |
| **User Info** | Always sent | Only on first login |
| **Email Privacy** | Real email | Can hide (relay) |
| **Platform** | Web, mobile | Web, iOS required for App Store |
| **Cost** | Free | $99/year (Developer Account) |
| **HTTPS Required** | No (dev) | Yes (always) |

---

## Next Steps

- **Add more OAuth providers:** See [docs/GOOGLE_OAUTH_SETUP.md](./GOOGLE_OAUTH_SETUP.md)
- **Customize user flow:** Edit `server/features/auth/providers/apple.ts`
- **Handle email changes:** Apple allows users to change relay emails

---

## Support

**Issues?** Open a GitHub issue or contact support.

**Working?** Great! Your users can now sign in with Apple. 🍎
