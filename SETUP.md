# 🚀 Setup Guide - NoCodeReviews SaaS Boilerplate

**Welcome!** This guide will help you set up the project in less than 5 minutes.

## ⚡ Quick Start (Fastest Way)

```bash
# Clone the repository
git clone <your-repo-url>
cd NoCodeReviews-SaaS-Boilerplate

# Install dependencies (automatically runs setup)
npm install

# Start development server
npm run dev
```

That's it! The setup script will guide you through configuration.

---

## 📋 Setup Options

### Option 1: Automatic Setup with NeonDB CLI (Recommended)

**Prerequisites:**
- Create a free account at [neon.tech](https://neon.tech)
- Get your API key from [Neon Console](https://console.neon.tech/app/settings/api-keys)

**Steps:**
```bash
# 1. Add your Neon API key to environment
export NEON_API_KEY=neon_api_xxxxx  # Linux/macOS
set NEON_API_KEY=neon_api_xxxxx     # Windows CMD
$env:NEON_API_KEY="neon_api_xxxxx"  # Windows PowerShell

# 2. Install (auto-creates database)
npm install

# 3. Start developing
npm run dev
```

**What happens automatically:**
- ✅ Creates NeonDB project with unique name
- ✅ Retrieves connection string
- ✅ Generates secure secrets (SESSION_SECRET, JWT_SECRET)
- ✅ Creates `.env` file with all configuration
- ✅ Initializes database schema
- ✅ Validates setup with health checks

### Option 2: Manual Database URL (Traditional)

**If you prefer to create the database manually:**

```bash
# 1. Install dependencies
npm install

# 2. When prompted, enter your DATABASE_URL
# Example: postgres://user:pass@host.neon.tech/dbname

# 3. Start developing
npm run dev
```

### Option 3: Replit Deployment (Cloud IDE)

**Easiest deployment - no local setup needed!**

See detailed guide: [docs/getting-started/REPLIT_SETUP.md](docs/getting-started/REPLIT_SETUP.md)

**Quick steps:**
1. Fork this repository to Replit
2. Add `DATABASE_URL` secret in Replit Secrets
3. Click "Run" - setup runs automatically!

---

## 🗂️ Detailed Documentation

### Getting Started
- 📖 [Replit 5-Minute Setup](docs/getting-started/REPLIT_SETUP.md) - Deploy to Replit in 5 minutes
- 📖 [Local Development Setup](docs/getting-started/README.md) - Complete local setup guide

### Database Setup
- 📖 [Database Setup Guide](docs/deployment/DATABASE_SETUP.md) - Neon, Supabase, Local PostgreSQL
- 📖 [NeonDB CLI Setup](docs/deployment/NEONDB_CLI_SETUP.md) - Automated NeonDB setup
- 📖 [Supabase Setup](docs/deployment/SUPABASE_SETUP.md) - Alternative with built-in auth

### Architecture & Development
- 📖 [Architecture Overview](docs/ARCHITECTURE.md) - Core principles and design decisions
- 📖 [Contributing Guide](docs/development/CONTRIBUTING.md) - How to add features
- 📖 [Design Patterns](docs/DESIGN_PATTERNS.md) - Required patterns with examples

### For AI Agents
- 🤖 [Claude Code Guide](.claude/CLAUDE.md) - Comprehensive guide for AI agents
- 📖 [Session Start Guide](docs/plans/SESSION_START_GUIDE.md) - How to resume work

---

## 🛠️ Manual Setup Scripts

If you want to run setup manually:

```bash
# Linux/macOS
npm run setup

# Windows
npm run setup:windows

# Just NeonDB creation (if you have API key)
npm run setup:neon

# Check TypeScript errors
npm run check

# Push database schema changes
npm run db:push
```

---

## 🔐 Environment Variables

All required environment variables are documented in [.env.example](.env.example).

**Minimum required:**
- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Auto-generated if not provided
- `JWT_SECRET` - Auto-generated if not provided

**Optional (for full features):**
- `STRIPE_SECRET_KEY` - For billing features
- `RESEND_API_KEY` - For email service
- `OPENAI_API_KEY` - For AI features
- `NEON_API_KEY` - For automatic database setup

---

## ✅ Verify Setup

After setup completes, verify everything works:

```bash
# Start development server
npm run dev

# Open browser
http://localhost:5000

# Check health endpoint
curl http://localhost:5000/health
```

**Expected response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-01-24T12:00:00.000Z",
  "database": "connected"
}
```

---

## 🚨 Troubleshooting

### Setup Fails with "DATABASE_URL not found"

**Solution:** Add DATABASE_URL to your environment or .env file

```bash
# Option A: Export to environment
export DATABASE_URL="postgres://..."

# Option B: Create .env file manually
echo 'DATABASE_URL="postgres://..."' > .env
```

### "NEON_API_KEY invalid"

**Solution:**
1. Verify your API key at [Neon Console](https://console.neon.tech/app/settings/api-keys)
2. Ensure key starts with `neon_api_`
3. Check for typos or extra spaces

### "npm run dev" fails

**Solution:**
```bash
# Re-run setup
npm run setup

# Check TypeScript errors
npm run check

# Verify database connection
npm run db:push
```

### Port 5000 already in use

**Solution:**
```bash
# Change port in .env
echo 'PORT=3000' >> .env

# Or kill the process using port 5000
# Linux/macOS: lsof -ti:5000 | xargs kill
# Windows: netstat -ano | findstr :5000
```

For more troubleshooting, see: [docs/deployment/PRODUCTION_CHECKLIST.md](docs/deployment/PRODUCTION_CHECKLIST.md)

---

## 🎯 Next Steps

After setup completes:

1. **Register First User** → Automatically becomes admin
2. **Explore Admin Dashboard** → `/admin`
3. **Configure Theme** → Admin > Theme Customization
4. **Set Up Billing** → [Stripe Setup Guide](docs/features/stripe/STRIPE_SETUP.md)
5. **Add Features** → [Contributing Guide](docs/development/CONTRIBUTING.md)

---

## 📞 Need Help?

- 📚 **Full Documentation**: [docs/README.md](docs/README.md)
- 🤖 **AI Agent Guide**: [.claude/CLAUDE.md](.claude/CLAUDE.md)
- 🐛 **Report Issues**: [GitHub Issues](https://github.com/your-repo/issues)
- 💬 **Discussions**: [GitHub Discussions](https://github.com/your-repo/discussions)

---

**Made with ❤️ by NoCodeReviews**

*Ready to build your SaaS? Let's go!* 🚀
