/**
 * Async Handler Middleware
 *
 * Wraps async route handlers to catch errors and pass them to Express error handling middleware.
 * This prevents unhandled promise rejections that crash the server.
 */

import type { Request, Response, NextFunction, RequestHandler } from "express";

/**
 * Wraps an async route handler to catch errors
 * @param fn - Async route handler function
 * @returns Express middleware that catches errors
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
