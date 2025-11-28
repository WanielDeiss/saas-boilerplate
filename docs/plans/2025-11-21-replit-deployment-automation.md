# Replit Out-of-the-Box Deployment

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** One-click GitHub import to Replit → automatic database setup → ready to use in 2 minutes.

**Architecture:** Replit-first with `.replit` config, Replit Agent instructions, auto-setup script that runs on first start, and simple README for self-hosters.

**Tech Stack:** Replit Agent, bash scripts, Neon PostgreSQL, minimal documentation

---

## Task 1: Create Replit Auto-Setup Script

**Files:**
- Create: `scripts/replit-setup.sh`
- Create: `.replit`

**Step 1: Write auto-setup bash script**

Create `scripts/replit-setup.sh`:

```bash
#!/bin/bash

echo "🚀 NoCodeReviews SaaS - Replit Setup"
echo "===================================="
echo ""

# Check if this is first run
if [ -f ".replit-setup-complete" ]; then
    echo "✅ Setup already completed. Starting application..."
    npm start
    exit 0
fi

echo "📦 Installing dependencies..."
npm install

echo ""
echo "🔐 Checking secrets configuration..."
echo ""

# Check required secrets
MISSING_SECRETS=0

if [ -z "$DATABASE_URL" ]; then
    echo "❌ DATABASE_URL is not set"
    MISSING_SECRETS=1
else
    echo "✅ DATABASE_URL configured"
fi

if [ -z "$SESSION_SECRET" ]; then
    echo "❌ SESSION_SECRET is not set"
    MISSING_SECRETS=1
else
    echo "✅ SESSION_SECRET configured"
fi

if [ -z "$JWT_SECRET" ]; then
    echo "❌ JWT_SECRET is not set"
    MISSING_SECRETS=1
else
    echo "✅ JWT_SECRET configured"
fi

echo ""

if [ $MISSING_SECRETS -eq 1 ]; then
    echo "⚠️  SETUP REQUIRED"
    echo ""
    echo "Please configure the missing secrets in Replit:"
    echo ""
    echo "1. Click 🔒 Secrets tab (Tools → Secrets)"
    echo "2. Add the following secrets:"
    echo ""
    echo "   DATABASE_URL=postgresql://user:pass@host/db"
    echo "   SESSION_SECRET=$(openssl rand -hex 32)"
    echo "   JWT_SECRET=$(openssl rand -hex 32)"
    echo ""
    echo "3. Click 'Run' again"
    echo ""
    echo "📖 Need help? Check README.md for database setup instructions"
    exit 1
fi

echo "🗄️  Setting up database..."
npm run db:push

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Database setup complete!"
    echo ""
    touch .replit-setup-complete
    echo "🎉 Setup successful! Starting application..."
    echo ""
    npm start
else
    echo ""
    echo "❌ Database setup failed. Please check your DATABASE_URL"
    echo "📖 See README.md for troubleshooting"
    exit 1
fi
```

**Step 2: Make script executable**

```bash
chmod +x scripts/replit-setup.sh
```

**Step 3: Create .replit configuration**

Create `.replit`:

```toml
modules = ["nodejs-20"]
run = "bash scripts/replit-setup.sh"

[nix]
channel = "stable-24_05"

[deployment]
run = ["sh", "-c", "npm install && npm run db:push && npm start"]
deploymentTarget = "cloudrun"
ignorePorts = false

[[ports]]
localPort = 5000
externalPort = 80
```

**Step 4: Commit Replit setup**

```bash
git add scripts/replit-setup.sh .replit
git commit -m "feat: add Replit auto-setup script"
```

---

## Task 2: Create Replit Agent Instructions

**Files:**
- Create: `.replit-agent-instructions.md`

**Step 1: Write agent instructions**

Create `.replit-agent-instructions.md`:

```markdown
# Replit Agent Setup Instructions

## Database Setup

When user asks to set up the database, follow these steps:

### 1. Create Neon Database

```
Tell user to:
1. Go to https://neon.tech
2. Sign up / Log in
3. Click "Create Project"
4. Name: "nocodereview-saas" (or their app name)
5. Region: Choose closest to users
6. Click "Create"
```

### 2. Get Connection String

```
Instructions for user:
1. In Neon dashboard, click "Connection Details"
2. Copy the "Connection string"
3. Format: postgresql://user:pass@host:5432/db?sslmode=require
```

### 3. Configure Replit Secrets

```
Help user add secrets:
1. In Replit, click Tools → Secrets (🔒 icon)
2. Click "New secret"
3. Add these three secrets:

Name: DATABASE_URL
Value: [paste Neon connection string]

Name: SESSION_SECRET
Value: [generate with: openssl rand -hex 32]

Name: JWT_SECRET
Value: [generate with: openssl rand -hex 32]
```

### 4. Generate Secrets

If user needs to generate SESSION_SECRET and JWT_SECRET:

```bash
# Run in Shell to generate both:
echo "SESSION_SECRET=$(openssl rand -hex 32)"
echo "JWT_SECRET=$(openssl rand -hex 32)"
```

Copy the output values to Replit Secrets.

### 5. Restart Application

```
Tell user:
1. Click "Stop" (if running)
2. Click "Run" ▶
3. Auto-setup script will initialize database
```

## Optional Services Setup

### Email (Resend)

Only if user wants email features:

```
1. Go to https://resend.com
2. Sign up / Get API key
3. Add to Replit Secrets:

   Name: RESEND_API_KEY
   Value: re_xxxxx

   Name: RESEND_FROM_EMAIL
   Value: noreply@yourdomain.com

   Name: RESEND_FROM_NAME
   Value: Your App Name
```

### Stripe (Billing)

Only if user wants payment features:

```
1. Go to https://stripe.com
2. Get API keys from Dashboard → Developers → API keys
3. Add to Replit Secrets:

   Name: STRIPE_SECRET_KEY
   Value: sk_test_xxxxx

   Name: STRIPE_PUBLISHABLE_KEY
   Value: pk_test_xxxxx
```

For webhook secret:
```
1. Stripe Dashboard → Developers → Webhooks
2. Add endpoint: https://[your-repl].replit.app/api/billing/webhook
3. Select events: customer.subscription.*, invoice.*
4. Copy webhook signing secret
5. Add to Replit Secrets as STRIPE_WEBHOOK_SECRET
```

### OpenAI (AI Features)

Only if user wants AI agent features:

```
1. Go to https://platform.openai.com
2. Get API key
3. Add to Replit Secrets:

   Name: OPENAI_API_KEY
   Value: sk-proj-xxxxx
```

## Troubleshooting

### "DATABASE_URL must be set"
→ User needs to add DATABASE_URL to Replit Secrets

### "Database connection failed"
→ Check DATABASE_URL format includes ?sslmode=require
→ Verify Neon database is running

### "Build failed"
→ Run: npm install
→ Check Node.js version is 20

### App won't start
→ Check all required secrets are set
→ Click "Run" again to re-run setup

## Common Tasks

### Reset Database
```bash
npm run db:push
```

### View Logs
Check Console tab in Replit

### Update Code
```bash
git pull origin main
```
Then click "Run" to restart
```

**Step 2: Commit agent instructions**

```bash
git add .replit-agent-instructions.md
git commit -m "docs: add Replit Agent setup instructions"
```

---

## Task 3: Create Simple README

**Files:**
- Create: `README.md` (replace/update existing)

**Step 1: Write user-friendly README**

Create `README.md`:

```markdown
# NoCodeReviews SaaS Boilerplate

A complete, production-ready SaaS boilerplate with authentication, billing, AI features, and more.

## 🚀 Deploy to Replit (2 Minutes)

### 1. Import from GitHub

1. Go to [Replit](https://replit.com)
2. Click "Create Repl" → "Import from GitHub"
3. Paste this repo URL
4. Click "Import"

### 2. Setup Database

**Create Neon Database:**
1. Go to [neon.tech](https://neon.tech)
2. Sign up (free)
3. Create new project
4. Copy connection string

**Add to Replit Secrets (🔒 icon):**
```
DATABASE_URL=postgresql://user:pass@host:5432/db?sslmode=require
SESSION_SECRET=<generate-random-32-char-string>
JWT_SECRET=<generate-random-32-char-string>
```

**Generate secrets in Replit Shell:**
```bash
openssl rand -hex 32  # Use for SESSION_SECRET
openssl rand -hex 32  # Use for JWT_SECRET
```

### 3. Run

Click ▶ **Run**

Done! Your SaaS is live.

---

## 📚 Features

✅ **Authentication**
- Email/Password login
- Session management
- User profiles

✅ **Billing** (Stripe)
- Subscription plans
- Payment processing
- Usage tracking

✅ **AI Agent**
- OpenAI integration
- Chat interface
- Session history

✅ **Admin Panel**
- User management
- Subscription management
- Analytics

✅ **UI/UX**
- Modern design
- Dark/Light mode
- Responsive
- Internationalization (i18n)

---

## 🔧 Optional Services

### Email (Resend)

Add to Replit Secrets:
```
RESEND_API_KEY=re_xxxxx
RESEND_FROM_EMAIL=noreply@yourdomain.com
```

Setup: [resend.com](https://resend.com)

### Payments (Stripe)

Add to Replit Secrets:
```
STRIPE_SECRET_KEY=sk_test_xxxxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx
```

Setup: [stripe.com](https://stripe.com)

### AI Features (OpenAI)

Add to Replit Secrets:
```
OPENAI_API_KEY=sk-proj-xxxxx
```

Setup: [platform.openai.com](https://platform.openai.com)

---

## 🏠 Self-Hosting

### Prerequisites

- Node.js 20+
- PostgreSQL 14+
- npm

### Setup

```bash
# 1. Clone
git clone <repo-url>
cd repo

# 2. Install
npm install

# 3. Database
# Create PostgreSQL database
# Copy connection string

# 4. Environment
cp .env.example .env
nano .env  # Add DATABASE_URL and secrets

# 5. Initialize
npm run db:push

# 6. Run
npm run dev  # Development
npm run build && npm start  # Production
```

Visit http://localhost:5000

### Environment Variables

**Required:**
```env
DATABASE_URL=postgresql://...
SESSION_SECRET=<32+ chars>
JWT_SECRET=<32+ chars>
```

**Optional:**
```env
RESEND_API_KEY=re_xxx
STRIPE_SECRET_KEY=sk_xxx
OPENAI_API_KEY=sk-proj-xxx
```

See `.env.example` for all options.

---

## 📖 Documentation

- [Architecture](./docs/ARCHITECTURE.md)
- [Contributing](./docs/CONTRIBUTING.md)
- [Design Patterns](./docs/DESIGN_PATTERNS.md)
- [Stripe Setup](./docs/STRIPE_SETUP.md)

---

## 🛠️ Development

```bash
npm run dev          # Start dev server
npm run check        # Type check
npm run build        # Build for production
npm run db:push      # Update database schema
```

---

## 🔐 Security

- Never commit `.env` file
- Use strong secrets (32+ characters)
- Rotate secrets regularly
- Enable HTTPS in production

---

## 📝 License

MIT

---

## 🆘 Support

- 📖 [Documentation](./docs/)
- 🐛 [Issues](https://github.com/yourusername/repo/issues)
- 💬 [Discussions](https://github.com/yourusername/repo/discussions)
```

**Step 2: Commit README**

```bash
git add README.md
git commit -m "docs: simplify README for Replit-first approach"
```

---

## Task 4: Create Database Setup Documentation

**Files:**
- Create: `docs/deployment/DATABASE_SETUP.md`

**Step 1: Write database documentation**

Create `docs/deployment/DATABASE_SETUP.md`:

```markdown
# Database Setup Guide

## Option 1: Neon (Recommended for Replit)

### Why Neon?
- ✅ Serverless PostgreSQL
- ✅ Free tier (0.5GB, perfect for getting started)
- ✅ Auto-scaling
- ✅ Built-in connection pooling
- ✅ SSL by default

### Setup Steps

1. **Create Account**
   - Go to https://neon.tech
   - Sign up with GitHub/Google/Email

2. **Create Project**
   - Click "Create Project"
   - Name: Your app name (e.g., "my-saas-app")
   - Region: Choose closest to your users
     - US: `us-east-2` (Ohio)
     - EU: `eu-central-1` (Frankfurt)
     - Asia: `ap-southeast-1` (Singapore)

3. **Get Connection String**
   - Click "Connection Details"
   - Copy "Connection string"
   - Format: `postgresql://user:password@host:5432/database?sslmode=require`

4. **Configure Application**

   **Replit:**
   - Click 🔒 Secrets
   - Add secret: `DATABASE_URL` = your connection string

   **Self-Hosted:**
   - Add to `.env`: `DATABASE_URL=your-connection-string`

5. **Initialize Schema**
   ```bash
   npm run db:push
   ```

### Connection String Format

```
postgresql://[user]:[password]@[host]:[port]/[database]?sslmode=require
```

**Example:**
```
postgresql://myuser:abc123@ep-cool-sound-123456.us-east-2.aws.neon.tech:5432/neondb?sslmode=require
```

**Important:** Always include `?sslmode=require` at the end.

### Free Tier Limits

- Storage: 0.5 GB
- Compute: 100 hours/month
- Projects: 10

Perfect for development and small apps!

### Scaling

Need more?
- **Pro:** $19/month - 10GB storage, unlimited compute
- **Scale:** $69/month - Custom resources

---

## Option 2: Local PostgreSQL (Development)

### Install PostgreSQL

**macOS (Homebrew):**
```bash
brew install postgresql@14
brew services start postgresql@14
```

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**Windows:**
Download from https://www.postgresql.org/download/windows/

### Create Database

```bash
# Login to PostgreSQL
psql postgres

# Create database
CREATE DATABASE myapp;

# Create user
CREATE USER myuser WITH PASSWORD 'mypassword';

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE myapp TO myuser;

# Exit
\q
```

### Connection String

```
postgresql://myuser:mypassword@localhost:5432/myapp
```

Add to `.env` as `DATABASE_URL`

---

## Option 3: Supabase

### Setup

1. Go to https://supabase.com
2. Create project
3. Get connection string:
   - Settings → Database
   - Connection string → URI
   - Copy connection string

4. **Important:** Use **Transaction** mode:
   ```
   postgresql://postgres:[password]@db.[project].supabase.co:5432/postgres?pgbouncer=true
   ```

Add `?pgbouncer=true` for connection pooling.

---

## Database Schema

The application uses Drizzle ORM. Schema is defined in `shared/schema.ts`.

### Tables Created

**Core:**
- `users` - User accounts
- `sessions` - Session storage
- `subscriptions` - Subscription data
- `usage` - Usage tracking

**Features:**
- `agent_sessions` - AI chat sessions
- `agent_messages` - Chat messages
- `token_usage` - AI token tracking

**Admin:**
- `invitations` - User invitations
- `app_settings` - Global settings
- `theme_history` - Theme configurations

**Auth:**
- `verification_tokens` - Email verification
- `password_reset_tokens` - Password resets

### Schema Updates

To update schema after modifying `shared/schema.ts`:

```bash
npm run db:push
```

This applies changes without migrations (development mode).

---

## Common Issues

### "Connection refused"
- Check database is running
- Verify host/port in connection string
- Check firewall settings

### "SSL required"
- Add `?sslmode=require` to connection string
- Neon always requires SSL

### "Authentication failed"
- Check username/password
- Verify database exists
- Check user has privileges

### "Too many connections"
- Use connection pooling
- For Neon: Built-in pooling
- For Supabase: Add `?pgbouncer=true`
- For local: Configure `max_connections` in postgresql.conf

---

## Backup & Restore

### Backup (pg_dump)

```bash
pg_dump $DATABASE_URL > backup.sql
```

### Restore

```bash
psql $DATABASE_URL < backup.sql
```

### Neon Backups

Neon automatically backs up your data:
- Continuous backups (point-in-time recovery)
- Retention: 7 days (Free), 30 days (Pro)
- Restore from dashboard

---

## Performance Tips

### Indexes

The schema includes indexes on frequently queried columns:
- User IDs, emails
- Session IDs
- Subscription foreign keys

### Connection Pooling

**Neon:** Built-in, no configuration needed

**Self-hosted:** Use PgBouncer
```bash
sudo apt install pgbouncer
```

### Query Optimization

Monitor slow queries in your dashboard:
- Neon: Monitoring tab
- Local: Enable `pg_stat_statements`

---

## Security

### Best Practices

✅ Use SSL/TLS (required for Neon)
✅ Strong passwords (16+ chars)
✅ Rotate credentials regularly
✅ Limit database user privileges
✅ Never commit connection strings to git

### Read-Only User (Optional)

For analytics/reporting:

```sql
CREATE USER readonly WITH PASSWORD 'secure_password';
GRANT CONNECT ON DATABASE myapp TO readonly;
GRANT USAGE ON SCHEMA public TO readonly;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO readonly;
```

---

## Monitoring

### Health Check

Application has built-in database health check:
```
GET /api/health/db
```

Returns:
```json
{
  "status": "healthy",
  "message": "Database connection OK"
}
```

### Monitoring Tools

**Free:**
- Neon dashboard (built-in)
- pgAdmin
- DBeaver

**Paid:**
- Datadog
- New Relic
- Grafana Cloud
```

**Step 2: Commit database documentation**

```bash
git add docs/deployment/DATABASE_SETUP.md
git commit -m "docs: add comprehensive database setup guide"
```

---

## Task 5: Update .env.example for Clarity

**Files:**
- Modify: `.env.example`

**Step 1: Simplify .env.example with clear sections**

Edit `.env.example`:

```bash
# ==================================
# REQUIRED - Core Configuration
# ==================================

# Database (Neon PostgreSQL recommended)
# Get from: https://neon.tech
DATABASE_URL=postgresql://username:password@host:5432/database?sslmode=require

# Security Secrets (Generate with: openssl rand -hex 32)
SESSION_SECRET=your-session-secret-key-minimum-32-characters-required
JWT_SECRET=your-jwt-secret-key-minimum-32-characters-required

# Authentication Provider
AUTH_PROVIDER=email

# Server
NODE_ENV=production
PORT=5000

# ==================================
# OPTIONAL - Email (Resend)
# ==================================
# Get from: https://resend.com
# Required for: Email verification, password reset, notifications

# RESEND_API_KEY=re_your_resend_api_key
# RESEND_FROM_EMAIL=noreply@yourdomain.com
# RESEND_FROM_NAME=Your App Name

# ==================================
# OPTIONAL - Payments (Stripe)
# ==================================
# Get from: https://stripe.com/dashboard
# Required for: Subscription billing

# STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
# STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
# STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
# STRIPE_PRICE_ID_PRO_MONTHLY=price_your_pro_monthly_price_id
# STRIPE_PRICE_ID_PRO_YEARLY=price_your_pro_yearly_price_id
# STRIPE_PRICE_ID_ULTRA_MONTHLY=price_your_ultra_monthly_price_id
# STRIPE_PRICE_ID_ULTRA_YEARLY=price_your_ultra_yearly_price_id

# ==================================
# OPTIONAL - AI Features (OpenAI)
# ==================================
# Get from: https://platform.openai.com
# Required for: AI Agent chat

# OPENAI_API_KEY=sk-proj-your_openai_api_key

# ==================================
# REPLIT ONLY - Auto-configured
# ==================================
# These are set automatically on Replit, don't change

# AUTH_PROVIDER=replit
# REPL_ID=your-repl-id
# ISSUER_URL=https://replit.com/oidc
```

**Step 2: Commit .env.example update**

```bash
git add .env.example
git commit -m "docs: simplify .env.example with clear sections"
```

---

## Task 6: Create Replit-Specific Quick Reference

**Files:**
- Create: `REPLIT_SETUP.md`

**Step 1: Create ultra-simple Replit guide**

Create `REPLIT_SETUP.md`:

```markdown
# Replit Setup - 2 Minute Guide

## Step 1: Import to Replit

1. Go to https://replit.com
2. Click "Create Repl" → "Import from GitHub"
3. Paste repo URL
4. Click "Import"

## Step 2: Get Database

1. Go to https://neon.tech
2. Sign up (free)
3. Click "Create Project"
4. Copy connection string (looks like: `postgresql://user:pass@host/db?sslmode=require`)

## Step 3: Generate Secrets

In Replit Shell tab, run:

```bash
openssl rand -hex 32
```

Run it **twice**, copy both values.

## Step 4: Add Secrets

Click 🔒 **Secrets** (Tools → Secrets)

Add these 3 secrets:

| Name | Value |
|------|-------|
| `DATABASE_URL` | Your Neon connection string |
| `SESSION_SECRET` | First generated value |
| `JWT_SECRET` | Second generated value |

## Step 5: Run

Click ▶ **Run**

**Done!** Wait 1 minute for setup.

Your app will be live at: `https://[your-repl-name].[your-username].repl.co`

---

## First Time Login

1. Click "Register" in your app
2. Create account
3. First user = automatic admin

---

## Optional: Add Features

### Email (for password reset, etc.)

Get API key from https://resend.com

Add secret:
- Name: `RESEND_API_KEY`
- Value: `re_xxxxx`

### Stripe (for billing)

Get keys from https://stripe.com

Add secrets:
- `STRIPE_SECRET_KEY`
- `STRIPE_PUBLISHABLE_KEY`

### OpenAI (for AI chat)

Get key from https://platform.openai.com

Add secret:
- `OPENAI_API_KEY`

---

## Troubleshooting

**"DATABASE_URL must be set"**
→ Add DATABASE_URL to Secrets

**"Database connection failed"**
→ Check connection string ends with `?sslmode=require`

**Build errors**
→ Click "Shell" → Run `npm install`

---

## Need Help?

- 📖 [Full README](./README.md)
- 📊 [Database Setup](./docs/deployment/DATABASE_SETUP.md)
- 🐛 [Report Issue](https://github.com/yourusername/repo/issues)
```

**Step 2: Commit Replit quick reference**

```bash
git add REPLIT_SETUP.md
git commit -m "docs: add ultra-simple Replit setup guide"
```

---

## Plan Complete!

### What Was Created:

**For Replit Users (Primary Focus):**
1. ✅ `scripts/replit-setup.sh` - Auto-setup on first run
2. ✅ `.replit` - Replit configuration
3. ✅ `.replit-agent-instructions.md` - Instructions for Replit Agent
4. ✅ `REPLIT_SETUP.md` - 2-minute setup guide
5. ✅ Simplified `README.md` - Replit-first approach

**For Self-Hosters:**
1. ✅ `docs/deployment/DATABASE_SETUP.md` - Complete database guide (Neon/Local/Supabase)
2. ✅ Updated `.env.example` - Clear sections & comments
3. ✅ Simple setup instructions in README

**What Happens on Replit:**

```
User imports from GitHub
   ↓
Clicks "Run"
   ↓
Auto-setup script checks secrets
   ↓
If missing → Shows clear instructions
   ↓
If present → Installs deps + sets up DB
   ↓
App starts automatically
   ↓
Ready to use!
```

**Recipient Experience:**

**Replit (Target):** 2 minutes
1. Import GitHub repo
2. Add 3 secrets (DATABASE_URL + 2 generated)
3. Click Run
4. Done!

**Self-Hosting:** ~10 minutes
1. Clone repo
2. Create database
3. Copy `.env.example` → `.env`
4. Run `npm install && npm run db:push && npm start`

Viel besser, oder? Fokussiert auf das Wesentliche! 🎯
