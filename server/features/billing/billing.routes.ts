import { Router } from 'express';
import { authenticate } from '@server/shared/middleware/auth';
import { validate } from '@server/shared/middleware/validate';
import { asyncHandler } from '@server/shared/middleware/async-handler';
import * as handlers from './billing.handlers';
import * as schemas from './billing.schema';

export const billingRouter = Router();

/**
 * Create Stripe Checkout session
 * POST /api/billing/checkout
 */
billingRouter.post(
  '/checkout',
  authenticate,
  validate(schemas.createCheckoutSession),
  asyncHandler(handlers.createCheckoutSession)
);

/**
 * Get Stripe Customer Portal URL
 * GET /api/billing/portal
 */
billingRouter.get(
  '/portal',
  authenticate,
  asyncHandler(handlers.createPortalSession)
);

/**
 * Get Stripe Customer Portal URL for subscription update
 * GET /api/billing/portal/subscription-update
 */
billingRouter.get(
  '/portal/subscription-update',
  authenticate,
  asyncHandler(handlers.createSubscriptionUpdateSession)
);

/**
 * Get current subscription
 * GET /api/billing/subscription
 */
billingRouter.get(
  '/subscription',
  authenticate,
  asyncHandler(handlers.getSubscription)
);

/**
 * Get checkout session status
 * GET /api/billing/checkout-session/:sessionId
 *
 * Returns whether checkout session is complete and subscription is synced
 * Used for intelligent polling after checkout redirect
 */
billingRouter.get(
  '/checkout-session/:sessionId',
  authenticate,
  asyncHandler(handlers.getCheckoutSessionStatus)
);

/**
 * Cancel subscription
 * POST /api/billing/cancel
 */
billingRouter.post(
  '/cancel',
  authenticate,
  validate(schemas.cancelSubscription),
  asyncHandler(handlers.cancelSubscription)
);

/**
 * Get invoice history
 * GET /api/billing/invoices
 */
billingRouter.get(
  '/invoices',
  authenticate,
  asyncHandler(handlers.getInvoices)
);

/**
 * Get all pricing information from Stripe
 * GET /api/billing/prices
 */
billingRouter.get(
  '/prices',
  asyncHandler(handlers.getPrices)
);

/**
 * Update subscription plan (simple upgrade only - Stripe handles proration)
 * POST /api/billing/update-plan
 */
billingRouter.post(
  '/update-plan',
  authenticate,
  validate(schemas.updateSubscriptionPlan),
  asyncHandler(handlers.updateSubscriptionPlan)
);

/**
 * Stripe webhook endpoint
 * POST /api/billing/webhook
 * Note: Uses req.rawBody for signature verification (saved by global express.json middleware)
 */
billingRouter.post(
  '/webhook',
  asyncHandler(handlers.handleWebhook)
);
