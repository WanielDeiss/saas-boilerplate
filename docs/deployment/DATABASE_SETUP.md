# Database Setup Guide

This guide covers setting up PostgreSQL for your SaaS boilerplate.

## 🎯 Quick Decision Guide

**Choose your database based on your deployment:**

- **Replit** → Use [Neon](#neon-serverless-postgresql-recommended) (serverless, auto-scales, free tier)
- **Local Development** → Use [Local PostgreSQL](#local-postgresql)
- **Alternative Cloud** → Use [Supabase](#supabase-postgresql--auth) (includes auth + storage)

---

## Neon (Serverless PostgreSQL) - Recommended

**Perfect for:** Replit deployment, serverless apps, development

**Why Neon:**
- ✅ Serverless - only pay for what you use
- ✅ Generous free tier (10 projects, 3GB storage)
- ✅ Auto-scaling and auto-suspend
- ✅ Global edge network
- ✅ Built-in connection pooling

### Setup Steps

1. **Create Account**
   - Go to [neon.tech](https://neon.tech)
   - Sign up with GitHub, Google, or email

2. **Create Project**
   - Click "Create Project"
   - **Name:** `nocodereview-saas` (or your app name)
   - **Region:** Choose closest to your users
     - US East (Ohio) - `us-east-2`
     - EU (Frankfurt) - `eu-central-1`
     - Asia (Singapore) - `ap-southeast-1`
   - **PostgreSQL Version:** 16 (recommended)
   - Click "Create"

3. **Get Connection String**
   - Click "Connection Details" in your project dashboard
   - Copy the connection string (format: `postgresql://user:pass@host:5432/dbname?sslmode=require`)

   **Example:**
   ```
   postgresql://alex:AbC123xyz@ep-cool-darkness-123456.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```

4. **Add to Your Environment**

   **For Replit:**
   - Click Tools → Secrets (🔒)
   - Add secret: `DATABASE_URL` = `<your-connection-string>`

   **For Local Development:**
   - Edit `.env` file
   - Add: `DATABASE_URL=<your-connection-string>`

5. **Verify Connection**
   ```bash
   # The auto-setup script will verify connection automatically
   # Or manually test:
   npm run db:push
   ```

### Connection String Format

```
postgresql://[user]:[password]@[host]:[port]/[database]?sslmode=require
```

**Important:** Always include `?sslmode=require` for Neon connections.

### Neon Features

**Branching (Pro feature):**
- Create database branches for staging/testing
- Each branch gets its own connection string
- Perfect for CI/CD pipelines

**Connection Pooling:**
- Neon automatically pools connections
- No additional setup required
- Handles serverless cold starts gracefully

**Monitoring:**
- View query performance in dashboard
- Monitor connection count and storage usage
- Set up alerts for resource limits

### Troubleshooting

**"Connection timeout"**
- Check `?sslmode=require` is in connection string
- Verify your IP isn't blocked (Neon allows all by default)
- Check project isn't suspended (free tier auto-suspends after inactivity)

**"Database does not exist"**
- Neon creates default database called `neondb`
- Ensure connection string points to correct database name

**"Too many connections"**
- Free tier: 100 concurrent connections
- Use connection pooling (built-in with Neon)
- Close connections properly in your code

---

## Local PostgreSQL

**Perfect for:** Local development, learning, full control

### Install PostgreSQL

**macOS (Homebrew):**
```bash
brew install postgresql@16
brew services start postgresql@16
```

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**Windows:**
- Download installer from [postgresql.org](https://www.postgresql.org/download/windows/)
- Run installer (remember the password you set for `postgres` user)
- PostgreSQL runs as a service automatically

### Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE saas_boilerplate;

# Create user (optional but recommended)
CREATE USER saas_user WITH PASSWORD 'your_password';

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE saas_boilerplate TO saas_user;

# Exit
\q
```

### Connection String

Add to your `.env` file:

```bash
# Using postgres user (simple)
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/saas_boilerplate

# Using custom user (recommended)
DATABASE_URL=postgresql://saas_user:your_password@localhost:5432/saas_boilerplate
```

### Initialize Database

```bash
npm run db:push
```

### Troubleshooting

**"psql: command not found"**
- macOS: Add to PATH: `export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"`
- Windows: Add `C:\Program Files\PostgreSQL\16\bin` to system PATH

**"Connection refused"**
```bash
# Check if PostgreSQL is running
# macOS
brew services list

# Linux
sudo systemctl status postgresql

# Windows
# Check Services app for "postgresql-x64-16" service
```

**"Password authentication failed"**
- Reset password: `ALTER USER postgres PASSWORD 'new_password';`
- Update `.env` with new password

---

## Supabase (PostgreSQL + Auth)

**Perfect for:** Projects needing auth + database + storage in one platform

**Why Supabase:**
- ✅ PostgreSQL + Auth + Storage + Realtime
- ✅ Free tier (500MB database, 50MB file storage)
- ✅ Built-in admin panel
- ✅ Row-level security
- ✅ Can replace both database AND auth provider

### Setup Steps

1. **Create Project**
   - Go to [supabase.com](https://supabase.com)
   - Click "New Project"
   - Choose organization (or create new)
   - **Name:** Your app name
   - **Database Password:** Save this securely!
   - **Region:** Closest to your users
   - Click "Create new project"

2. **Get Connection String**
   - Go to Project Settings → Database
   - Under "Connection String", copy the **URI** format
   - Replace `[YOUR-PASSWORD]` with your database password

   **Example:**
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.abcdefghijklmnop.supabase.co:5432/postgres
   ```

3. **Add to Your Environment**

   ```bash
   DATABASE_URL=postgresql://postgres:your_password@db.xxx.supabase.co:5432/postgres
   ```

4. **Optional: Use Supabase Auth**

   If you want to use Supabase for authentication too:

   ```bash
   # .env
   AUTH_PROVIDER=supabase
   SUPABASE_URL=https://xxx.supabase.co
   SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

   Get these from Project Settings → API

### Supabase Features

**Admin Panel:**
- Table editor with GUI
- SQL editor for custom queries
- Database backups
- Real-time database listeners

**Row-Level Security:**
- Fine-grained access control
- Policy-based permissions
- Integrates with Supabase Auth

**Storage:**
- File uploads and hosting
- Image transformations
- CDN distribution

### Troubleshooting

**"Connection pooler timeout"**
- Use transaction mode for serverless: `?pgbouncer=true`
- Full connection string: `postgresql://postgres:pass@db.xxx.supabase.co:6543/postgres?pgbouncer=true`

**"SSL required"**
- Supabase requires SSL by default
- Add `?sslmode=require` if connection fails

---

## Database Schema Management

This boilerplate uses **Drizzle ORM** for schema management.

### Push Schema Changes

```bash
# Push schema to database (development)
npm run db:push
```

This command:
1. Reads schema from `shared/schema.ts`
2. Compares with current database state
3. Generates and applies SQL changes
4. No migration files needed for development

### Schema File Location

All database tables are defined in: `shared/schema.ts`

**Example:**
```typescript
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  // ... more fields
});
```

### Making Schema Changes

1. **Edit `shared/schema.ts`**
   ```typescript
   // Add new column
   export const users = pgTable("users", {
     // ... existing fields
     phoneNumber: varchar("phone_number", { length: 20 }),
   });
   ```

2. **Push Changes**
   ```bash
   npm run db:push
   ```

3. **Drizzle will:**
   - Detect new column
   - Generate ALTER TABLE statement
   - Apply change to database

### Production Migrations

For production, generate migration files:

```bash
# Generate migration
npm run db:generate

# Apply migration
npm run db:migrate
```

This creates SQL files in `migrations/` directory that can be version-controlled.

---

## Connection Best Practices

### Connection Pooling

**For serverless (Neon, Supabase):**
- Use built-in pooling (already configured)
- Neon: Automatic connection pooling
- Supabase: Add `?pgbouncer=true` to connection string

**For traditional servers:**
- Configure pool size in `server/db.ts`
- Recommended: 10-20 connections per instance

### Environment-Specific Settings

**Development:**
```bash
DATABASE_URL=postgresql://localhost:5432/saas_dev
```

**Staging:**
```bash
DATABASE_URL=postgresql://user:pass@staging.db.com:5432/saas_staging
```

**Production:**
```bash
DATABASE_URL=postgresql://user:pass@prod.db.com:5432/saas_prod?sslmode=require
```

### SSL Configuration

**Always use SSL in production:**
```bash
# Require SSL
DATABASE_URL=postgresql://...?sslmode=require

# Verify SSL certificate
DATABASE_URL=postgresql://...?sslmode=verify-full
```

---

## Backup & Recovery

### Neon Backups

**Automatic:**
- Free tier: 7 days of point-in-time recovery
- Pro tier: 30 days of point-in-time recovery

**Manual:**
```bash
# Export data
pg_dump $DATABASE_URL > backup.sql

# Restore
psql $DATABASE_URL < backup.sql
```

### Supabase Backups

**Automatic:**
- Daily backups for all plans
- Retained for 7 days (free) or 30 days (pro)

**Manual:**
- Use built-in backup tool in dashboard
- Or use `pg_dump` like above

### Local Backups

```bash
# Backup
pg_dump -U postgres saas_boilerplate > backup_$(date +%Y%m%d).sql

# Restore
psql -U postgres saas_boilerplate < backup_20240121.sql
```

---

## Performance Tips

### Indexes

The boilerplate includes indexes on:
- User emails (unique index)
- Subscription user IDs (foreign key index)
- Usage tracking user IDs and periods

**Add custom indexes in `shared/schema.ts`:**
```typescript
export const users = pgTable("users", {
  // ... fields
}, (table) => ({
  emailIdx: index("email_idx").on(table.email),
}));
```

### Query Optimization

**Use Drizzle's query builder:**
```typescript
// Good - only fetches needed columns
const user = await db.select({
  id: users.id,
  email: users.email,
}).from(users).where(eq(users.id, userId));

// Avoid - fetches all columns
const user = await db.select().from(users).where(eq(users.id, userId));
```

### Connection Limits

**Monitor connection usage:**
- Neon: Dashboard shows active connections
- Supabase: Project Settings → Database
- Local: `SELECT count(*) FROM pg_stat_activity;`

---

## Security Checklist

- [ ] Use SSL in production (`?sslmode=require`)
- [ ] Store `DATABASE_URL` in secrets (never commit to git)
- [ ] Use strong database passwords (min 16 chars, random)
- [ ] Restrict database access by IP if possible
- [ ] Enable connection pooling for serverless
- [ ] Set up automated backups
- [ ] Monitor database logs for suspicious activity
- [ ] Use read-only replicas for analytics queries (if available)

---

## Need Help?

**Common Issues:**
- Connection errors → Check SSL requirements and credentials
- Schema changes not applying → Run `npm run db:push` again
- Too many connections → Enable connection pooling

**Resources:**
- [Neon Documentation](https://neon.tech/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Drizzle ORM Documentation](https://orm.drizzle.team)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

**Still stuck?**
- [Report Issue](https://github.com/yourusername/repo/issues)
- [Join Discussions](https://github.com/yourusername/repo/discussions)
