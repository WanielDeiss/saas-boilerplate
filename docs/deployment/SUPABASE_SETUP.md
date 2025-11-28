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
