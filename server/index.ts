import express, { type Request, Response, NextFunction } from "express";
import cookieParser from "cookie-parser";
import path from "path";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { AppError } from "./shared/lib/errors";
import { emailService } from "./features/email/email.service";
import { getSessionMiddleware } from "./shared/lib/session";
import { startTokenCleanupJob, shutdownCleanupJob } from "./features/auth/auth.cleanup";
import { securityHeaders, corsMiddleware } from "./shared/middleware/security";

const app = express();

// Trust proxy for secure cookies behind reverse proxy (Replit, Vercel, etc.)
app.set('trust proxy', 1);

// Security middleware - must be applied early
app.use(securityHeaders);
app.use(corsMiddleware);

declare module 'http' {
  interface IncomingMessage {
    rawBody: unknown
  }
}
app.use(express.json({
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Session middleware - must be configured before auth routes
// Used by all auth providers (Replit OAuth, Email/Password, etc.)
app.use(getSessionMiddleware());

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  // Initialize database (supports both PGlite and Neon)
  const { initDatabase, testDatabaseConnection, getDatabaseMode } = await import('./db');
  await initDatabase();
  console.log(`[Server] Database mode: ${getDatabaseMode()}`);
  await testDatabaseConnection();

  const server = await registerRoutes(app);

  // Test endpoint for email service (temporary)
  app.get('/test-email', async (req, res) => {
    try {
      await emailService.sendTestEmail('nocodereviews@gmail.com');
      res.json({ success: true, message: 'Test email sent to nocodereviews@gmail.com!' });
    } catch (error: any) {
      console.error('[Test] Email test failed:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Global error handler
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    // Handle AppError instances
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({ error: err.message });
    }

    // Handle unexpected errors
    const status = err.status || err.statusCode || 500;
    const message = process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message || 'Internal server error';

    console.error('Unexpected error:', err);
    res.status(status).json({ error: message });
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // Start token cleanup job (runs daily)
  startTokenCleanupJob(
    24 * 60 * 60 * 1000, // 24 hours
    false // Don't run immediately on startup to avoid race conditions with newly created tokens
  );

  // Unhandled error handlers - prevent process crashes
  process.on('unhandledRejection', (reason, promise) => {
    console.error('⚠️  Unhandled Promise Rejection:', reason);
    console.error('Promise:', promise);
    // Don't exit - just log the error
  });

  process.on('uncaughtException', (error) => {
    console.error('⚠️  Uncaught Exception:', error);
    console.error('Stack:', error.stack);
    // Don't exit - just log the error
  });

  // Signal debugging - log ALL signals
  process.on('SIGTERM', () => {
    console.log('🛑 SIGTERM received - WHO SENT THIS?');
    console.trace('SIGTERM stack trace');
    shutdownCleanupJob();
    process.exit(0);
  });

  process.on('SIGINT', () => {
    console.log('🛑 SIGINT received (Ctrl+C)');
    shutdownCleanupJob();
    process.exit(0);
  });

  process.on('SIGHUP', () => {
    console.log('🛑 SIGHUP received');
  });

  process.on('exit', (code) => {
    console.log(`🛑 Process exiting with code: ${code}`);
  });

  process.on('beforeExit', (code) => {
    console.log(`⚠️  beforeExit triggered with code: ${code}`);
  });

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);

  // Use 0.0.0.0 for Replit (even in development) and production
  // Use localhost only for local development (Windows compatibility)
  const isReplit = !!process.env.REPL_ID;
  const host = process.env.NODE_ENV === 'development' && !isReplit ? 'localhost' : '0.0.0.0';

  server.listen({
    port,
    host,
    // reusePort only works on Linux, skip on Windows
    ...(process.platform !== 'win32' && { reusePort: true }),
  }, () => {
    log(`serving on ${host}:${port}`);
  });
})();
