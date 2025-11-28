# NeonDB CLI Setup Guide

**Automatic database creation using Neon CLI (`neonctl`)**

This guide shows you how to automatically create a NeonDB database using the Neon CLI during setup.

---

## 🎯 Overview

Instead of manually creating a database in the Neon Console, you can use the **Neon CLI** to automatically:
- ✅ Create a new Neon project
- ✅ Get the connection string
- ✅ Configure your `.env` file
- ✅ Initialize the database schema

**Time saved:** 5-10 minutes per project setup!

---

## 📋 Prerequisites

1. **Neon Account** (free tier available)
   - Sign up at: [neon.tech](https://neon.tech)

2. **Neon API Key**
   - Get from: [Neon Console → API Keys](https://console.neon.tech/app/settings/api-keys)

---

## 🚀 Quick Start

### Option 1: Automatic Setup (Easiest)

```bash
# 1. Set your API key as environment variable
export NEON_API_KEY=neon_api_xxxxx  # Linux/macOS
set NEON_API_KEY=neon_api_xxxxx     # Windows CMD
$env:NEON_API_KEY="neon_api_xxxxx"  # Windows PowerShell

# 2. Run setup (postinstall hook auto-creates database)
npm install

# 3. Start developing
npm run dev
```

### Option 2: Manual Neon Setup Script

```bash
# Install dependencies first
npm install --ignore-scripts

# Run Neon setup manually
npm run setup:neon

# Start developing
npm run dev
```

### Option 3: Interactive Local Setup

```bash
# Run interactive setup
npm run setup

# Choose option 1: "Auto-create with Neon CLI"
# Enter your NEON_API_KEY when prompted
```

---

## 🔑 Getting Your Neon API Key

### Step 1: Log in to Neon Console

Visit: [console.neon.tech](https://console.neon.tech)

### Step 2: Navigate to API Keys

1. Click your profile (bottom left)
2. Select **Settings**
3. Go to **API Keys** tab

Or visit directly: [console.neon.tech/app/settings/api-keys](https://console.neon.tech/app/settings/api-keys)

### Step 3: Create New API Key

1. Click **Create API Key**
2. Give it a name: "Local Development" or "CI/CD"
3. Copy the key (starts with `neon_api_`)
4. Store securely (you won't see it again!)

### Step 4: Add to Environment

**Option A: Export as environment variable (recommended)**

```bash
# Linux/macOS (add to ~/.bashrc or ~/.zshrc for persistence)
export NEON_API_KEY=neon_api_xxxxx

# Windows CMD
set NEON_API_KEY=neon_api_xxxxx

# Windows PowerShell (add to $PROFILE for persistence)
$env:NEON_API_KEY="neon_api_xxxxx"
```

**Option B: Add to .env file (not recommended for security)**

```bash
# .env
NEON_API_KEY=neon_api_xxxxx
```

⚠️ **Security Warning:** Never commit `.env` to Git! The API key gives full access to your Neon account.

---

## 🛠️ Manual Installation of Neon CLI

If you want to use `neonctl` manually:

```bash
# Install globally
npm install -g neonctl

# Verify installation
neonctl --version

# Authenticate
export NEON_API_KEY=neon_api_xxxxx
neonctl projects list

# Create project manually
neonctl projects create --name my-saas-app

# Get connection string
neonctl connection-string --project-id <project-id>
```

---

## 📖 How It Works

### Automatic Setup Flow

```
1. npm install
   ↓
2. postinstall hook runs
   ↓
3. Checks for .env file
   ↓
4. If NEON_API_KEY exists:
   ├── Installs neonctl (if needed)
   ├── Creates Neon project
   ├── Gets connection string
   ├── Saves to .env
   └── Runs db:push
   ↓
5. Setup complete!
```

### What Gets Created

- **Neon Project:** `saas-boilerplate-{timestamp}`
- **Database:** Default database in new project
- **Region:** Closest to your location (auto-detected)
- **Compute:** Smallest available (upgradeable later)

---

## 🔍 Verifying Setup

After setup completes:

```bash
# 1. Check .env file
cat .env | grep DATABASE_URL
# Should show: DATABASE_URL=postgresql://...neon.tech/...

# 2. Test database connection
npm run db:push

# 3. Start application
npm run dev

# 4. Visit health endpoint
curl http://localhost:5000/health
# Should return: {"status":"healthy","database":"connected"}
```

---

## 🚨 Troubleshooting

### "Invalid API Key"

**Problem:** Authentication failed

**Solutions:**
- Verify key at [console.neon.tech/app/settings/api-keys](https://console.neon.tech/app/settings/api-keys)
- Check for typos or extra spaces
- Ensure key starts with `neon_api_`
- Try regenerating the key

### "neonctl command not found"

**Problem:** Neon CLI not installed

**Solutions:**
```bash
# Manual installation
npm install -g neonctl

# Or use npx (no installation needed)
npx neonctl projects list
```

### "Project creation failed"

**Problem:** Neon API error or rate limit

**Solutions:**
- Check Neon Console for existing projects (free tier limit: 1 project)
- Wait a few minutes (rate limiting)
- Verify account is active
- Try creating project manually in Console

### "Failed to get connection string"

**Problem:** Project created but connection string not retrieved

**Solutions:**
```bash
# List your projects
neonctl projects list

# Get connection string manually
neonctl connection-string --project-id <your-project-id>

# Add to .env manually
echo 'DATABASE_URL="<connection-string>"' >> .env
```

### "Database connection failed"

**Problem:** Invalid connection string or firewall

**Solutions:**
- Verify `DATABASE_URL` format: `postgresql://user:pass@host/db?sslmode=require`
- Check Neon project status in Console
- Ensure `?sslmode=require` is present (required by Neon)
- Test connection:
  ```bash
  # Using psql
  psql "$DATABASE_URL" -c "SELECT 1"
  ```

---

## 🔒 Security Best Practices

### DO ✅

- ✅ Use environment variables for API keys
- ✅ Add `.env` to `.gitignore`
- ✅ Use separate API keys for dev/staging/prod
- ✅ Rotate keys periodically
- ✅ Revoke unused keys immediately
- ✅ Use read-only keys for CI/CD when possible

### DON'T ❌

- ❌ Commit `.env` to Git
- ❌ Share API keys in chat/email
- ❌ Use production keys in development
- ❌ Store keys in plain text files
- ❌ Give API keys to external services without vetting

---

## 🎛️ Advanced Usage

### CI/CD Integration

For GitHub Actions, GitLab CI, etc:

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'

      - name: Create Database
        env:
          NEON_API_KEY: ${{ secrets.NEON_API_KEY }}
        run: |
          npm install
          npm run setup:neon

      - name: Run Tests
        run: npm test

      - name: Deploy
        run: npm run deploy
```

### Multiple Environments

Create separate projects for each environment:

```bash
# Development
export NEON_API_KEY=neon_api_dev_xxx
npm run setup:neon

# Staging
export NEON_API_KEY=neon_api_staging_xxx
npm run setup:neon

# Production
export NEON_API_KEY=neon_api_prod_xxx
npm run setup:neon
```

### Custom Project Names

Edit `scripts/neon-setup.js` to customize project naming:

```javascript
// Line ~105
const projectName = `my-app-${process.env.NODE_ENV}-${timestamp}`;
```

---

## 📊 Neon Free Tier Limits

As of 2025:
- **Projects:** 1 project
- **Databases:** Unlimited per project
- **Branches:** Unlimited
- **Compute:** 0.25 vCPU, 1 GB RAM
- **Storage:** 3 GB
- **Active time:** 100 hours/month

**Need more?** Upgrade to [Pro Plan](https://neon.tech/pricing) for unlimited projects.

---

## 🆚 Comparison: Manual vs CLI Setup

| Aspect | Manual Setup | CLI Setup |
|--------|-------------|-----------|
| **Time** | 5-10 minutes | < 1 minute |
| **Steps** | 8-10 clicks + copy/paste | 1 command |
| **Errors** | Copy/paste typos common | Automated, fewer errors |
| **Reproducible** | No (manual each time) | Yes (scriptable) |
| **CI/CD** | Difficult | Easy |
| **Team Onboarding** | Requires documentation | Self-service |

**Recommendation:** Use CLI setup for all new projects!

---

## 🔗 Related Documentation

- [Database Setup Guide](DATABASE_SETUP.md) - All database options
- [Production Checklist](PRODUCTION_CHECKLIST.md) - Pre-launch checklist
- [Replit Setup](../getting-started/REPLIT_SETUP.md) - Deploy to Replit

---

## 🆘 Need Help?

- 📖 **Neon Documentation:** [neon.tech/docs](https://neon.tech/docs)
- 💬 **Neon Community:** [discord.gg/neon](https://discord.gg/neon)
- 🐛 **Report Issues:** [GitHub Issues](https://github.com/your-repo/issues)

---

**Made with ❤️ by NoCodeReviews**

*Automatic database setup makes development faster!* 🚀
