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
