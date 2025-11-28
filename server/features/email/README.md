# Email Service

Email service integration using [Resend](https://resend.com/) for transactional emails.

## 📧 Features

- ✅ Welcome emails (EN/DE support)
- ✅ Password reset emails (ready for future implementation)
- ✅ Email verification (ready for future implementation)
- ✅ **Automatic Test Mode** (no domain verification needed for development)
- ✅ Graceful error handling (email failures don't block user operations)
- ✅ Development mode (logs emails instead of sending)
- ✅ Singleton pattern for shared Resend client

## 🔧 Configuration

### Replit Secrets

Add these to your Replit Secrets:

```bash
RESEND_API_KEY=re_xxxxxxxxxxxxx
RESEND_FROM_EMAIL=onboarding@resend.dev  # For testing, or your verified domain
RESEND_FROM_NAME=NoCodeReviews
```

### Get Resend API Key

1. Sign up at [resend.com](https://resend.com/)
2. Go to API Keys section
3. Create a new API key
4. Add to environment variables

### Domain Setup (Production)

For production use with a custom domain:

1. Add your domain in Resend dashboard
2. Add DNS records (SPF, DKIM, DMARC)
3. Verify domain
4. Update `RESEND_FROM_EMAIL` to use your domain (e.g., `noreply@yourdomain.com`)

For testing, use Resend's test email: `onboarding@resend.dev`

## 📁 Structure

```
server/features/email/
├── email.service.ts      # Email service (Singleton)
├── email.templates.ts    # Email templates (EN/DE)
├── email.types.ts        # TypeScript types
└── README.md            # This file
```

## 🚀 Usage

### Send Welcome Email

```typescript
import { emailService } from '@server/features/email/email.service';

// Automatically sent on user signup (see replit.ts)
await emailService.sendWelcomeEmail({
  email: 'user@example.com',
  firstName: 'John',
  lastName: 'Doe',
  locale: 'en', // or 'de'
});
```

### Send Password Reset Email

```typescript
await emailService.sendPasswordResetEmail(
  'user@example.com',
  'reset-token-here',
  'en' // optional locale
);
```

### Send Test Email

```typescript
await emailService.sendTestEmail('nocodereviews@gmail.com');
```

## 🌍 Internationalization

All email templates support English (EN) and German (DE):

- User's `locale` field determines language
- Defaults to English if locale not set
- Templates include:
  - Subject line
  - Greeting
  - Body text
  - Call-to-action button
  - Footer

## 🧪 Testing

### Test Mode (Automatic)

**When using `onboarding@resend.dev` as sender**, the EmailService automatically activates **Test Mode**:

- ✅ Emails are sent to Resend's test address: `delivered@resend.dev`
- ✅ Original recipient is logged in console
- ✅ Emails are visible in Resend Dashboard
- ✅ **No domain verification required**
- ❌ Emails do NOT arrive at real recipient inboxes

**Console output in Test Mode:**

```bash
[Email] 🧪 Test Mode ACTIVE - Using delivered@resend.dev
[Email] ⚠️  To send real emails, verify a custom domain in Resend
[Email] 🧪 Welcome email sent to TEST address (ID: 6a7a88d6...)
[Email] 📝 Original recipient: user@example.com
[Email] 💡 Check Resend Dashboard: https://resend.com/emails
```

**Why Test Mode?**
- Resend requires domain verification (DNS records) to send to external addresses
- Replit/development environments don't support DNS configuration
- Test Mode allows full testing without domain ownership

### Local Development (No Resend)

Without Resend configured, emails will be logged to console:

```bash
[Email] 📧 Welcome Email (DEV MODE)
[Email] To: user@example.com
[Email] Subject: Welcome to NoCodeReviews SaaS!
[Email] Preview: Hello John! Thank you for signing up...
```

### Production Mode (Verified Domain)

With a verified custom domain (e.g., `noreply@yourdomain.com`):

- ✅ Emails sent to real recipient addresses
- ✅ Professional sender address
- ✅ Full SPF/DKIM/DMARC protection

### Test Email Sending

**Quick Test Script:**

```bash
npx tsx test-email.ts
```

This sends a test email to `nocodereviews@gmail.com` (or `delivered@resend.dev` in Test Mode).

**Manual Test via Endpoint:**

Add a temporary endpoint in `server/index.ts`:

```typescript
import { emailService } from './features/email/email.service';

app.get('/test-email', async (req, res) => {
  try {
    await emailService.sendTestEmail('nocodereviews@gmail.com');
    res.json({ success: true, message: 'Test email sent!' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});
```

Then visit: `http://localhost:5000/test-email`

## 📋 Current Integration

### Welcome Email

- **Trigger**: User signs up via Replit Auth
- **Location**: `server/features/auth/providers/replit.ts` → `upsertUser()`
- **Behavior**:
  - Sends email after successful user creation
  - Errors are logged but don't block authentication
  - Only sent if user has email address

### Future Integrations

- **Password Reset**: Requires token system (Phase 2)
- **Email Verification**: Requires Email/Password auth provider
- **Subscription Emails**: Requires Stripe integration

## 🔒 Security

- API keys stored in environment variables (never in code)
- Resend handles email security (SPF, DKIM, DMARC)
- Rate limiting managed by Resend
- Email failures don't expose sensitive errors to users

## 🐛 Troubleshooting

### Emails not arriving in real inbox

**Symptom**: Test Mode is active, emails go to `delivered@resend.dev`

**Solution**: You're using the default test sender. To send to real addresses:

1. Purchase a domain (e.g., Namecheap, Cloudflare - $1-10/year)
2. Add domain in Resend dashboard: https://resend.com/domains
3. Add DNS records (SPF, DKIM) to your domain provider
4. Wait for verification (5-10 minutes)
5. Update `RESEND_FROM_EMAIL` to your verified domain: `noreply@yourdomain.com`
6. Restart server - Test Mode will automatically deactivate

### Emails not sending

1. Check Resend API key is set in environment
2. Check `RESEND_FROM_EMAIL` is valid
3. For custom domains, verify domain in Resend dashboard
4. Check Resend dashboard for error logs: https://resend.com/emails

### Emails going to spam

1. Verify domain with DNS records
2. Add SPF, DKIM, DMARC records
3. Use a reputable sending domain
4. Avoid spam trigger words in subject/body

### Testing in Replit/Development

**Best Practice**: Use Test Mode (default) for development environments where DNS control is not possible.

- ✅ Set `RESEND_FROM_EMAIL=onboarding@resend.dev`
- ✅ Emails are sent to `delivered@resend.dev`
- ✅ Check Resend Dashboard for delivery: https://resend.com/emails
- ✅ No domain verification needed

## 📚 Resources

- [Resend Documentation](https://resend.com/docs)
- [Resend API Reference](https://resend.com/docs/api-reference)
- [Email Best Practices](https://resend.com/docs/knowledge-base/email-best-practices)

## 🎯 Next Steps

### Phase 2: Token System for Password Reset

1. Add token tables to `shared/schema.ts`:
   - `passwordResetTokens`
   - `emailVerificationTokens`

2. Add storage methods to `server/shared/storage.ts`:
   - `createPasswordResetToken()`
   - `getPasswordResetToken()`
   - `markPasswordResetTokenAsUsed()`

3. Create password reset endpoints:
   - `POST /api/auth/request-password-reset`
   - `POST /api/auth/reset-password`

4. Create frontend pages:
   - `ForgotPassword.tsx`
   - `ResetPassword.tsx`

### Phase 3: Stripe Integration Emails

1. Add subscription email templates:
   - `SUBSCRIPTION_CONFIRMED_EMAIL()`
   - `INVOICE_EMAIL()`
   - `SUBSCRIPTION_CANCELED_EMAIL()`

2. Integrate with Stripe webhooks:
   - `checkout.session.completed` → Send confirmation
   - `invoice.payment_succeeded` → Send invoice
   - `customer.subscription.deleted` → Send cancellation

## 📝 Notes

- Email service uses Singleton pattern for efficiency
- All emails support EN/DE localization
- Email failures never block critical operations (signup, password reset requests)
- Templates use inline CSS for maximum email client compatibility
