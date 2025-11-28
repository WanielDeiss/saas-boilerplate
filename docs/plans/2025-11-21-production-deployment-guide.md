# Production Deployment Guide

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Create comprehensive deployment documentation and automation scripts so any developer can deploy this SaaS boilerplate to production hosting (Replit, VPS, or Cloud) in under 30 minutes.

**Architecture:** Multi-environment setup with database provisioning, environment configuration validation, build scripts, health checks, and deployment verification. Supports Replit (zero-config), Railway/Render (automated), and VPS (manual with scripts).

**Tech Stack:** Node.js 20+, PostgreSQL (Neon), npm scripts, shell scripts, deployment platforms (Replit, Railway, Render, VPS)

---

## Task 1: Create Main Deployment README

**Files:**
- Create: `DEPLOYMENT.md`

**Step 1: Write deployment overview documentation**

Create `DEPLOYMENT.md`:

```markdown
# 🚀 Deployment Guide

This guide helps you deploy the NoCodeReviews SaaS Boilerplate to production.

## Quick Start Options

Choose your deployment method:

1. **[Replit (Easiest)](#replit-deployment)** - Zero config, click to deploy (5 min)
2. **[Railway/Render (Automated)](#railwayrender-deployment)** - Automated CI/CD (15 min)
3. **[VPS/Cloud (Manual)](#vps-deployment)** - Full control, manual setup (30 min)

---

## Prerequisites

### Required External Services

1. **Database: Neon PostgreSQL** (Free tier available)
   - Sign up: https://neon.tech
   - Create database
   - Copy connection string

2. **Email: Resend** (Optional but recommended)
   - Sign up: https://resend.com
   - Get API key
   - Verify domain

3. **Payments: Stripe** (Optional, for billing features)
   - Sign up: https://stripe.com
   - Get API keys (test mode OK for start)
   - Create products & prices

4. **AI: OpenAI** (Optional, for AI agent features)
   - Sign up: https://platform.openai.com
   - Get API key

### Minimum Requirements

- Node.js 20+ (or hosting platform with Node 20+)
- PostgreSQL 14+ (via Neon or self-hosted)
- 512MB RAM minimum (1GB recommended)
- HTTPS certificate (auto-provided by most platforms)

---

## Replit Deployment

### 1. One-Click Deploy

[![Run on Repl.it](https://replit.com/badge/github/yourusername/your-repo)](https://replit.com/@yourusername/your-repo)

Click the button above or:

1. Go to https://replit.com
2. Click "Create Repl" → "Import from GitHub"
3. Enter repository URL
4. Click "Import from GitHub"

### 2. Configure Environment Variables

In Replit's "Secrets" tab (🔒 icon), add:

**Required:**
```env
DATABASE_URL=postgresql://user:pass@host:5432/db?sslmode=require
SESSION_SECRET=generate-random-32-character-string-here
JWT_SECRET=generate-another-random-32-character-string
```

**Optional (Email):**
```env
RESEND_API_KEY=re_your_api_key
RESEND_FROM_EMAIL=noreply@yourdomain.com
RESEND_FROM_NAME=Your App Name
```

**Optional (Stripe):**
```env
STRIPE_SECRET_KEY=sk_test_your_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_key
STRIPE_WEBHOOK_SECRET=whsec_your_secret
STRIPE_PRICE_ID_PRO_MONTHLY=price_xxx
STRIPE_PRICE_ID_PRO_YEARLY=price_yyy
STRIPE_PRICE_ID_ULTRA_MONTHLY=price_zzz
STRIPE_PRICE_ID_ULTRA_YEARLY=price_aaa
```

**Optional (OpenAI):**
```env
OPENAI_API_KEY=sk-proj-your_key
```

**Replit-specific (Auto-configured):**
```env
AUTH_PROVIDER=replit
REPL_ID=your-repl-id
```

### 3. Initialize Database

1. Click "Shell" tab
2. Run:
```bash
npm install
npm run db:push
```

### 4. Start Application

Click ▶ "Run" button

That's it! Your app is live at `https://your-repl.replit.app`

---

## Railway/Render Deployment

### Railway

1. **Connect Repository**
   - Go to https://railway.app
   - Click "New Project" → "Deploy from GitHub repo"
   - Select repository
   - Railway auto-detects Node.js

2. **Add Database**
   - Click "New" → "Database" → "Add PostgreSQL"
   - Railway provides `DATABASE_URL` automatically

3. **Configure Environment**
   - Click "Variables" tab
   - Add all required variables from `.env.example`
   - Railway provides `PORT` automatically

4. **Deploy**
   - Railway auto-deploys on git push
   - Get URL from "Settings" → "Domains"

### Render

1. **New Web Service**
   - Go to https://render.com
   - Click "New+" → "Web Service"
   - Connect GitHub repository

2. **Configure Build**
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
   - Environment: Node

3. **Add Database**
   - Create PostgreSQL database
   - Copy internal connection string to `DATABASE_URL`

4. **Environment Variables**
   - Add all variables from `.env.example`
   - Render auto-provides `PORT`

5. **Deploy**
   - Click "Create Web Service"
   - Auto-deploys on git push

---

## VPS Deployment

For Ubuntu 22.04+ or similar Linux server.

### 1. Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 (process manager)
sudo npm install -g pm2

# Install Nginx (reverse proxy)
sudo apt install -y nginx

# Install Certbot (SSL)
sudo apt install -y certbot python3-certbot-nginx
```

### 2. Clone and Build

```bash
# Create app directory
sudo mkdir -p /var/www/your-app
sudo chown $USER:$USER /var/www/your-app
cd /var/www/your-app

# Clone repository
git clone https://github.com/yourusername/your-repo.git .

# Install dependencies
npm install

# Build application
npm run build
```

### 3. Configure Environment

```bash
# Copy and edit environment file
cp .env.example .env
nano .env
```

Fill in all required values.

### 4. Initialize Database

```bash
# Push schema to database
npm run db:push
```

### 5. Start with PM2

```bash
# Start application
pm2 start npm --name "your-app" -- start

# Save PM2 configuration
pm2 save

# Auto-start on server reboot
pm2 startup
```

### 6. Configure Nginx

```bash
# Create Nginx config
sudo nano /etc/nginx/sites-available/your-app
```

Add:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable and restart:

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/your-app /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

### 7. Setup SSL Certificate

```bash
# Get SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal is configured by default
```

---

## Database Setup (All Platforms)

### Create Neon Database

1. Go to https://console.neon.tech
2. Click "Create Project"
3. Name: `your-app-production`
4. Region: Choose closest to users
5. Click "Create"

### Get Connection String

1. Click "Connection Details"
2. Copy "Connection string"
3. Format: `postgresql://user:pass@host:5432/dbname?sslmode=require`
4. Add to `DATABASE_URL` environment variable

### Initialize Schema

```bash
npm run db:push
```

This creates all tables automatically.

---

## Environment Variables Reference

### Required Variables

```env
# Database
DATABASE_URL=postgresql://user:pass@host:5432/db?sslmode=require

# Security
SESSION_SECRET=min-32-chars-random-string
JWT_SECRET=min-32-chars-random-string

# Auth Provider
AUTH_PROVIDER=email
```

### Optional: Email (Resend)

```env
RESEND_API_KEY=re_xxx
RESEND_FROM_EMAIL=noreply@yourdomain.com
RESEND_FROM_NAME=Your App
```

### Optional: Payments (Stripe)

```env
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
STRIPE_PRICE_ID_PRO_MONTHLY=price_xxx
STRIPE_PRICE_ID_PRO_YEARLY=price_yyy
STRIPE_PRICE_ID_ULTRA_MONTHLY=price_zzz
STRIPE_PRICE_ID_ULTRA_YEARLY=price_aaa
```

### Optional: AI Features (OpenAI)

```env
OPENAI_API_KEY=sk-proj-xxx
```

---

## Post-Deployment Checklist

### 1. Test Application

- [ ] Visit your deployed URL
- [ ] Register new account
- [ ] Verify email works (if configured)
- [ ] Test login/logout
- [ ] Check all navigation links
- [ ] Test responsive design (mobile/tablet/desktop)

### 2. Configure Stripe Webhooks (if using billing)

1. Go to Stripe Dashboard → Developers → Webhooks
2. Click "+ Add endpoint"
3. Endpoint URL: `https://yourdomain.com/api/billing/webhook`
4. Select events:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
   - `invoice.payment_failed`
5. Copy webhook signing secret to `STRIPE_WEBHOOK_SECRET`

### 3. Setup Monitoring

#### Health Check Endpoint

Your app has built-in health check: `https://yourdomain.com/api/health`

Use monitoring services:
- [UptimeRobot](https://uptimerobot.com) (free)
- [Pingdom](https://pingdom.com)
- [Better Uptime](https://betteruptime.com)

#### PM2 Monitoring (VPS only)

```bash
pm2 monitor
```

### 4. Backup Strategy

#### Database Backups

**Neon (automatic):**
- Neon auto-backups daily
- Point-in-time recovery available

**Manual backup:**
```bash
pg_dump $DATABASE_URL > backup-$(date +%Y%m%d).sql
```

#### Application Backups

**Using git:**
```bash
git remote add backup https://github.com/yourusername/backup-repo.git
git push backup main
```

---

## Troubleshooting

### Build Fails

**Error: "DATABASE_URL must be set"**
- Build process tries to connect to DB
- Solution: Set `DATABASE_URL` in environment variables

**Error: "Module not found"**
- Solution: Clear cache and reinstall
```bash
rm -rf node_modules package-lock.json
npm install
```

### Runtime Issues

**500 Error on start**
- Check logs: `pm2 logs` (VPS) or platform dashboard
- Verify all required environment variables set
- Verify database connection

**Database connection fails**
- Verify `DATABASE_URL` format
- Check database is running
- Verify SSL mode: `?sslmode=require` for Neon

**Authentication not working**
- Verify `SESSION_SECRET` is set (min 32 chars)
- Verify `JWT_SECRET` is set (min 32 chars)
- Check database has `sessions` table

### Performance Issues

**Slow response times**
- Check database location (close to server)
- Enable Neon read replicas
- Consider upgrading hosting plan

**High memory usage**
- Restart process: `pm2 restart your-app`
- Check for memory leaks in logs
- Increase server RAM

---

## Updating Deployment

### Replit
Push to GitHub → Replit auto-rebuilds

### Railway/Render
```bash
git push origin main
```
Auto-deploys.

### VPS
```bash
cd /var/www/your-app
git pull origin main
npm install
npm run build
pm2 restart your-app
```

---

## Security Best Practices

### 1. Environment Variables
- Never commit `.env` to git
- Use strong random values (32+ chars)
- Rotate secrets regularly

### 2. Database
- Use strong passwords
- Enable SSL (required for Neon)
- Limit connections to application only

### 3. Updates
- Keep Node.js updated
- Update dependencies: `npm update`
- Monitor security advisories

### 4. HTTPS
- Always use HTTPS in production
- Set up auto-renewal (Certbot does this)

---

## Need Help?

- 📖 Check [docs/](./docs/) for feature documentation
- 🐛 Report issues: GitHub Issues
- 💬 Community: Discord/Forum link
- 📧 Email: support@yourdomain.com

---

## Cost Estimates

### Minimum (Free Tier)

- **Hosting:** Replit Free / Railway Free ($0)
- **Database:** Neon Free ($0)
- **Email:** Resend Free 100/day ($0)
- **Total:** $0/month

### Recommended Production

- **Hosting:** Railway Pro ($5-20)
- **Database:** Neon Pro ($19)
- **Email:** Resend Pro $20/month
- **Monitoring:** UptimeRobot Free ($0)
- **Total:** $44-59/month

### Enterprise

- **Hosting:** Dedicated VPS ($40+)
- **Database:** Neon Scale ($69+)
- **Email:** Resend Pro+ ($80+)
- **Monitoring:** Pingdom ($15+)
- **Total:** $204+/month
```

**Step 2: Commit deployment documentation**

```bash
git add DEPLOYMENT.md
git commit -m "docs: add comprehensive deployment guide"
```

---

## Task 2: Create Pre-Deployment Setup Scripts

**Files:**
- Create: `scripts/setup/verify-env.ts`
- Create: `scripts/setup/generate-secrets.ts`
- Create: `scripts/setup/test-connections.ts`

**Step 1: Create environment verification script**

Create `scripts/setup/verify-env.ts`:

```typescript
#!/usr/bin/env tsx
import { z } from "zod";
import * as fs from "fs";
import * as path from "path";

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  SESSION_SECRET: z.string().min(32, "SESSION_SECRET must be at least 32 characters"),
  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
  AUTH_PROVIDER: z.enum(["email", "replit", "supabase"]).default("email"),
  NODE_ENV: z.enum(["development", "production", "test"]).default("production"),
  PORT: z.string().regex(/^\d+$/).default("5000"),

  // Optional
  RESEND_API_KEY: z.string().optional(),
  RESEND_FROM_EMAIL: z.string().email().optional(),
  STRIPE_SECRET_KEY: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
});

console.log("🔍 Verifying environment configuration...\n");

// Check if .env exists
const envPath = path.resolve(process.cwd(), ".env");
if (!fs.existsSync(envPath)) {
  console.error("❌ ERROR: .env file not found!");
  console.error("\nPlease create a .env file:");
  console.error("  cp .env.example .env");
  console.error("  nano .env");
  process.exit(1);
}

// Load environment variables
const envContent = fs.readFileSync(envPath, "utf-8");
const envVars: Record<string, string> = {};

envContent.split("\n").forEach(line => {
  const match = line.match(/^([A-Z_]+)=(.*)$/);
  if (match) {
    envVars[match[1]] = match[2];
  }
});

// Validate
try {
  const result = envSchema.safeParse(envVars);

  if (!result.success) {
    console.error("❌ Environment validation failed:\n");
    result.error.errors.forEach(err => {
      console.error(`  - ${err.path.join(".")}: ${err.message}`);
    });
    process.exit(1);
  }

  console.log("✅ All required environment variables are set");
  console.log("\n📋 Configuration Summary:");
  console.log(`  - Auth Provider: ${result.data.AUTH_PROVIDER}`);
  console.log(`  - Environment: ${result.data.NODE_ENV}`);
  console.log(`  - Port: ${result.data.PORT}`);
  console.log(`  - Database: ${result.data.DATABASE_URL.split("@")[1]?.split("/")[0] || "configured"}`);
  console.log(`  - Email: ${result.data.RESEND_API_KEY ? "✅ Configured" : "⚠️  Not configured"}`);
  console.log(`  - Stripe: ${result.data.STRIPE_SECRET_KEY ? "✅ Configured" : "⚠️  Not configured"}`);
  console.log(`  - OpenAI: ${result.data.OPENAI_API_KEY ? "✅ Configured" : "⚠️  Not configured"}`);

  console.log("\n✨ Environment configuration is valid!");
  process.exit(0);
} catch (error) {
  console.error("❌ Error validating environment:", error);
  process.exit(1);
}
```

**Step 2: Create secrets generator script**

Create `scripts/setup/generate-secrets.ts`:

```typescript
#!/usr/bin/env tsx
import * as crypto from "crypto";

console.log("🔐 Generating secure secrets...\n");

const sessionSecret = crypto.randomBytes(32).toString("hex");
const jwtSecret = crypto.randomBytes(32).toString("hex");

console.log("Add these to your .env file:\n");
console.log(`SESSION_SECRET=${sessionSecret}`);
console.log(`JWT_SECRET=${jwtSecret}`);
console.log("\n✅ Secrets generated successfully!");
console.log("\n⚠️  IMPORTANT: Keep these secrets secure and never commit them to git!");
```

**Step 3: Create connection test script**

Create `scripts/setup/test-connections.ts`:

```typescript
#!/usr/bin/env tsx
import { neon } from "@neondatabase/serverless";
import { config } from "../../server/shared/lib/config";

console.log("🔌 Testing external service connections...\n");

async function testDatabase() {
  try {
    const sql = neon(config.databaseUrl);
    await sql`SELECT 1`;
    console.log("✅ Database connection successful");
    return true;
  } catch (error) {
    console.error("❌ Database connection failed:", error);
    return false;
  }
}

async function testResend() {
  if (!config.resend?.apiKey) {
    console.log("⚠️  Resend not configured (optional)");
    return true;
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.resend.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: config.resend.fromEmail,
        to: "test@example.com",
        subject: "Test",
        html: "<p>Test</p>",
      }),
    });

    if (response.ok) {
      console.log("✅ Resend API key valid");
      return true;
    } else {
      console.error("❌ Resend API key invalid");
      return false;
    }
  } catch (error) {
    console.error("❌ Resend connection failed:", error);
    return false;
  }
}

async function testStripe() {
  if (!config.stripe?.secretKey) {
    console.log("⚠️  Stripe not configured (optional)");
    return true;
  }

  try {
    const response = await fetch("https://api.stripe.com/v1/customers?limit=1", {
      headers: {
        Authorization: `Bearer ${config.stripe.secretKey}`,
      },
    });

    if (response.ok) {
      console.log("✅ Stripe API key valid");
      return true;
    } else {
      console.error("❌ Stripe API key invalid");
      return false;
    }
  } catch (error) {
    console.error("❌ Stripe connection failed:", error);
    return false;
  }
}

async function main() {
  const results = await Promise.all([
    testDatabase(),
    testResend(),
    testStripe(),
  ]);

  const allPassed = results.every(r => r);

  console.log(allPassed ? "\n✨ All tests passed!" : "\n❌ Some tests failed");
  process.exit(allPassed ? 0 : 1);
}

main();
```

**Step 4: Update package.json with setup scripts**

Edit `package.json` scripts section:

```json
{
  "scripts": {
    "setup:env": "tsx scripts/setup/verify-env.ts",
    "setup:secrets": "tsx scripts/setup/generate-secrets.ts",
    "setup:test": "tsx scripts/setup/test-connections.ts",
    "setup": "npm run setup:secrets && npm run setup:env && npm run setup:test"
  }
}
```

**Step 5: Commit setup scripts**

```bash
git add scripts/setup/ package.json
git commit -m "feat: add deployment setup and verification scripts"
```

---

## Task 3: Create Platform-Specific Configurations

**Files:**
- Create: `.replit`
- Create: `railway.json`
- Create: `render.yaml`

**Step 1: Create Replit configuration**

Create `.replit`:

```toml
modules = ["nodejs-20"]
run = "npm run dev"

[deployment]
run = ["sh", "-c", "npm install && npm run db:push && npm start"]
deploymentTarget = "cloudrun"

[[ports]]
localPort = 5000
externalPort = 80
```

**Step 2: Create Railway configuration**

Create `railway.json`:

```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "NIXPACKS",
    "buildCommand": "npm install && npm run build"
  },
  "deploy": {
    "startCommand": "npm run db:push && npm start",
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  }
}
```

**Step 3: Create Render configuration**

Create `render.yaml`:

```yaml
services:
  - type: web
    name: nocodereview-saas
    env: node
    plan: starter
    buildCommand: npm install && npm run build
    startCommand: npm run db:push && npm start
    envVars:
      - key: NODE_VERSION
        value: 20
      - key: DATABASE_URL
        sync: false
      - key: SESSION_SECRET
        generateValue: true
      - key: JWT_SECRET
        generateValue: true
      - key: AUTH_PROVIDER
        value: email
```

**Step 4: Commit platform configurations**

```bash
git add .replit railway.json render.yaml
git commit -m "feat: add platform-specific deployment configurations"
```

---

## Task 4: Create Deployment Health Check Script

**Files:**
- Create: `scripts/deployment/health-check.ts`
- Modify: `server/index.ts`

**Step 1: Add health check endpoint to server**

Edit `server/index.ts`, add before `registerRoutes`:

```typescript
// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV,
    version: process.env.npm_package_version || "unknown",
  });
});

// Database health check
app.get("/api/health/db", async (req, res) => {
  try {
    await storage.getUser("health-check");
    res.json({ status: "healthy", message: "Database connection OK" });
  } catch (error) {
    res.status(500).json({ status: "unhealthy", message: "Database connection failed" });
  }
});
```

**Step 2: Create deployment verification script**

Create `scripts/deployment/health-check.ts`:

```typescript
#!/usr/bin/env tsx
import * as https from "https";

const url = process.argv[2] || "http://localhost:5000";

console.log(`🏥 Running health check on: ${url}\n`);

async function checkEndpoint(endpoint: string): Promise<boolean> {
  return new Promise((resolve) => {
    const fullUrl = `${url}${endpoint}`;

    https.get(fullUrl, (res) => {
      let data = "";
      res.on("data", (chunk) => data += chunk);
      res.on("end", () => {
        if (res.statusCode === 200) {
          console.log(`✅ ${endpoint} - OK`);
          resolve(true);
        } else {
          console.error(`❌ ${endpoint} - Failed (${res.statusCode})`);
          resolve(false);
        }
      });
    }).on("error", (err) => {
      console.error(`❌ ${endpoint} - Error: ${err.message}`);
      resolve(false);
    });
  });
}

async function main() {
  const checks = [
    checkEndpoint("/api/health"),
    checkEndpoint("/api/health/db"),
  ];

  const results = await Promise.all(checks);
  const allPassed = results.every(r => r);

  console.log(allPassed ? "\n✅ All health checks passed!" : "\n❌ Some health checks failed");
  process.exit(allPassed ? 0 : 1);
}

main();
```

**Step 3: Add health check script to package.json**

Edit `package.json`:

```json
{
  "scripts": {
    "health:check": "tsx scripts/deployment/health-check.ts"
  }
}
```

**Step 4: Commit health check implementation**

```bash
git add server/index.ts scripts/deployment/ package.json
git commit -m "feat: add health check endpoints and verification script"
```

---

## Task 5: Create Quick Start README for Recipients

**Files:**
- Create: `QUICKSTART.md`

**Step 1: Write quick start guide**

Create `QUICKSTART.md`:

```markdown
# ⚡ Quick Start Guide

Get this SaaS boilerplate running in 5 minutes!

## 🚀 Fastest Path: Replit

1. **Fork this repo** on GitHub
2. **Import to Replit**: https://replit.com/github/yourusername/your-repo
3. **Get Database**:
   - Go to https://neon.tech
   - Create free database
   - Copy connection string
4. **Configure Secrets** in Replit:
   ```
   DATABASE_URL=your-neon-connection-string
   SESSION_SECRET=run-npm-run-setup:secrets-to-generate
   JWT_SECRET=run-npm-run-setup:secrets-to-generate
   ```
5. **Run Setup**:
   ```bash
   npm install
   npm run setup:secrets  # Copy these to Secrets
   npm run db:push
   ```
6. **Click Run** ▶

Done! Your app is live.

## 💻 Local Development

```bash
# 1. Clone
git clone https://github.com/yourusername/your-repo.git
cd your-repo

# 2. Install
npm install

# 3. Setup environment
cp .env.example .env
npm run setup:secrets  # Copy output to .env
nano .env  # Add DATABASE_URL

# 4. Setup database
npm run db:push

# 5. Start
npm run dev
```

Visit http://localhost:5000

## 📚 Full Documentation

- [Complete Deployment Guide](./DEPLOYMENT.md)
- [Architecture Docs](./docs/ARCHITECTURE.md)
- [Contributing Guide](./docs/CONTRIBUTING.md)

## 🆘 Need Help?

- 📖 Check [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions
- 🐛 Found a bug? Open an issue
- 💬 Questions? Start a discussion
```

**Step 2: Update main README with deployment section**

Edit `README.md`, add after Features section:

```markdown
## 🚀 Deployment

**Quick Deploy:**
- [5-Minute Replit Setup](./QUICKSTART.md)
- [Complete Deployment Guide](./DEPLOYMENT.md)

**Supported Platforms:**
- ✅ Replit (Zero-config)
- ✅ Railway (Auto-deploy)
- ✅ Render (Auto-deploy)
- ✅ VPS/Cloud (Ubuntu 22.04+)
```

**Step 3: Commit quick start documentation**

```bash
git add QUICKSTART.md README.md
git commit -m "docs: add quick start guide and deployment links"
```

---

## Task 6: Create Deployment Checklist

**Files:**
- Create: `docs/DEPLOYMENT_CHECKLIST.md`

**Step 1: Write deployment checklist**

Create `docs/DEPLOYMENT_CHECKLIST.md`:

```markdown
# Deployment Checklist

Use this checklist to ensure successful deployment.

## Pre-Deployment

### Database Setup
- [ ] Create Neon database
- [ ] Copy `DATABASE_URL` connection string
- [ ] Test connection: `npm run setup:test`

### Environment Configuration
- [ ] Generate secrets: `npm run setup:secrets`
- [ ] Create `.env` file (or platform secrets)
- [ ] Add all required variables from `.env.example`
- [ ] Verify configuration: `npm run setup:env`

### External Services (Optional)
- [ ] **Email (Resend)**
  - [ ] Create account
  - [ ] Verify domain
  - [ ] Get API key
  - [ ] Add to environment
- [ ] **Payments (Stripe)**
  - [ ] Create account
  - [ ] Create products & prices
  - [ ] Get API keys
  - [ ] Add to environment
- [ ] **AI (OpenAI)**
  - [ ] Create account
  - [ ] Get API key
  - [ ] Add to environment

## Deployment

### Platform Setup
- [ ] Choose platform (Replit/Railway/Render/VPS)
- [ ] Connect repository or clone code
- [ ] Configure build commands
- [ ] Add environment variables

### Database Initialization
- [ ] Run: `npm run db:push`
- [ ] Verify tables created
- [ ] Test database connection

### First Deploy
- [ ] Trigger deployment
- [ ] Monitor build logs
- [ ] Wait for deployment to complete
- [ ] Note deployment URL

## Post-Deployment

### Application Testing
- [ ] Visit deployment URL
- [ ] Register test account
- [ ] Verify email (if configured)
- [ ] Test login/logout
- [ ] Test all main features
- [ ] Check responsive design
- [ ] Test on mobile device

### External Service Webhooks
- [ ] **Stripe Webhooks** (if using billing)
  - [ ] Add webhook endpoint: `https://yourdomain.com/api/billing/webhook`
  - [ ] Select events (subscription.*, invoice.*)
  - [ ] Copy webhook secret
  - [ ] Add `STRIPE_WEBHOOK_SECRET` to environment
  - [ ] Test webhook: `stripe trigger customer.subscription.created`

### Monitoring Setup
- [ ] Add health check monitor (UptimeRobot/Pingdom)
- [ ] Monitor URL: `https://yourdomain.com/api/health`
- [ ] Configure alerts (email/SMS)
- [ ] Test alert system

### Security Verification
- [ ] HTTPS enabled (check padlock icon)
- [ ] SSL certificate valid
- [ ] Environment variables not exposed
- [ ] Strong secrets used (32+ characters)
- [ ] Database accessible only from app

### Performance Testing
- [ ] Test page load times
- [ ] Test API response times
- [ ] Check database query performance
- [ ] Verify static assets cached

### Backup Strategy
- [ ] Database backups enabled
  - Neon: Auto-backups verified
  - Manual: Backup script tested
- [ ] Code backed up to GitHub
- [ ] Documentation updated

## Going Live

### DNS Configuration (Custom Domain)
- [ ] Point domain to deployment URL
- [ ] Configure SSL for custom domain
- [ ] Test custom domain works
- [ ] Redirect www to non-www (or vice versa)

### Production Environment
- [ ] Set `NODE_ENV=production`
- [ ] Disable debug logging
- [ ] Enable rate limiting
- [ ] Configure CORS properly

### User Communication
- [ ] Update documentation with live URL
- [ ] Notify beta users (if applicable)
- [ ] Post launch announcement

## Ongoing Maintenance

### Regular Tasks
- [ ] Monitor error logs daily
- [ ] Check performance metrics weekly
- [ ] Update dependencies monthly
- [ ] Review security advisories
- [ ] Test backups quarterly

### Scaling Checklist
- [ ] Monitor resource usage
- [ ] Upgrade plan when needed
- [ ] Add database replicas if needed
- [ ] Implement caching if needed

---

## Troubleshooting Deployment Issues

### Build Failures
**Issue:** Build fails with "DATABASE_URL must be set"
- **Solution:** Build doesn't need DB. Disable DB check during build or set dummy value

**Issue:** Module not found errors
- **Solution:** Clear cache, reinstall: `rm -rf node_modules && npm install`

### Runtime Errors
**Issue:** 500 error on startup
- **Check:** Environment variables set correctly
- **Check:** Database accessible
- **Check:** Logs for specific error

**Issue:** Database connection fails
- **Check:** `DATABASE_URL` format correct
- **Check:** SSL mode enabled (`?sslmode=require`)
- **Check:** Database is running

### Performance Issues
**Issue:** Slow response times
- **Check:** Database region (should be close to app)
- **Check:** Query performance
- **Consider:** Upgrade hosting plan

---

## Support

Need help? Check:
- [Deployment Guide](../DEPLOYMENT.md)
- [Architecture Docs](./ARCHITECTURE.md)
- GitHub Issues
- Community Forum
```

**Step 2: Commit deployment checklist**

```bash
git add docs/DEPLOYMENT_CHECKLIST.md
git commit -m "docs: add comprehensive deployment checklist"
```

---

## Task 7: Final Repository Preparation

**Files:**
- Modify: `.gitignore`
- Modify: `README.md`
- Create: `.github/ISSUE_TEMPLATE/deployment-help.md`

**Step 1: Update .gitignore for production**

Edit `.gitignore`, ensure these are present:

```gitignore
# Environment
.env
.env.local
.env.production
.env.*.local

# Production builds
dist/
build/

# Platform specific
.replit
.upm/

# Logs
logs/
*.log
npm-debug.log*

# Database
*.sql
*.db
```

**Step 2: Update main README with deployment badge**

Edit `README.md`, add at top:

```markdown
# NoCodeReviews SaaS Boilerplate

[![Deploy to Replit](https://replit.com/badge/github/yourusername/your-repo)](https://replit.com/@yourusername/your-repo)
[![Deploy to Railway](https://railway.app/button.svg)](https://railway.app/new/template?template=https://github.com/yourusername/your-repo)

> **⚡ Quick Start:** [5-Minute Deployment Guide](./QUICKSTART.md)
```

**Step 3: Create deployment help issue template**

Create `.github/ISSUE_TEMPLATE/deployment-help.md`:

```markdown
---
name: Deployment Help
about: Get help with deploying the application
title: '[DEPLOYMENT] '
labels: 'deployment, question'
assignees: ''
---

## Deployment Platform

- [ ] Replit
- [ ] Railway
- [ ] Render
- [ ] VPS
- [ ] Other: ___________

## What I've Done

- [ ] Read [QUICKSTART.md](../../QUICKSTART.md)
- [ ] Read [DEPLOYMENT.md](../../DEPLOYMENT.md)
- [ ] Followed [DEPLOYMENT_CHECKLIST.md](../../docs/DEPLOYMENT_CHECKLIST.md)
- [ ] Ran `npm run setup:env`
- [ ] Ran `npm run db:push`

## Problem Description

<!-- Describe what's not working -->

## Environment

- Node version:
- Platform:
- Database: Neon / Other

## Logs/Screenshots

<!-- Paste relevant logs or screenshots -->

## Configuration

<!-- Share relevant (non-sensitive!) parts of your configuration -->
- AUTH_PROVIDER:
- NODE_ENV:
- Database connected: Yes/No
```

**Step 4: Commit final repository updates**

```bash
git add .gitignore README.md .github/
git commit -m "chore: prepare repository for deployment distribution"
```

---

## Plan Complete!

All documentation, scripts, and configurations are now in place for easy deployment.

### What Was Created:

**Documentation:**
1. `DEPLOYMENT.md` - Complete deployment guide for all platforms
2. `QUICKSTART.md` - 5-minute quick start for Replit
3. `docs/DEPLOYMENT_CHECKLIST.md` - Step-by-step deployment checklist

**Scripts:**
1. `scripts/setup/verify-env.ts` - Environment validation
2. `scripts/setup/generate-secrets.ts` - Secret generation
3. `scripts/setup/test-connections.ts` - Connection testing
4. `scripts/deployment/health-check.ts` - Post-deployment verification

**Platform Configs:**
1. `.replit` - Replit configuration
2. `railway.json` - Railway deployment
3. `render.yaml` - Render deployment

**Server Updates:**
1. Health check endpoints (`/api/health`, `/api/health/db`)

**Developer Experience:**
1. GitHub issue template for deployment help
2. npm scripts for easy setup
3. Deployment badges in README

### Recipient Can Now:

✅ **Deploy in 5 minutes** using QUICKSTART.md
✅ **Choose any platform** (Replit/Railway/Render/VPS)
✅ **Verify configuration** before deploying
✅ **Test deployment** automatically
✅ **Get help** with detailed docs & checklist

### Next Steps for Recipient:

```bash
# 1. Generate secrets
npm run setup:secrets

# 2. Create .env and add secrets + DATABASE_URL
cp .env.example .env

# 3. Verify configuration
npm run setup:env

# 4. Initialize database
npm run db:push

# 5. Deploy (platform specific - see DEPLOYMENT.md)
```

**Total time: ~15-30 minutes depending on platform**

---

Plan complete and saved to `docs/plans/2025-11-21-production-deployment-guide.md`.

**Would you like me to execute this plan using superpowers:executing-plans or superpowers:subagent-driven-development?**
