import { drizzle as drizzleNeon } from 'drizzle-orm/neon-serverless';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { Pool, neonConfig } from '@neondatabase/serverless';
import { PGlite } from '@electric-sql/pglite';
import ws from "ws";
import * as schema from "@shared/schema";
import path from 'path';
import fs from 'fs';

// Determine database mode from environment
const DB_MODE = process.env.DB_MODE || (process.env.DATABASE_URL ? 'neon' : 'pglite');

// PGlite data directory (relative to project root)
const PGLITE_DATA_DIR = process.env.PGLITE_DATA_DIR || './data/pglite';

// Configure Neon for WebSocket support
neonConfig.webSocketConstructor = ws;
// Note: fetchConnectionCache is deprecated and now always true

// Lazy initialization
let _pool: Pool | null = null;
let _pglite: PGlite | null = null;
let _db: ReturnType<typeof drizzleNeon> | ReturnType<typeof drizzlePglite> | null = null;

/**
 * Initialize PGlite (embedded PostgreSQL)
 */
async function initPglite(): Promise<PGlite> {
  if (!_pglite) {
    // Ensure data directory exists
    const dataDir = path.resolve(PGLITE_DATA_DIR);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    console.log('[Database] Initializing PGlite (embedded PostgreSQL)...');
    console.log(`[Database] Data directory: ${dataDir}`);

    _pglite = new PGlite(dataDir);

    console.log('[Database] ✅ PGlite initialized');
  }
  return _pglite;
}

/**
 * Initialize Neon Pool
 */
function initNeonPool(): Pool {
  if (!_pool) {
    if (!process.env.DATABASE_URL) {
      throw new Error(
        "DATABASE_URL must be set. Did you forget to provision a database?",
      );
    }

    _pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });

    _pool.on('error', (err) => {
      console.error('[Database] Unexpected pool error:', err.message);
    });

    _pool.on('connect', () => {
      if (process.env.NODE_ENV === 'development') {
        console.log('[Database] ✅ Neon connection established');
      }
    });

    _pool.on('remove', () => {
      if (process.env.NODE_ENV === 'development') {
        console.log('[Database] Connection removed from pool');
      }
    });
  }
  return _pool;
}

/**
 * Get the database instance (lazy initialization)
 */
async function initDb() {
  if (!_db) {
    if (DB_MODE === 'pglite') {
      const pglite = await initPglite();
      _db = drizzlePglite({ client: pglite, schema });
    } else {
      const pool = initNeonPool();
      _db = drizzleNeon({ client: pool, schema });
    }
  }
  return _db;
}

// For synchronous access (after initialization)
let _dbSync: ReturnType<typeof drizzleNeon> | ReturnType<typeof drizzlePglite> | null = null;

/**
 * Initialize database - must be called before using db
 */
export async function initDatabase() {
  _dbSync = await initDb();
  return _dbSync;
}

/**
 * Get database instance (synchronous - requires initDatabase to be called first)
 */
function getDb() {
  if (!_dbSync) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return _dbSync;
}

// Export db as proxy for lazy access
export const db = new Proxy({} as ReturnType<typeof drizzleNeon>, {
  get(_target, prop) {
    return (getDb() as any)[prop];
  }
});

// Export pool for Neon mode (for session store compatibility)
export const pool = new Proxy({} as Pool, {
  get(_target, prop) {
    if (DB_MODE === 'pglite') {
      throw new Error('Pool is not available in PGlite mode. Use a different session store.');
    }
    return (initNeonPool() as any)[prop];
  }
});

/**
 * Test database connection
 */
export async function testDatabaseConnection() {
  try {
    console.log(`[Database] Testing connection (mode: ${DB_MODE})...`);

    if (DB_MODE === 'pglite') {
      const pglite = await initPglite();
      await pglite.query('SELECT 1');
      console.log('[Database] ✅ PGlite connection test successful');
    } else {
      const p = initNeonPool();
      const client = await p.connect();
      await client.query('SELECT 1');
      client.release();
      console.log('[Database] ✅ Neon connection test successful');
    }
    return true;
  } catch (error: any) {
    console.error('[Database] ❌ Connection test failed:', error.message);
    return false;
  }
}

/**
 * Get current database mode
 */
export function getDatabaseMode(): 'pglite' | 'neon' {
  return DB_MODE as 'pglite' | 'neon';
}

/**
 * Check if using PGlite
 */
export function isPglite(): boolean {
  return DB_MODE === 'pglite';
}
