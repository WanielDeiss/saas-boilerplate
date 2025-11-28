# Enhanced Auto-Setup Script Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Enhance the existing Replit auto-setup script with automatic secret generation, better error handling, and improved user experience.

**Architecture:** Build upon existing `scripts/replit-setup.sh` to add self-configuring capabilities - automatically generate secrets if missing, provide better guidance, and create a seamless first-run experience.

**Tech Stack:** Bash scripting, Node.js for secret generation, dotenv for local development support

---

## Context

**Current State:**
- ✅ `scripts/replit-setup.sh` exists and checks for required secrets
- ✅ `.replit` configuration runs the setup script
- ❌ Users must manually generate SESSION_SECRET and JWT_SECRET
- ❌ No local development auto-setup
- ❌ Limited error recovery guidance
- ❌ No health check after setup

**Target State:**
- ✅ Automatic secret generation with user confirmation
- ✅ Local development support (`.env` file creation)
- ✅ Better error messages with actionable steps
- ✅ Post-setup health check
- ✅ Graceful handling of partial configurations

---

## Task 1: Add Secret Generation Helper

**Files:**
- Create: `scripts/generate-secret.js`
- Modify: `scripts/replit-setup.sh`

**Step 1: Create Node.js secret generator**

Create `scripts/generate-secret.js`:

```javascript
#!/usr/bin/env node

/**
 * Generate a cryptographically secure random secret
 * Used by setup scripts for SESSION_SECRET and JWT_SECRET
 */

const crypto = require('crypto');

// Generate 32 bytes (256 bits) and convert to hex (64 characters)
const secret = crypto.randomBytes(32).toString('hex');

console.log(secret);
```

**Expected output:** 64-character hex string like `a7f3e8b9c2d1f5e4a3b7c8d9e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0`

**Step 2: Make script executable**

```bash
chmod +x scripts/generate-secret.js
```

**Step 3: Test secret generation**

```bash
node scripts/generate-secret.js
```

**Expected:** Prints a unique 64-character hex string each time

**Step 4: Commit secret generator**

```bash
git add scripts/generate-secret.js
git commit -m "feat: add cryptographic secret generator script"
```

---

## Task 2: Enhance Replit Setup Script

**Files:**
- Modify: `scripts/replit-setup.sh`

**Step 1: Add automatic secret generation**

Replace the secrets checking section (lines 22-43) with enhanced version:

```bash
# Check required secrets
MISSING_SECRETS=0
AUTO_GENERATED=0

if [ -z "$DATABASE_URL" ]; then
    echo "❌ DATABASE_URL is not set"
    MISSING_SECRETS=1
else
    echo "✅ DATABASE_URL configured"
fi

if [ -z "$SESSION_SECRET" ]; then
    echo "⚠️  SESSION_SECRET not set - generating automatically..."
    export SESSION_SECRET=$(node scripts/generate-secret.js)
    echo "✅ SESSION_SECRET generated (will be saved after database setup)"
    AUTO_GENERATED=1
else
    echo "✅ SESSION_SECRET configured"
fi

if [ -z "$JWT_SECRET" ]; then
    echo "⚠️  JWT_SECRET not set - generating automatically..."
    export JWT_SECRET=$(node scripts/generate-secret.js)
    echo "✅ JWT_SECRET generated (will be saved after database setup)"
    AUTO_GENERATED=1
else
    echo "✅ JWT_SECRET configured"
fi
```

**Step 2: Add auto-generated secrets notice**

After the secrets check, add before the DATABASE_URL check:

```bash
if [ $AUTO_GENERATED -eq 1 ]; then
    echo ""
    echo "ℹ️  Auto-generated secrets for this session"
    echo "   These will work for development but won't persist"
    echo "   Add them to Replit Secrets for permanent storage:"
    echo ""
    echo "   SESSION_SECRET=$SESSION_SECRET"
    echo "   JWT_SECRET=$JWT_SECRET"
    echo ""
fi
```

**Step 3: Update error message for DATABASE_URL**

Replace the DATABASE_URL error section:

```bash
if [ $MISSING_SECRETS -eq 1 ]; then
    echo "⚠️  CRITICAL: DATABASE_URL REQUIRED"
    echo ""
    echo "Setup Steps:"
    echo ""
    echo "1. Create a FREE Neon database:"
    echo "   → Visit: https://neon.tech"
    echo "   → Click 'Create Project'"
    echo "   → Copy connection string"
    echo ""
    echo "2. Add DATABASE_URL to Replit Secrets:"
    echo "   → Click 🔒 Secrets tab (Tools → Secrets)"
    echo "   → Add: DATABASE_URL = <your-neon-connection-string>"
    echo ""
    echo "3. Optional - Add persistent secrets (recommended):"
    echo "   → SESSION_SECRET = $(node scripts/generate-secret.js)"
    echo "   → JWT_SECRET = $(node scripts/generate-secret.js)"
    echo ""
    echo "4. Click 'Run' again"
    echo ""
    echo "📖 Detailed guide: See REPLIT_SETUP.md"
    exit 1
fi
```

**Step 4: Add post-setup health check**

Before the final `npm start`, add:

```bash
echo "🔍 Running health check..."
echo ""

# Start server in background for health check
npm start &
SERVER_PID=$!

# Wait for server to start (max 30 seconds)
echo "Waiting for server to start..."
COUNTER=0
until curl -s http://localhost:5000/api/health > /dev/null 2>&1; do
    sleep 1
    COUNTER=$((COUNTER + 1))
    if [ $COUNTER -gt 30 ]; then
        echo "❌ Health check timeout - server may not be responding"
        echo "📖 Check logs above for errors"
        kill $SERVER_PID 2>/dev/null
        exit 1
    fi
done

echo "✅ Server is healthy!"
echo ""

# Stop the background server - we'll start it properly
kill $SERVER_PID 2>/dev/null
wait $SERVER_PID 2>/dev/null

echo "🎉 Setup complete! Starting application..."
echo ""
echo "🌐 Your app will be available at:"
echo "   https://${REPL_SLUG}.${REPL_OWNER}.repl.co"
echo ""
```

**Step 5: Test enhanced setup script**

```bash
# Simulate fresh install
rm -f .replit-setup-complete

# Unset secrets to test auto-generation
unset SESSION_SECRET
unset JWT_SECRET

# Run setup (will fail on DATABASE_URL but should generate secrets)
bash scripts/replit-setup.sh
```

**Expected output:**
- ✅ Generates SESSION_SECRET and JWT_SECRET
- ✅ Shows clear DATABASE_URL setup instructions
- ✅ Displays auto-generated secrets for user to save

**Step 6: Commit enhanced setup script**

```bash
git add scripts/replit-setup.sh
git commit -m "feat: add automatic secret generation to Replit setup

- Auto-generates SESSION_SECRET and JWT_SECRET if missing
- Provides clear setup instructions for DATABASE_URL
- Adds post-setup health check
- Displays connection info after successful setup"
```

---

## Task 3: Create Local Development Auto-Setup

**Files:**
- Create: `scripts/local-setup.sh`
- Modify: `package.json`

**Step 1: Create local setup script**

Create `scripts/local-setup.sh`:

```bash
#!/bin/bash

echo "🚀 NoCodeReviews SaaS - Local Development Setup"
echo "=============================================="
echo ""

# Check if .env already exists
if [ -f ".env" ]; then
    echo "✅ .env file already exists"
    echo ""
    read -p "Do you want to regenerate secrets? (y/N): " REGENERATE
    if [[ ! $REGENERATE =~ ^[Yy]$ ]]; then
        echo "Using existing .env file"
        echo ""
        npm install
        echo ""
        echo "🗄️  Setting up database..."
        npm run db:push
        echo ""
        echo "✅ Setup complete! Run: npm run dev"
        exit 0
    fi
fi

echo "📝 Creating .env file from template..."
cp .env.example .env

echo ""
echo "🔐 Generating secure secrets..."
SESSION_SECRET=$(node scripts/generate-secret.js)
JWT_SECRET=$(node scripts/generate-secret.js)

# Update .env file with generated secrets
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    sed -i '' "s/SESSION_SECRET=.*/SESSION_SECRET=$SESSION_SECRET/" .env
    sed -i '' "s/JWT_SECRET=.*/JWT_SECRET=$JWT_SECRET/" .env
else
    # Linux
    sed -i "s/SESSION_SECRET=.*/SESSION_SECRET=$SESSION_SECRET/" .env
    sed -i "s/JWT_SECRET=.*/JWT_SECRET=$JWT_SECRET/" .env
fi

echo "✅ Generated SESSION_SECRET"
echo "✅ Generated JWT_SECRET"
echo ""

# Check for DATABASE_URL
if grep -q "^DATABASE_URL=postgresql://" .env; then
    echo "⚠️  DATABASE_URL needs configuration"
    echo ""
    echo "Options:"
    echo ""
    echo "1. Use Neon (Recommended - Free Tier):"
    echo "   → Visit: https://neon.tech"
    echo "   → Create project and copy connection string"
    echo ""
    echo "2. Use Local PostgreSQL:"
    echo "   → Install PostgreSQL"
    echo "   → Create database: createdb myapp"
    echo "   → Connection string: postgresql://localhost:5432/myapp"
    echo ""
    echo "3. Use Supabase:"
    echo "   → Visit: https://supabase.com"
    echo "   → Create project and copy connection string"
    echo ""
    read -p "Enter your DATABASE_URL: " DATABASE_URL_INPUT

    if [ -n "$DATABASE_URL_INPUT" ]; then
        if [[ "$OSTYPE" == "darwin"* ]]; then
            sed -i '' "s|^DATABASE_URL=.*|DATABASE_URL=$DATABASE_URL_INPUT|" .env
        else
            sed -i "s|^DATABASE_URL=.*|DATABASE_URL=$DATABASE_URL_INPUT|" .env
        fi
        echo "✅ DATABASE_URL configured"
    else
        echo "⚠️  DATABASE_URL not set - you'll need to edit .env manually"
    fi
fi

echo ""
echo "📦 Installing dependencies..."
npm install

echo ""
echo "🗄️  Setting up database..."
npm run db:push

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Database setup complete!"
    echo ""
    echo "🎉 Setup successful!"
    echo ""
    echo "Next steps:"
    echo "  1. Review .env file and add optional API keys (Stripe, Resend, OpenAI)"
    echo "  2. Start development: npm run dev"
    echo "  3. Visit: http://localhost:5000"
    echo ""
else
    echo ""
    echo "❌ Database setup failed"
    echo "   → Check DATABASE_URL in .env file"
    echo "   → Ensure database is accessible"
    echo "   → Try: npm run db:push"
    echo ""
    exit 1
fi
```

**Step 2: Make local setup script executable**

```bash
chmod +x scripts/local-setup.sh
```

**Step 3: Add npm script for local setup**

In `package.json`, add to the `scripts` section:

```json
{
  "scripts": {
    "setup": "bash scripts/local-setup.sh",
    "setup:local": "bash scripts/local-setup.sh"
  }
}
```

**Step 4: Test local setup script**

```bash
# Backup existing .env if present
mv .env .env.backup

# Run local setup
npm run setup
```

**Expected:**
- ✅ Creates .env from .env.example
- ✅ Generates SESSION_SECRET and JWT_SECRET
- ✅ Prompts for DATABASE_URL
- ✅ Runs npm install
- ✅ Runs database migrations

**Step 5: Restore .env backup if needed**

```bash
# If you had an existing .env
mv .env.backup .env
```

**Step 6: Commit local setup script**

```bash
git add scripts/local-setup.sh package.json
git commit -m "feat: add local development auto-setup script

- Creates .env from template
- Auto-generates secrets
- Interactive DATABASE_URL configuration
- Runs npm install and db:push
- Available as: npm run setup"
```

---

## Task 4: Create Health Check Endpoint

**Files:**
- Create: `server/features/health/health.routes.ts`
- Create: `server/features/health/health.handlers.ts`
- Modify: `server/routes.ts`

**Step 1: Create health check handler**

Create `server/features/health/health.handlers.ts`:

```typescript
import { Request, Response } from 'express';
import { db } from '../../db';

/**
 * Health check endpoint
 * Verifies application and database connectivity
 */
export async function healthCheck(req: Request, res: Response) {
  try {
    // Test database connection
    await db.execute`SELECT 1`;

    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: 'connected',
      uptime: process.uptime(),
    });
  } catch (error: any) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      database: 'disconnected',
      error: error.message,
    });
  }
}

/**
 * Simple ping endpoint
 */
export function ping(req: Request, res: Response) {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
}
```

**Step 2: Create health check routes**

Create `server/features/health/health.routes.ts`:

```typescript
import { Router } from 'express';
import * as handlers from './health.handlers';

export const healthRouter = Router();

// Full health check with database connectivity
healthRouter.get('/health', handlers.healthCheck);

// Simple ping (no database check)
healthRouter.get('/ping', handlers.ping);
```

**Step 3: Register health routes**

In `server/routes.ts`, add health routes before other routes:

```typescript
import { healthRouter } from './features/health/health.routes';

export function registerRoutes(app: Express) {
  // Health check endpoints (no auth required)
  app.use('/api', healthRouter);

  // ... rest of routes
}
```

**Step 4: Test health check endpoints**

```bash
# Start server
npm run dev

# In another terminal, test health check
curl http://localhost:5000/api/health

# Expected response:
# {
#   "status": "healthy",
#   "timestamp": "2025-01-24T...",
#   "database": "connected",
#   "uptime": 123.456
# }

# Test ping
curl http://localhost:5000/api/ping

# Expected response:
# {
#   "status": "ok",
#   "timestamp": "2025-01-24T..."
# }
```

**Step 5: Add TypeScript compilation check**

```bash
npm run check
```

**Expected:** No TypeScript errors

**Step 6: Commit health check endpoints**

```bash
git add server/features/health/ server/routes.ts
git commit -m "feat: add health check and ping endpoints

- GET /api/health - full health check with database test
- GET /api/ping - simple ping without database check
- Used by setup scripts for verification"
```

---

## Task 5: Add Visual Feedback Improvements

**Files:**
- Modify: `scripts/replit-setup.sh`
- Modify: `scripts/local-setup.sh`

**Step 1: Add progress indicators to Replit setup**

Add after the `echo "📦 Installing dependencies..."` line in `scripts/replit-setup.sh`:

```bash
echo "📦 Installing dependencies..."
npm install --silent 2>&1 | grep -v "deprecated" || echo "   ... installation in progress"
```

**Step 2: Add spinner function (optional enhancement)**

At the top of both setup scripts, add:

```bash
#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Simple progress indicator
show_progress() {
    local duration=$1
    local message=$2
    echo -n "$message"
    for i in $(seq 1 $duration); do
        echo -n "."
        sleep 1
    done
    echo " done"
}
```

**Step 3: Use colors in output**

Replace hardcoded emoji indicators with colored versions:

```bash
# Replace:
echo "✅ DATABASE_URL configured"

# With:
echo -e "${GREEN}✅ DATABASE_URL configured${NC}"

# Replace:
echo "❌ DATABASE_URL is not set"

# With:
echo -e "${RED}❌ DATABASE_URL is not set${NC}"
```

**Step 4: Test colored output**

```bash
bash scripts/replit-setup.sh
```

**Expected:** Colored output with progress indicators

**Step 5: Commit visual improvements**

```bash
git add scripts/replit-setup.sh scripts/local-setup.sh
git commit -m "style: add colors and progress indicators to setup scripts

- Add color coding for success/error/warning messages
- Improve visual feedback during installation
- Add progress indicators for long-running operations"
```

---

## Task 6: Create Setup Documentation

**Files:**
- Create: `docs/setup/AUTO_SETUP_GUIDE.md`
- Modify: `README.md`

**Step 1: Create comprehensive setup guide**

Create `docs/setup/AUTO_SETUP_GUIDE.md`:

```markdown
# Auto-Setup Guide

## Overview

This boilerplate includes automatic setup scripts for both Replit and local development environments.

## Replit Auto-Setup

### What It Does

The Replit auto-setup script (`scripts/replit-setup.sh`) automatically:

1. ✅ Checks for required environment variables
2. ✅ Auto-generates SESSION_SECRET and JWT_SECRET if missing
3. ✅ Installs npm dependencies
4. ✅ Initializes database schema
5. ✅ Performs health check
6. ✅ Starts the application

### First-Time Setup

1. **Import to Replit:**
   ```
   Replit → Create Repl → Import from GitHub → <repo-url>
   ```

2. **Get Database Connection:**
   - Visit [neon.tech](https://neon.tech)
   - Create free project
   - Copy connection string

3. **Add Required Secret:**
   - In Replit: Tools → Secrets (🔒)
   - Add: `DATABASE_URL` = your connection string

4. **Run:**
   ```
   Click ▶ Run button
   ```

The script will:
- Auto-generate SESSION_SECRET and JWT_SECRET
- Set up your database
- Start the application

**Optional:** Save auto-generated secrets to Replit Secrets for persistence.

### Configuration

**Required:**
- `DATABASE_URL` - PostgreSQL connection string

**Auto-Generated (optional to persist):**
- `SESSION_SECRET` - Session encryption key
- `JWT_SECRET` - JWT token signing key

**Optional Services:**
- `RESEND_API_KEY` - Email service
- `STRIPE_SECRET_KEY` - Payment processing
- `OPENAI_API_KEY` - AI features

### Troubleshooting

**"DATABASE_URL must be set"**
→ Add DATABASE_URL to Replit Secrets

**"Database setup failed"**
→ Check connection string ends with `?sslmode=require`

**"Health check timeout"**
→ Check database connectivity and server logs

---

## Local Development Setup

### What It Does

The local setup script (`scripts/local-setup.sh`) automatically:

1. ✅ Creates `.env` file from template
2. ✅ Generates secure random secrets
3. ✅ Prompts for DATABASE_URL
4. ✅ Installs dependencies
5. ✅ Initializes database

### First-Time Setup

1. **Clone Repository:**
   ```bash
   git clone <repo-url>
   cd <repo-name>
   ```

2. **Run Setup Script:**
   ```bash
   npm run setup
   ```

3. **Follow Prompts:**
   - Enter your DATABASE_URL when prompted
   - Or skip and edit `.env` file manually

4. **Start Development:**
   ```bash
   npm run dev
   ```

### Manual Setup (Alternative)

If you prefer manual setup:

```bash
# 1. Copy template
cp .env.example .env

# 2. Generate secrets
node scripts/generate-secret.js  # Use for SESSION_SECRET
node scripts/generate-secret.js  # Use for JWT_SECRET

# 3. Edit .env and add:
#    - DATABASE_URL
#    - SESSION_SECRET (from step 2)
#    - JWT_SECRET (from step 2)

# 4. Install and initialize
npm install
npm run db:push

# 5. Start
npm run dev
```

### Database Options

**Neon (Recommended):**
- Free tier available
- Serverless PostgreSQL
- Connection: `postgresql://user:pass@host:5432/db?sslmode=require`

**Local PostgreSQL:**
```bash
# Install PostgreSQL
brew install postgresql  # macOS
apt install postgresql   # Ubuntu

# Create database
createdb myapp

# Connection string
DATABASE_URL=postgresql://localhost:5432/myapp
```

**Supabase:**
- Sign up at [supabase.com](https://supabase.com)
- Get connection string from project settings
- Add `?pgbouncer=true` for pooling

---

## Secret Generation

### Automatic Generation

Both setup scripts automatically generate:
- `SESSION_SECRET` (64 characters, cryptographically secure)
- `JWT_SECRET` (64 characters, cryptographically secure)

### Manual Generation

Generate secrets manually:

```bash
# Using Node.js
node scripts/generate-secret.js

# Using OpenSSL
openssl rand -hex 32

# Using Python
python -c "import secrets; print(secrets.token_hex(32))"
```

### Security Best Practices

✅ **DO:**
- Use auto-generated secrets
- Keep secrets at least 32 characters
- Store secrets securely (environment variables, not code)
- Rotate secrets regularly (every 90 days)

❌ **DON'T:**
- Use predictable values (e.g., "secret", "password123")
- Commit secrets to git
- Share secrets via insecure channels
- Reuse secrets across environments

---

## Health Check Endpoints

The application includes health check endpoints used by setup scripts:

**Full Health Check:**
```bash
curl http://localhost:5000/api/health
```

Response:
```json
{
  "status": "healthy",
  "timestamp": "2025-01-24T12:00:00.000Z",
  "database": "connected",
  "uptime": 123.456
}
```

**Simple Ping:**
```bash
curl http://localhost:5000/api/ping
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2025-01-24T12:00:00.000Z"
}
```

Use these for:
- Monitoring
- Load balancer health checks
- CI/CD pipeline verification

---

## Advanced Configuration

### Skip Auto-Setup (Replit)

To skip auto-setup and go straight to running:

```bash
touch .replit-setup-complete
```

Then click Run.

### Re-run Setup

**Replit:**
```bash
rm .replit-setup-complete
```
Click Run again.

**Local:**
```bash
rm .env
npm run setup
```

### Custom Setup

For custom setup logic, modify:
- Replit: `scripts/replit-setup.sh`
- Local: `scripts/local-setup.sh`

---

## Scripts Reference

| Script | Purpose | Usage |
|--------|---------|-------|
| `generate-secret.js` | Generate secure random secret | `node scripts/generate-secret.js` |
| `replit-setup.sh` | Replit auto-setup | Runs automatically on Replit |
| `local-setup.sh` | Local development setup | `npm run setup` |

---

## Support

**Issues:**
- GitHub Issues: Report problems
- Discussions: Ask questions

**Documentation:**
- [Database Setup](../deployment/DATABASE_SETUP.md)
- [Architecture](../ARCHITECTURE.md)
- [Contributing](../development/CONTRIBUTING.md)
```

**Step 2: Update main README with setup links**

In `README.md`, update the Quick Start section:

```markdown
## 🚀 Quick Start

### Option 1: Replit (Fastest - 2 Minutes)

[![Deploy to Replit](https://replit.com/badge)](https://replit.com/github/<your-repo>)

**Auto-setup handles everything:**
1. Click badge above or import from GitHub
2. Add DATABASE_URL to Secrets (get from [neon.tech](https://neon.tech))
3. Click Run ▶

**Done!** Secrets auto-generated, database initialized, app running.

→ [Detailed Replit Guide](docs/setup/AUTO_SETUP_GUIDE.md#replit-auto-setup)

### Option 2: Local Development

```bash
git clone <repo-url>
cd <repo-name>
npm run setup  # Interactive setup with auto-generated secrets
npm run dev    # Start development server
```

Visit `http://localhost:5000`

→ [Detailed Local Guide](docs/setup/AUTO_SETUP_GUIDE.md#local-development-setup)
```

**Step 3: Commit documentation**

```bash
git add docs/setup/AUTO_SETUP_GUIDE.md README.md
git commit -m "docs: add comprehensive auto-setup documentation

- Complete guide for Replit and local setup
- Secret generation best practices
- Health check endpoint documentation
- Troubleshooting common issues"
```

---

## Task 7: Add .gitignore Entry for Setup Marker

**Files:**
- Modify: `.gitignore`

**Step 1: Add setup completion marker to .gitignore**

Append to `.gitignore`:

```gitignore
# Setup completion marker (Replit)
.replit-setup-complete
```

**Step 2: Verify .gitignore**

```bash
git status
```

**Expected:** `.replit-setup-complete` should NOT appear in untracked files

**Step 3: Commit .gitignore update**

```bash
git add .gitignore
git commit -m "chore: ignore setup completion marker file"
```

---

## Task 8: Create Windows-Compatible Setup Script

**Files:**
- Create: `scripts/local-setup.ps1`
- Modify: `package.json`

**Step 1: Create PowerShell setup script**

Create `scripts/local-setup.ps1`:

```powershell
# NoCodeReviews SaaS - Local Development Setup (Windows)

Write-Host "🚀 NoCodeReviews SaaS - Local Development Setup" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host ""

# Check if .env already exists
if (Test-Path ".env") {
    Write-Host "✅ .env file already exists" -ForegroundColor Green
    Write-Host ""
    $Regenerate = Read-Host "Do you want to regenerate secrets? (y/N)"
    if ($Regenerate -notmatch '^[Yy]$') {
        Write-Host "Using existing .env file"
        Write-Host ""
        npm install
        Write-Host ""
        Write-Host "🗄️  Setting up database..." -ForegroundColor Blue
        npm run db:push
        Write-Host ""
        Write-Host "✅ Setup complete! Run: npm run dev" -ForegroundColor Green
        exit 0
    }
}

Write-Host "📝 Creating .env file from template..." -ForegroundColor Blue
Copy-Item ".env.example" ".env"

Write-Host ""
Write-Host "🔐 Generating secure secrets..." -ForegroundColor Blue
$SessionSecret = node scripts/generate-secret.js
$JwtSecret = node scripts/generate-secret.js

# Update .env file with generated secrets
(Get-Content ".env") -replace 'SESSION_SECRET=.*', "SESSION_SECRET=$SessionSecret" | Set-Content ".env"
(Get-Content ".env") -replace 'JWT_SECRET=.*', "JWT_SECRET=$JwtSecret" | Set-Content ".env"

Write-Host "✅ Generated SESSION_SECRET" -ForegroundColor Green
Write-Host "✅ Generated JWT_SECRET" -ForegroundColor Green
Write-Host ""

# Check for DATABASE_URL
$EnvContent = Get-Content ".env" -Raw
if ($EnvContent -match '^DATABASE_URL=postgresql://username:password') {
    Write-Host "⚠️  DATABASE_URL needs configuration" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Options:"
    Write-Host ""
    Write-Host "1. Use Neon (Recommended - Free Tier):"
    Write-Host "   → Visit: https://neon.tech"
    Write-Host "   → Create project and copy connection string"
    Write-Host ""
    Write-Host "2. Use Local PostgreSQL:"
    Write-Host "   → Install PostgreSQL"
    Write-Host "   → Create database: createdb myapp"
    Write-Host "   → Connection string: postgresql://localhost:5432/myapp"
    Write-Host ""
    Write-Host "3. Use Supabase:"
    Write-Host "   → Visit: https://supabase.com"
    Write-Host "   → Create project and copy connection string"
    Write-Host ""
    $DatabaseUrl = Read-Host "Enter your DATABASE_URL"

    if ($DatabaseUrl) {
        (Get-Content ".env") -replace '^DATABASE_URL=.*', "DATABASE_URL=$DatabaseUrl" | Set-Content ".env"
        Write-Host "✅ DATABASE_URL configured" -ForegroundColor Green
    } else {
        Write-Host "⚠️  DATABASE_URL not set - you'll need to edit .env manually" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "📦 Installing dependencies..." -ForegroundColor Blue
npm install

Write-Host ""
Write-Host "🗄️  Setting up database..." -ForegroundColor Blue
npm run db:push

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ Database setup complete!" -ForegroundColor Green
    Write-Host ""
    Write-Host "🎉 Setup successful!" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Next steps:"
    Write-Host "  1. Review .env file and add optional API keys (Stripe, Resend, OpenAI)"
    Write-Host "  2. Start development: npm run dev"
    Write-Host "  3. Visit: http://localhost:5000"
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "❌ Database setup failed" -ForegroundColor Red
    Write-Host "   → Check DATABASE_URL in .env file"
    Write-Host "   → Ensure database is accessible"
    Write-Host "   → Try: npm run db:push"
    Write-Host ""
    exit 1
}
```

**Step 2: Add PowerShell script to package.json**

In `package.json` scripts:

```json
{
  "scripts": {
    "setup": "bash scripts/local-setup.sh",
    "setup:windows": "powershell -ExecutionPolicy Bypass -File scripts/local-setup.ps1",
    "setup:local": "bash scripts/local-setup.sh"
  }
}
```

**Step 3: Test on Windows (if available)**

```powershell
npm run setup:windows
```

**Expected:** Same functionality as bash version but for Windows

**Step 4: Update documentation for Windows users**

In `docs/setup/AUTO_SETUP_GUIDE.md`, add Windows section:

```markdown
### Windows Users

Use the PowerShell setup script:

```powershell
npm run setup:windows
```

Or run directly:
```powershell
powershell -ExecutionPolicy Bypass -File scripts/local-setup.ps1
```
```

**Step 5: Commit Windows setup script**

```bash
git add scripts/local-setup.ps1 package.json docs/setup/AUTO_SETUP_GUIDE.md
git commit -m "feat: add Windows-compatible PowerShell setup script

- PowerShell version of local-setup.sh
- Same functionality: auto-generates secrets, interactive DATABASE_URL
- Available as: npm run setup:windows"
```

---

## Success Criteria

### Must Have (Blocking)

- [x] Auto-generates SESSION_SECRET and JWT_SECRET when missing
- [x] Clear, actionable error messages for missing DATABASE_URL
- [x] Health check endpoint for setup verification
- [x] Local development auto-setup script
- [x] Cross-platform support (Linux/macOS/Windows)
- [x] Comprehensive documentation

### Should Have (Important)

- [x] Visual feedback (colors, progress indicators)
- [x] Post-setup health verification
- [x] Helpful output with next steps
- [x] Database connection string validation

### Nice to Have (Optional)

- [ ] Interactive database provider selection
- [ ] Automatic DATABASE_URL detection for local PostgreSQL
- [ ] Setup wizard for all optional services
- [ ] Rollback functionality if setup fails

---

## Testing Checklist

### Replit Setup Testing

```bash
# Test 1: Fresh install with DATABASE_URL
rm -f .replit-setup-complete
export DATABASE_URL="postgresql://..."
bash scripts/replit-setup.sh
# Expected: Auto-generates secrets, sets up database, starts app

# Test 2: Fresh install without DATABASE_URL
rm -f .replit-setup-complete
unset DATABASE_URL
unset SESSION_SECRET
unset JWT_SECRET
bash scripts/replit-setup.sh
# Expected: Shows clear instructions, displays generated secrets

# Test 3: Already setup
bash scripts/replit-setup.sh
# Expected: Skips setup, goes straight to npm start
```

### Local Setup Testing

```bash
# Test 1: Fresh setup
rm -f .env
npm run setup
# Expected: Creates .env, generates secrets, prompts for DATABASE_URL

# Test 2: Existing .env
npm run setup
# Expected: Asks if you want to regenerate secrets

# Test 3: Manual secret generation
node scripts/generate-secret.js
# Expected: Prints unique 64-char hex string
```

### Health Check Testing

```bash
# Start server
npm run dev

# Test health check (another terminal)
curl http://localhost:5000/api/health
# Expected: {"status":"healthy","database":"connected",...}

# Test ping
curl http://localhost:5000/api/ping
# Expected: {"status":"ok",...}
```

### Cross-Platform Testing

- [ ] Test bash script on Linux
- [ ] Test bash script on macOS
- [ ] Test PowerShell script on Windows
- [ ] Test npm run setup on all platforms

---

## Documentation Updates

Files to update after implementation:

1. **README.md** - Add auto-setup quick start
2. **docs/setup/AUTO_SETUP_GUIDE.md** - Complete setup reference
3. **docs/deployment/DATABASE_SETUP.md** - Link to auto-setup guide
4. **REPLIT_SETUP.md** - Simplified with auto-generation info
5. **.env.example** - Add comments about auto-generation

---

## Rollback Plan

If issues occur:

```bash
# Revert all changes
git revert HEAD~8  # Adjust number based on commits

# Or restore specific files
git checkout HEAD~1 scripts/replit-setup.sh
git checkout HEAD~1 scripts/local-setup.sh

# Remove new files
rm -f scripts/generate-secret.js
rm -f scripts/local-setup.ps1
rm -f server/features/health/health.routes.ts
rm -f server/features/health/health.handlers.ts
rm -f docs/setup/AUTO_SETUP_GUIDE.md
```

---

## Implementation Notes

**Execution Approach:**
- Use superpowers:executing-plans for task-by-task implementation
- Test each task before moving to next
- Commit frequently (one commit per task minimum)
- Run full test suite after completing all tasks

**Dependencies:**
- Node.js 20+ (for crypto.randomBytes)
- Bash 4+ (for Linux/macOS scripts)
- PowerShell 5+ (for Windows script)
- curl (for health checks)

**Estimated Time:** 3-4 hours for full implementation and testing

---

## Plan Complete!

**What This Adds:**

1. **Auto-Secret Generation** - No more manual secret creation
2. **Better Error Messages** - Clear, actionable guidance
3. **Local Development Support** - Interactive setup for any environment
4. **Health Checks** - Verify setup succeeded
5. **Cross-Platform** - Works on Linux, macOS, Windows
6. **Professional UX** - Colors, progress indicators, helpful output

**User Experience:**

**Before (Manual Setup):**
1. Clone repo
2. Copy .env.example to .env
3. Generate SESSION_SECRET manually
4. Generate JWT_SECRET manually
5. Find DATABASE_URL
6. Edit .env file
7. Run npm install
8. Run npm run db:push
9. Hope it works

**After (Auto-Setup):**
1. Run `npm run setup`
2. Enter DATABASE_URL when prompted
3. Done!

**10 manual steps → 2 automated steps** 🎉
