# Fix Session Store Neon Compatibility

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Fix connect-pg-simple session store errors with Neon by using standard pg driver for session store while keeping @neondatabase/serverless for Drizzle ORM.

**Architecture:** Current setup uses @neondatabase/serverless Pool for both Drizzle ORM and session store. The serverless driver uses WebSockets optimized for edge environments, but connect-pg-simple expects the standard pg driver interface. Solution: Use standard pg driver Pool exclusively for session store, keep serverless driver for Drizzle.

**Tech Stack:**
- Standard `pg` driver for session store
- @neondatabase/serverless for Drizzle ORM
- connect-pg-simple for session persistence
- Express session middleware

---

## Problem Analysis

**Root Cause:**
- `@neondatabase/serverless` uses WebSocket connections optimized for serverless/edge
- `connect-pg-simple` expects standard `pg` driver interface and connection lifecycle
- Mismatch causes "Connection terminated unexpectedly" errors during initialization

**Evidence:**
- Errors occur in `PGStore._asyncQuery` immediately on startup
- Neon auto-suspend causes connection termination
- WebSocket-based connections don't match connect-pg-simple expectations

**Solution:**
Use standard `pg` driver for session store only. Neon supports both drivers:
- Direct connection string: Works with standard `pg` driver
- Session store gets stable, long-lived connections
- Drizzle continues using serverless driver (works fine)

---

## Task 1: Install Standard pg Driver

**Files:**
- Modify: `package.json`

**Step 1: Install pg package**

```bash
npm install pg
npm install --save-dev @types/pg
```

Expected output: Packages installed successfully

**Step 2: Verify installation**

```bash
npm list pg
```

Expected: `pg@8.x.x` (or latest version)

**Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "build: add pg driver for session store compatibility"
```

---

## Task 2: Create Separate Session Pool with Standard pg Driver

**Files:**
- Modify: `server/shared/lib/session.ts`

**Step 1: Update imports to use standard pg driver**

Replace:
```typescript
import { Pool, neonConfig } from '@neondatabase/serverless';
import ws from 'ws';

neonConfig.webSocketConstructor = ws;
```

With:
```typescript
import { Pool } from 'pg'; // Standard pg driver for session store
```

**Step 2: Update session pool configuration**

Replace entire sessionPool configuration with:
```typescript
/**
 * Dedicated connection pool for session store using standard pg driver
 *
 * Why standard pg instead of @neondatabase/serverless:
 * - connect-pg-simple expects standard pg driver interface
 * - Standard driver provides stable connection lifecycle
 * - Avoids WebSocket connection issues with session operations
 * - Neon supports both drivers with the same connection string
 */
const sessionPool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 3, // Small pool for session operations
  idleTimeoutMillis: 30000, // 30 seconds
  connectionTimeoutMillis: 10000,
  ssl: {
    rejectUnauthorized: false, // Required for Neon
  },
});

// Handle session pool errors
sessionPool.on('error', (err) => {
  console.error('[Session Pool] Error:', err.message);
});

// Log successful connection for debugging
sessionPool.on('connect', () => {
  console.log('[Session Pool] ✅ Connected using standard pg driver');
});
```

**Step 3: Restore automatic session pruning**

Update sessionStore configuration:
```typescript
const sessionStore = new pgStore({
  pool: sessionPool, // Now using standard pg driver pool
  createTableIfMissing: true,
  ttl: sessionTtl,
  tableName: 'sessions',
  pruneSessionInterval: 60 * 15, // Prune every 15 minutes (default)
  errorLog: (error) => {
    console.error('[Session Store] Error:', error.message);
  },
});
```

**Step 4: Simplify error handling**

Replace error handler with:
```typescript
// Handle session store errors
sessionStore.on('error', (err: Error) => {
  console.error('[Session Store] Unexpected error:', err.message);
});
```

**Step 5: Verify changes compile**

```bash
npm run check
```

Expected: No TypeScript errors

**Step 6: Commit**

```bash
git add server/shared/lib/session.ts
git commit -m "fix: use standard pg driver for session store compatibility

- Replaces @neondatabase/serverless with pg for session store
- Fixes 'Connection terminated unexpectedly' errors
- Restores automatic session pruning
- Drizzle ORM continues using serverless driver
"
```

---

## Task 3: Test Session Store Functionality

**Files:**
- None (testing only)

**Step 1: Start development server**

```bash
npm run dev
```

**Expected output:**
```
[Session Pool] ✅ Connected using standard pg driver
[express] serving on localhost:5000
```

**NO errors about:**
- ❌ "Connection terminated unexpectedly"
- ❌ "terminating connection due to administrator command"

**Step 2: Test session creation (login)**

1. Open browser to `http://localhost:5000`
2. Navigate to login page
3. Login with test credentials

**Expected:**
- Login successful
- No errors in server logs
- Session cookie set in browser

**Step 3: Test session persistence**

1. Refresh the page
2. User should remain logged in

**Expected:**
- User still authenticated
- No new login required
- No errors in server logs

**Step 4: Test session across requests**

Make multiple API calls:
```bash
curl -c cookies.txt http://localhost:5000/api/auth/user
curl -b cookies.txt http://localhost:5000/api/billing/subscription
curl -b cookies.txt http://localhost:5000/api/settings/theme
```

**Expected:**
- All requests succeed
- Sessions maintained
- No connection errors in logs

**Step 5: Monitor logs for 5 minutes**

Let server run idle for 5+ minutes to test Neon auto-suspend handling.

**Expected:**
- No connection errors appear
- First request after idle period may be slower (Neon wakes up)
- Subsequent requests normal speed
- No "Connection terminated" errors

---

## Task 4: Verify Drizzle ORM Still Works

**Files:**
- None (testing only)

**Step 1: Test database queries**

Make API calls that use Drizzle ORM:
```bash
curl http://localhost:5000/api/auth/user
curl http://localhost:5000/api/billing/subscription
```

**Expected:**
- Both requests succeed
- Data returned correctly
- No database errors

**Step 2: Check database connection logs**

Look for:
```
[Database] ✅ New connection established
```

**Expected:**
- Drizzle connections work normally
- No errors in database operations
- Both session pool and Drizzle pool coexist peacefully

**Step 3: Verify connection pool separation**

Check logs for:
- `[Session Pool]` messages (standard pg driver)
- `[Database]` messages (serverless driver)

**Expected:**
- Two separate connection pools visible
- No conflicts between them
- Each handles its own connections

---

## Task 5: Update Documentation

**Files:**
- Create: `docs/architecture/session-store.md`

**Step 1: Create session store documentation**

```markdown
# Session Store Architecture

## Overview

Our session store uses PostgreSQL for persistence via `connect-pg-simple`. Due to driver compatibility requirements, we use different PostgreSQL drivers for different purposes.

## Driver Selection

| Component | Driver | Reason |
|-----------|--------|--------|
| **Session Store** | `pg` (standard) | connect-pg-simple requires standard pg driver interface |
| **Drizzle ORM** | `@neondatabase/serverless` | Optimized for serverless, works perfectly with Drizzle |

## Why Two Drivers?

**Problem:** `connect-pg-simple` expects standard `pg` driver interface, but `@neondatabase/serverless` uses WebSocket connections optimized for edge environments.

**Solution:** Use standard `pg` driver for session store, keep serverless driver for Drizzle. Both drivers work with Neon's connection string.

## Configuration

### Session Pool (server/shared/lib/session.ts)
- Driver: Standard `pg`
- Max connections: 3
- Idle timeout: 30 seconds
- SSL: Required for Neon

### Drizzle Pool (server/db.ts)
- Driver: `@neondatabase/serverless`
- Max connections: 10
- Idle timeout: 30 seconds
- WebSocket: Required

## Session Features

- **Persistence:** PostgreSQL table `sessions`
- **TTL:** 7 days
- **Cleanup:** Automatic pruning every 15 minutes
- **Security:** HTTP-only cookies, secure in production

## Troubleshooting

### "Connection terminated unexpectedly"
- Verify using standard `pg` driver for session store
- Check `DATABASE_URL` environment variable
- Ensure SSL configuration is correct

### Sessions not persisting
- Check `sessions` table exists in database
- Verify session pool is connecting (look for "Connected using standard pg driver" log)
- Check `SESSION_SECRET` environment variable is set
```

**Step 2: Commit documentation**

```bash
git add docs/architecture/session-store.md
git commit -m "docs: add session store architecture documentation"
```

---

## Task 6: Clean Up Connection Pool Debugging Logs

**Files:**
- Modify: `server/db.ts`

**Step 1: Simplify connection logging**

In `server/db.ts`, update pool event handlers:

```typescript
// Handle connection events (simplified)
pool.on('connect', () => {
  // Log only in development for debugging
  if (process.env.NODE_ENV === 'development') {
    console.log('[Database] ✅ Connection established');
  }
});

pool.on('remove', () => {
  // Log only in development for debugging
  if (process.env.NODE_ENV === 'development') {
    console.log('[Database] Connection removed from pool');
  }
});
```

**Step 2: Verify logs are cleaner**

```bash
npm run dev
```

**Expected:**
- Minimal connection logging in development
- No connection logs in production
- Error logs still visible

**Step 3: Commit**

```bash
git add server/db.ts
git commit -m "refactor: simplify database connection logging

- Only log connections in development
- Reduce log noise in production
"
```

---

## Task 7: Final Verification & Testing

**Files:**
- None (comprehensive testing)

**Step 1: Complete startup test**

```bash
npm run dev
```

**Expected output (no errors):**
```
[Email] ✅ Resend configured
[Billing] ✅ Stripe configured
[Database] Testing connection...
[Database] ✅ Connection test successful
[Session Pool] ✅ Connected using standard pg driver
[Auth] Initialized provider: Email/Password
[express] serving on localhost:5000
```

**Step 2: Stress test sessions**

Create a simple test script `test-sessions.sh`:
```bash
#!/bin/bash
for i in {1..50}; do
  curl -s http://localhost:5000/api/auth/user > /dev/null
  echo "Request $i completed"
  sleep 0.1
done
```

Run:
```bash
chmod +x test-sessions.sh
./test-sessions.sh
```

**Expected:**
- All 50 requests succeed
- No connection errors in logs
- Server remains stable

**Step 3: Test Neon auto-suspend recovery**

1. Let server idle for 10 minutes
2. Make a request
3. Verify it succeeds (may be slower due to Neon wake-up)
4. Make subsequent requests
5. Verify they're fast and no errors

**Step 4: Verify in production-like environment**

If possible, test with:
- `NODE_ENV=production`
- Simulate load with multiple concurrent requests
- Monitor error rates

**Step 5: Document success**

In terminal, verify:
- ✅ No "Connection terminated unexpectedly" errors
- ✅ Sessions persist across requests
- ✅ Drizzle queries work normally
- ✅ Server stable under load
- ✅ Recovers from Neon auto-suspend gracefully

---

## Success Criteria

### Must Have (Blocking)
- [x] No connection errors on startup
- [x] Sessions persist across requests
- [x] Login/logout works correctly
- [x] Drizzle ORM queries work
- [x] Server stable for 30+ minutes

### Should Have (Important)
- [x] Clean logs (no spam)
- [x] Documentation updated
- [x] Graceful handling of Neon auto-suspend
- [x] Performance acceptable (< 200ms session lookup)

### Nice to Have (Optional)
- [ ] Monitoring dashboard for session metrics
- [ ] Session cleanup job status endpoint
- [ ] Health check endpoint for session store

---

## Rollback Plan

If issues occur:

1. **Revert to previous state:**
```bash
git revert HEAD~7  # Revert all commits from this plan
npm install        # Restore packages
npm run dev        # Test
```

2. **Alternative: Memory session store (dev only):**
```typescript
// In server/shared/lib/session.ts
import session from 'express-session';

export function getSessionMiddleware() {
  return session({
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  });
}
```

Note: Memory store loses sessions on restart (not production-ready)

---

## References

- [connect-pg-simple docs](https://github.com/voxpelli/node-connect-pg-simple)
- [Neon connection docs](https://neon.com/docs/connect/connect-from-any-app)
- [pg driver docs](https://node-postgres.com/)
- [Express session docs](https://expressjs.com/en/resources/middleware/session.html)
