import session from 'express-session';
import connectPg from 'connect-pg-simple';
import { Pool } from 'pg'; // Standard pg driver for session store
import MemoryStore from 'memorystore';

/**
 * Shared Session Configuration
 *
 * Provides session middleware with appropriate store based on database mode:
 * - Neon/PostgreSQL: PostgreSQL-backed session store (persistent)
 * - PGlite: Memory store (development only, sessions lost on restart)
 *
 * Environment Variables Required:
 * - DATABASE_URL: PostgreSQL connection string (for Neon mode)
 * - SESSION_SECRET: Secret for session encryption (min 32 characters)
 * - NODE_ENV: Environment (affects cookie security settings)
 * - DB_MODE: 'pglite' or 'neon' (optional, auto-detected)
 */

// Determine database mode
const DB_MODE = process.env.DB_MODE || (process.env.DATABASE_URL ? 'neon' : 'pglite');

/**
 * Create session pool for PostgreSQL mode
 */
function createSessionPool(): Pool | null {
  if (DB_MODE === 'pglite' || !process.env.DATABASE_URL) {
    return null;
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 3, // Small pool for session operations
    idleTimeoutMillis: 30000, // 30 seconds
    connectionTimeoutMillis: 10000,
    ssl: {
      rejectUnauthorized: false, // Required for Neon
    },
  });

  // Handle session pool errors
  pool.on('error', (err) => {
    console.error('[Session Pool] Error:', err.message);
  });

  // Log successful connection for debugging
  pool.on('connect', () => {
    console.log('[Session Pool] ✅ Connected using standard pg driver');
  });

  return pool;
}

// Initialize session pool (null for PGlite mode)
const sessionPool = createSessionPool();

/**
 * Get session middleware configured with appropriate store
 *
 * Session features:
 * - 7-day TTL (time to live)
 * - PostgreSQL persistence (Neon mode) or Memory store (PGlite mode)
 * - HTTP-only cookies (prevents XSS)
 * - Secure cookies in production (HTTPS)
 * - Auto-cleanup of expired sessions
 */
export function getSessionMiddleware() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week in milliseconds

  let store: session.Store;

  if (DB_MODE === 'pglite' || !sessionPool) {
    // Use memory store for PGlite mode
    console.log('[Session] Using memory store (PGlite mode - sessions not persistent)');
    const MemStore = MemoryStore(session);
    store = new MemStore({
      checkPeriod: 86400000, // prune expired entries every 24h
    });
  } else {
    // Use PostgreSQL store for Neon mode
    console.log('[Session] Using PostgreSQL store (Neon mode)');
    const pgStore = connectPg(session);
    store = new pgStore({
      pool: sessionPool,
      createTableIfMissing: true,
      ttl: sessionTtl,
      tableName: 'sessions',
      pruneSessionInterval: 60 * 15, // Prune every 15 minutes
      errorLog: (error) => {
        console.error('[Session Store] Error:', error.message);
      },
    });

    // Handle session store errors
    store.on?.('error', (err: Error) => {
      console.error('[Session Store] Unexpected error:', err.message);
    });
  }

  return session({
    secret: process.env.SESSION_SECRET || 'dev-secret-change-in-production',
    store,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // HTTPS in production, HTTP in dev
      sameSite: 'lax', // Allow cookie on same-site navigation (redirects)
      maxAge: sessionTtl,
    },
  });
}

/**
 * Get current session store mode
 */
export function getSessionStoreMode(): 'memory' | 'postgresql' {
  return DB_MODE === 'pglite' ? 'memory' : 'postgresql';
}
