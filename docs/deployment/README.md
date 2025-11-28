# Deployment Documentation

Complete guides for deploying your SaaS boilerplate.

## 📚 Available Guides

### [Database Setup](DATABASE_SETUP.md) ⭐
**Comprehensive database configuration guide**
- **Neon** (Recommended for Replit) - Serverless PostgreSQL with free tier
- **Local PostgreSQL** - For development
- **Supabase** - Alternative cloud option with auth + storage

**Includes:**
- Step-by-step setup instructions
- Connection string formats
- Schema management with Drizzle
- Backup and recovery strategies
- Performance optimization tips
- Security best practices

### [Supabase Setup](SUPABASE_SETUP.md)
**Alternative database + auth provider**
- Combines PostgreSQL database and authentication
- Built-in admin panel and storage
- Row-level security
- Can replace both database AND auth provider

### [Production Checklist](PRODUCTION_CHECKLIST.md)
**Pre-launch verification checklist**
- Environment configuration
- Security verification
- Performance checks
- Monitoring setup
- Backup configuration
- Launch readiness

---

## 🚀 Quick Start

### Replit Deployment (Recommended)

**5-minute setup:**
1. Import from GitHub to Replit
2. Add 3 secrets (DATABASE_URL, SESSION_SECRET, JWT_SECRET)
3. Click Run
4. Done! ✅

See [Getting Started Guide](../getting-started/REPLIT_SETUP.md)

### Self-Hosting

**Requirements:**
- Node.js 18+
- PostgreSQL database
- Environment variables configured

See [Database Setup](DATABASE_SETUP.md) for database configuration.

---

## 🗄️ Database Options Comparison

| Feature | Neon | Supabase | Local PostgreSQL |
|---------|------|----------|------------------|
| **Setup Time** | 5 minutes | 5 minutes | 10-15 minutes |
| **Free Tier** | ✅ 10 projects | ✅ 500MB | ✅ Unlimited |
| **Serverless** | ✅ Yes | ✅ Yes | ❌ No |
| **Auto-scaling** | ✅ Yes | ✅ Yes | ❌ Manual |
| **Admin UI** | ✅ Dashboard | ✅ Full Admin | ❌ Terminal only |
| **Auth Included** | ❌ No | ✅ Yes | ❌ No |
| **Storage Included** | ❌ No | ✅ Yes | ❌ No |
| **Best For** | Replit, Production | Full-stack projects | Development |

**Recommendation:**
- **Replit deployment** → Use Neon
- **Need auth + storage** → Use Supabase
- **Local development** → Use Local PostgreSQL

---

## 🔧 Environment Configuration

### Required Variables

```bash
# Database
DATABASE_URL=postgresql://user:pass@host:5432/db?sslmode=require

# Secrets (generate with: openssl rand -hex 32)
SESSION_SECRET=your-32-char-secret
JWT_SECRET=your-32-char-secret
```

### Optional Services

```bash
# Stripe (billing)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Resend (email)
RESEND_API_KEY=re_...
RESEND_FROM_EMAIL=noreply@yourdomain.com

# OpenAI (AI features)
OPENAI_API_KEY=sk-proj-...
```

See [`.env.example`](../../.env.example) for complete configuration.

---

## 📋 Deployment Checklist

### Before Deploying

- [ ] Set up database (Neon/Supabase/Local)
- [ ] Configure environment variables
- [ ] Test locally with `npm run dev`
- [ ] Run type checks: `npm run check`
- [ ] Build successfully: `npm run build`

### Production Setup

- [ ] Use production DATABASE_URL
- [ ] Generate strong secrets (32+ characters)
- [ ] Set `NODE_ENV=production`
- [ ] Configure SSL/HTTPS
- [ ] Set up Stripe webhooks (if using billing)
- [ ] Configure email service (if using email)
- [ ] Set up monitoring and logging
- [ ] Configure backups

### After Deploying

- [ ] Test authentication flow
- [ ] Test subscription checkout (if using Stripe)
- [ ] Verify email delivery (if using Resend)
- [ ] Check error logs
- [ ] Monitor performance
- [ ] Set up automated backups

See [Production Checklist](PRODUCTION_CHECKLIST.md) for detailed steps.

---

## 🔒 Security Considerations

**Essential security measures:**

- ✅ Use SSL/HTTPS in production
- ✅ Strong secrets (min 32 characters, random)
- ✅ Verify webhook signatures
- ✅ Enable rate limiting
- ✅ Configure security headers
- ✅ Regular database backups
- ✅ Monitor error logs

See [Security Guidelines](../security/SECURITY_GUIDELINES.md) for complete guide.

---

## 🐛 Troubleshooting

### Common Issues

**"DATABASE_URL must be set"**
- Add DATABASE_URL to environment variables
- Verify connection string format

**"Connection refused"**
- Check database is running
- Verify firewall settings
- Confirm credentials are correct

**"Build failed"**
- Run `npm install` to reinstall dependencies
- Check Node.js version (requires 18+)
- Review error messages in console

See [Getting Started → Troubleshooting](../getting-started/README.md#-troubleshooting) for more solutions.

---

## 📚 Related Documentation

- [Getting Started](../getting-started/) - Quick start guides
- [Architecture](../architecture/) - System design
- [Security](../security/) - Security best practices
- [Features](../features/) - Feature documentation

---

## 💬 Need Help?

- 🐛 [Report Issue](https://github.com/yourusername/repo/issues)
- 💬 [Join Discussions](https://github.com/yourusername/repo/discussions)
- 📖 [Read Full Docs](../)
