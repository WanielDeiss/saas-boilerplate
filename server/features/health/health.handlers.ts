import { Request, Response } from 'express';
import { db } from '../../db';
import { sql } from 'drizzle-orm';

/**
 * Health check endpoint
 * Verifies application and database connectivity
 */
export async function healthCheck(req: Request, res: Response) {
  try {
    // Test database connection
    await db.execute(sql`SELECT 1`);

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
