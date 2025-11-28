import { z } from 'zod';

/**
 * Schema for creating checkout session
 * POST /api/billing/checkout
 *
 * Two options:
 * 1. Provide priceId directly (legacy)
 * 2. Provide tier + billingInterval (recommended - backend selects price ID)
 */
export const createCheckoutSession = z.object({
  priceId: z.string().min(1, 'Price ID is required').optional(),
  tier: z.enum(['pro', 'ultra']).optional(),
  billingInterval: z.enum(['monthly', 'yearly']).optional(),
  successUrl: z.string().url('Valid success URL is required').optional(),
  cancelUrl: z.string().url('Valid cancel URL is required').optional(),
  trialPeriodDays: z.number().int().min(0).max(30).optional(),
}).refine(
  (data) => data.priceId || (data.tier && data.billingInterval),
  {
    message: 'Either priceId or (tier + billingInterval) must be provided',
  }
);

export type CreateCheckoutSessionInput = z.infer<typeof createCheckoutSession>;

/**
 * Schema for canceling subscription
 * POST /api/billing/cancel
 */
export const cancelSubscription = z.object({
  cancelAtPeriodEnd: z.boolean().default(true),
});

export type CancelSubscriptionInput = z.infer<typeof cancelSubscription>;

/**
 * Schema for updating subscription plan (MVP: simple upgrade only)
 * POST /api/billing/update-plan
 */
export const updateSubscriptionPlan = z.object({
  tier: z.enum(['pro', 'ultra']),
  billingInterval: z.enum(['monthly', 'yearly']),
});

export type UpdateSubscriptionPlanInput = z.infer<typeof updateSubscriptionPlan>;

/**
 * Schema for webhook signature verification
 * POST /api/billing/webhook
 */
export const webhookSignature = z.object({
  signature: z.string().min(1),
  payload: z.string().min(1),
});

export type WebhookSignatureInput = z.infer<typeof webhookSignature>;
