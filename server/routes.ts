import type { Express } from 'express';
import { createServer, type Server } from 'http';
import { storage } from './shared/storage';
import { authProviderManager } from './shared/lib/auth/provider-manager';
import { authenticate } from './shared/middleware/auth';
import { asyncHandler } from './shared/middleware/async-handler';

// Feature-first routes
import { healthRouter } from './features/health/health.routes';
import { userRouter } from './features/user/user.routes';
import { adminRouter } from './features/admin/admin.routes';
import { settingsRouter } from './features/settings/settings.routes';
import { invitationRouter } from './features/invitation/invitation.routes';
import { authRouter } from './features/auth/auth.routes';
import { billingRouter } from './features/billing/billing.routes';
import { agentRouter } from './features/ai/agent.routes';
import { supportRouter } from './features/support/support.routes';
import { supportChatService } from './features/support/support.service';
import { onboardingRouter } from './features/onboarding/onboarding.routes';

/**
 * Register all routes and initialize authentication
 *
 * This function:
 * 1. Initializes the auth provider (Replit Auth by default)
 * 2. Sets up auth routes (login, callback, logout)
 * 3. Registers feature routes
 *
 * @param app - Express application
 * @returns HTTP server instance
 */
export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize and setup auth provider
  const authProvider = authProviderManager.initialize();
  await authProvider.setup(app);

  console.log(`[Routes] Using auth provider: ${authProvider.metadata.name}`);

  // Initialize support chat service
  supportChatService.initialize();

  // Health check endpoints (no auth required)
  app.use('/api', healthRouter);

  // User info endpoint (required for client auth context)
  app.get('/api/auth/user', authenticate, asyncHandler(async (req, res) => {
    const userWithSubscription = await storage.getUserWithSubscription(req.userId!);
    if (!userWithSubscription) {
      return res.status(404).json({ message: 'User not found' });
    }
    const { password, ...sanitizedUser } = userWithSubscription;
    res.json(sanitizedUser);
  }));

  // Register feature routes
  app.use('/api/auth', authRouter); // Email/password authentication
  app.use('/api/user', userRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/settings', settingsRouter);
  app.use('/api/invitations', invitationRouter);
  app.use('/api/billing', billingRouter);
  app.use('/api/ai', agentRouter);
  app.use('/api/support', supportRouter);
  app.use('/api/onboarding', onboardingRouter);

  const httpServer = createServer(app);

  return httpServer;
}
