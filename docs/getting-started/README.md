# Getting Started

Quick start guides to get your SaaS boilerplate up and running.

## 🚀 Deployment Options

### [Replit Setup](REPLIT_SETUP.md) (Recommended)
**5-minute deployment on Replit**
- Import from GitHub
- Add 3 secrets (DATABASE_URL, SESSION_SECRET, JWT_SECRET)
- Click Run
- Done! ✅

Perfect for:
- Quick prototyping
- Testing the boilerplate
- Learning the codebase
- Production deployment with zero DevOps

### Local Development
**Run on your machine**
1. Clone repository
2. Install dependencies: `npm install`
3. Set up environment variables (copy `.env.example` to `.env`)
4. Initialize database: `npm run db:push`
5. Start dev server: `npm run dev`

See [Database Setup](../deployment/DATABASE_SETUP.md) for database configuration.

---

## 📋 What You'll Need

### Required
- **PostgreSQL Database** - [Get free Neon database](https://neon.tech) (recommended)
- **Session Secret** - Generate with: `openssl rand -hex 32`
- **JWT Secret** - Generate with: `openssl rand -hex 32`

### Optional (for full features)
- **Stripe** - For billing/subscriptions ([get test keys](https://dashboard.stripe.com/test/apikeys))
- **Resend** - For email features ([get API key](https://resend.com))
- **OpenAI** - For AI features ([get API key](https://platform.openai.com))

---

## 🎯 First Steps After Setup

1. **Create an account** - Register your first user
2. **Explore the dashboard** - Check out included features
3. **Customize branding** - Update theme colors at `/admin/theme`
4. **Add your first feature** - Follow [Contributing Guide](../development/CONTRIBUTING.md)

---

## 📚 Next Steps

- [Architecture Overview](../architecture/ARCHITECTURE.md) - Understand the codebase structure
- [Development Guide](../development/CONTRIBUTING.md) - Learn how to add features
- [Deployment Guide](../deployment/) - Deploy to production
- [Feature Documentation](../features/) - Explore included features

---

## 🐛 Troubleshooting

**Common issues:**

### "DATABASE_URL must be set"
- Add DATABASE_URL to Replit Secrets or `.env` file
- Verify connection string format: `postgresql://user:pass@host:5432/db?sslmode=require`

### "Connection refused"
- Check database is running (for local PostgreSQL)
- Verify firewall isn't blocking connection
- Confirm credentials are correct

### "Module not found" errors
- Run `npm install` to install dependencies
- Check Node.js version: `node -v` (requires 18+)

### App won't start
- Check Console/terminal for error messages
- Verify all required environment variables are set
- Try stopping and restarting

**Still stuck?** Check [Replit Setup Guide](REPLIT_SETUP.md) for detailed troubleshooting.

---

## 💬 Need Help?

- 📖 [Full Documentation](../)
- 🐛 [Report Issue](https://github.com/yourusername/repo/issues)
- 💬 [Join Discussions](https://github.com/yourusername/repo/discussions)
