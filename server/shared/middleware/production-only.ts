/**
 * Production-only middleware
 *
 * Blocks certain endpoints in production mode to prevent runtime changes
 * that should only happen at build time.
 */

import type { Request, Response, NextFunction } from "express";

/**
 * Middleware to block endpoint in production mode
 * Returns 404 or 403 when NODE_ENV=production
 */
export function blockInProduction(message?: string) {
  return (_req: Request, res: Response, next: NextFunction) => {
    if (process.env.NODE_ENV === "production") {
      return res.status(404).json({
        error: "Not Found",
        message: message || "This endpoint is disabled in production. Themes are compiled at build time.",
        hint: "To change the theme in production: Update theme in development → Deploy new build"
      });
    }
    next();
  };
}

/**
 * Check if running in production mode
 */
export function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

/**
 * Check if running in development mode
 */
export function isDevelopment(): boolean {
  return process.env.NODE_ENV !== "production";
}
