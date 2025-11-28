# Replit Setup - Quick Start Guide

> **Get your SaaS running on Replit in 5 minutes** ⚡

This guide gets you from GitHub import to live application in minutes.

## 🚀 Quick Setup

### Step 1: Import to Replit

1. Go to [Replit](https://replit.com)
2. Click **"Create Repl"** → **"Import from GitHub"**
3. Paste this repository URL
4. Click **"Import"**

Replit will:
- ✅ Detect Node.js project automatically
- ✅ Configure the runtime
- ✅ Set up the development environment

### Step 2: Add Required Secrets

Click **Tools → Secrets** (🔒 icon in left sidebar)

**Add these 3 secrets:**

| Secret Name | How to Get | Example Value |
|-------------|-----------|---------------|
| `DATABASE_URL` | [Create free Neon database](#get-database-url) | `postgresql://user:pass@ep-cool-darkness-123.us-east-2.aws.neon.tech/neondb?sslmode=require` |
| `SESSION_SECRET` | [Generate random string](#generate-secrets) | `4a7d8e9f2b3c6d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e` |
| `JWT_SECRET` | [Generate random string](#generate-secrets) | `9f8e7d6c5b4a3e2d1c0b9a8f7e6d5c4b3a2e1d0c9b8a7f6e5d4c3b2a1e0d9c8b7` |

**Need help?** Click the links above for step-by-step instructions.

### Step 3: Click "Run"

1. Click the green **"Run"** button (▶️) at the top
2. The setup script will:
   - ✅ Install dependencies
   - ✅ Initialize database
   - ✅ Start the application
3. Your SaaS is now live! 🎉

**Access your application** by clicking "Open website" in the Webview panel.

---

## 📝 Detailed Instructions

### Get Database URL

**Use Neon (recommended - free tier available):**

1. Go to [neon.tech](https://neon.tech)
2. Sign up (GitHub account is fastest)
3. Click **"Create Project"**
   - Name: `my-saas` (or any name)
   - Region: Choose closest to your users
   - Click **"Create"**
4. Click **"Connection Details"**
5. Copy the **connection string** (starts with `postgresql://`)
6. Make sure it includes `?sslmode=require` at the end

**Example:**
```
postgresql://alex:AbC123xyz@ep-cool-darkness-123456.us-east-2.aws.neon.tech/neondb?sslmode=require
```

📖 [Detailed database setup guide](docs/deployment/DATABASE_SETUP.md)

### Generate Secrets

**Option 1: Use Replit Shell**

Click "Shell" tab in Replit and run:
```bash
openssl rand -hex 32
```

Copy the output and use it for `SESSION_SECRET` and `JWT_SECRET` (run twice to get two different values).

**Option 2: Use Online Generator**

Visit [1Password Password Generator](https://1password.com/password-generator/) or similar:
- Length: 32 characters
- Include: Letters and numbers
- Generate two separate values

---

## ⚙️ Optional Services

The application works without these, but they unlock additional features:

### Stripe (Billing & Subscriptions)

**Without Stripe:** Users can't subscribe to paid plans (Pro/Ultra)

**Setup:**
1. Get API keys from [Stripe Dashboard](https://dashboard.stripe.com/test/apikeys)
2. Add to Replit Secrets:
   ```
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_PUBLISHABLE_KEY=pk_test_...
   ```
3. Set up webhook:
   - Dashboard → Webhooks → Add endpoint
   - URL: `https://your-repl.replit.app/api/billing/webhook`
   - Events: `customer.subscription.*`, `invoice.*`
   - Copy webhook secret → Add as `STRIPE_WEBHOOK_SECRET`

### Resend (Email Service)

**Without Resend:** Email features disabled (verification, password reset, invites)

**Setup:**
1. Get API key from [Resend](https://resend.com)
2. Add to Replit Secrets:
   ```
   RESEND_API_KEY=re_...
   RESEND_FROM_EMAIL=noreply@yourdomain.com
   RESEND_FROM_NAME=My SaaS
   ```

### OpenAI (AI Features)

**Without OpenAI:** AI agent dashboard shows placeholder content

**Setup:**
1. Get API key from [OpenAI Platform](https://platform.openai.com/api-keys)
2. Add to Replit Secrets:
   ```
   OPENAI_API_KEY=sk-proj-...
   ```

---

## 🔧 Common Tasks

### Restart Application

1. Click **"Stop"** button (⏹️)
2. Click **"Run"** button (▶️)

The setup script runs on every start and verifies your configuration.

### View Logs

Click the **"Console"** tab to see application logs:
- Request logs show API calls
- Error logs help with debugging
- Database connection status

### Reset Database

Click "Shell" tab and run:
```bash
npm run db:push
```

This resets the database to match the schema in `shared/schema.ts`.

**⚠️ Warning:** This will delete all data!

### Update Code

If the repository is updated:

**Option 1: Replit UI**
- Click "Version Control" tab
- Click "Pull" to get latest changes
- Click "Run" to restart

**Option 2: Shell**
```bash
git pull origin main
# Click "Run" to restart
```

---

## 🐛 Troubleshooting

### "DATABASE_URL must be set"

**Problem:** Required secret is missing

**Solution:**
1. Click Tools → Secrets
2. Verify `DATABASE_URL`, `SESSION_SECRET`, and `JWT_SECRET` are set
3. Check for typos in secret names (case-sensitive)
4. Click "Run" again

### "Database connection failed"

**Problem:** Database URL is incorrect or database is down

**Solution:**
1. Verify `?sslmode=require` is at the end of `DATABASE_URL`
2. Check Neon dashboard - is project active?
3. Try copying connection string again from Neon
4. Make sure you copied the **full string** including password

### "Build failed" or "Module not found"

**Problem:** Dependencies not installed correctly

**Solution:**
1. Click "Shell" tab
2. Run: `npm install`
3. Wait for completion
4. Click "Run" again

### Application Won't Start

**Problem:** Missing secrets or configuration error

**Solution:**
1. Check Console tab for error messages
2. Verify all required secrets are set
3. Click "Stop" then "Run" to restart
4. If still failing, check logs in Console tab

### "Port 5000 already in use"

**Problem:** Previous instance still running

**Solution:**
1. Click "Stop" button
2. Wait 5 seconds
3. Click "Run" again

If that doesn't work:
```bash
# In Shell tab
killall node
# Then click "Run"
```

---

## 📊 What's Included

**Production-Ready Features:**
- ✅ Multi-provider authentication (Email/Password, OAuth)
- ✅ Stripe billing integration
- ✅ User management & admin dashboard
- ✅ Email service (Resend)
- ✅ Theme customization
- ✅ Internationalization (EN/DE)
- ✅ Security best practices (OWASP Top 10)

**Demo Features** (patterns to customize):
- AI Agent Dashboard
- Support Chat Widget
- Kanban Board
- Analytics Dashboard
- Calendar System
- CRM Module
- File Manager

---

## 🎯 Next Steps

### 1. Test Your Application

Visit your Repl URL and:
- [ ] Create an account
- [ ] Log in
- [ ] Explore the dashboard
- [ ] Check settings page
- [ ] Try theme customization

### 2. Customize Branding

**Change theme colors:**
1. Log in as admin
2. Go to `/admin/theme` (development only)
3. Adjust colors
4. Run `npm run build` to compile

**Update logo:**
- Replace files in `client/src/shared/components/branding/`

### 3. Add Your First Feature

Follow the [Contributing Guide](docs/CONTRIBUTING.md):
- Add database tables
- Create API endpoints
- Build UI components
- Integrate external APIs

### 4. Set Up Production

**Deploy to production:**
1. Click "Deploy" in Replit
2. Follow the deployment wizard
3. Update environment variables for production:
   - Use production `DATABASE_URL`
   - Use live Stripe keys (`sk_live_...`)
   - Set `NODE_ENV=production`

**Domain setup:**
- Replit provides free subdomain: `your-repl.replit.app`
- Connect custom domain in deployment settings

---

## 📖 Documentation

**Essential Guides:**
- [Architecture Overview](docs/ARCHITECTURE.md)
- [Design Patterns](docs/DESIGN_PATTERNS.md)
- [Contributing Guide](docs/CONTRIBUTING.md)
- [Database Setup](docs/deployment/DATABASE_SETUP.md)

**Reference:**
- [Design System](design_guidelines.md)
- [Environment Variables](.env.example)

---

## 💬 Need Help?

**Common Resources:**
- Check [Troubleshooting](#-troubleshooting) section above
- Review [Replit Agent Instructions](.replit-agent-instructions.md)
- Read [Database Setup Guide](docs/deployment/DATABASE_SETUP.md)

**Still Stuck?**
- [Report Issue](https://github.com/yourusername/repo/issues)
- [Ask in Discussions](https://github.com/yourusername/repo/discussions)

---

**🎉 You're all set! Start building your SaaS on Replit.**

⭐ Star the repo if you find this helpful!
