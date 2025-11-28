import { Response } from 'express';
import { billingService } from './billing.service';
import { UnauthorizedError, NotFoundError, InternalServerError, ValidationError } from '@server/shared/lib/errors';
import { storage } from '@server/shared/storage';
import { emailService } from '../email/email.service';
import { PAYMENT_SUCCEEDED, PAYMENT_FAILED, TRIAL_ENDING, SUBSCRIPTION_CANCELED } from '../email/email.templates';
import { config } from '@server/shared/lib/config';
import { getPriceId } from './billing.config';
import type { AuthRequest } from '../auth/auth.types';
import type {
  CreateCheckoutSessionInput,
  CancelSubscriptionInput,
  UpdateSubscriptionPlanInput
} from './billing.schema';

/**
 * Create checkout session
 * POST /api/billing/checkout
 */
export async function createCheckoutSession(req: AuthRequest, res: Response) {
  if (!req.userId) {
    throw new UnauthorizedError();
  }

  const { priceId, tier, billingInterval, successUrl, cancelUrl, trialPeriodDays } = req.body as CreateCheckoutSessionInput;

  // Determine price ID
  let finalPriceId = priceId;

  // If tier and billingInterval provided, use config
  if (!finalPriceId && tier && billingInterval) {
    finalPriceId = getPriceId(tier, billingInterval);

    if (!finalPriceId) {
      throw new InternalServerError(`Price ID not configured for ${tier} ${billingInterval}`);
    }
  }

  if (!finalPriceId) {
    throw new InternalServerError('Price ID could not be determined');
  }

  // Check for existing active subscription to prevent duplicates
  const existingSubscription = await storage.getSubscriptionByUserId(req.userId);

  // Block checkout if user already has an active PAID subscription
  // Allow free tier users to upgrade via checkout (they don't have a Stripe subscription yet)
  if (existingSubscription &&
      existingSubscription.tier !== 'free' &&
      (existingSubscription.status === 'active' || existingSubscription.status === 'trialing')) {
    return res.status(400).json({
      error: 'ACTIVE_SUBSCRIPTION_EXISTS',
      message: 'You already have an active subscription. Please upgrade or downgrade your existing subscription instead.',
      currentTier: existingSubscription.tier,
      currentStatus: existingSubscription.status,
    });
  }

  const session = await billingService.createCheckoutSession(req.userId, {
    priceId: finalPriceId,
    successUrl: successUrl || '',
    cancelUrl: cancelUrl || '',
    trialPeriodDays,
  });

  res.json({
    message: 'Checkout session created',
    data: session,
  });
}

/**
 * Create customer portal session
 * GET /api/billing/portal
 */
export async function createPortalSession(req: AuthRequest, res: Response) {
  if (!req.userId) {
    throw new UnauthorizedError();
  }

  const returnUrl = req.query.returnUrl as string | undefined;

  const session = await billingService.createPortalSession(req.userId, returnUrl);

  res.json({
    message: 'Portal session created',
    data: session,
  });
}

/**
 * Create customer portal session for subscription update
 * GET /api/billing/portal/subscription-update
 */
export async function createSubscriptionUpdateSession(req: AuthRequest, res: Response) {
  if (!req.userId) {
    throw new UnauthorizedError();
  }

  const returnUrl = req.query.returnUrl as string | undefined;

  const session = await billingService.createSubscriptionUpdateSession(req.userId, returnUrl);

  res.json({
    message: 'Subscription update session created',
    data: session,
  });
}

/**
 * Get current subscription
 * GET /api/billing/subscription
 */
export async function getSubscription(req: AuthRequest, res: Response) {
  if (!req.userId) {
    throw new UnauthorizedError();
  }

  let subscription = await storage.getSubscriptionByUserId(req.userId);

  // Auto-create free tier subscription if user has none
  // This handles legacy users or users created before subscription auto-creation
  if (!subscription) {
    console.log(`[Billing] ✨ Auto-creating free tier subscription for user: ${req.userId}`);
    subscription = await storage.createSubscription({
      userId: req.userId,
      tier: 'free',
      status: 'active',
    });
  }

  res.json({
    message: 'Subscription retrieved',
    data: subscription,
  });
}

/**
 * Get checkout session status
 * GET /api/billing/checkout-session/:sessionId
 *
 * Validates checkout session with Stripe and returns sync status
 * Frontend uses this for intelligent polling after checkout redirect
 */
export async function getCheckoutSessionStatus(req: AuthRequest, res: Response) {
  if (!req.userId) {
    throw new UnauthorizedError();
  }

  const { sessionId } = req.params;

  if (!sessionId || !sessionId.startsWith('cs_')) {
    throw new ValidationError('Invalid checkout session ID');
  }

  try {
    // Retrieve session from Stripe
    const session = await billingService.getCheckoutSession(sessionId);

    // Validate that session belongs to this user
    const sessionUserId = session.metadata?.userId;
    if (sessionUserId !== req.userId) {
      throw new UnauthorizedError('Checkout session does not belong to this user');
    }

    // Check payment status
    const paymentComplete = session.payment_status === 'paid';

    if (!paymentComplete) {
      return res.json({
        status: 'pending',
        message: 'Payment not yet completed',
      });
    }

    // Payment complete - check if webhook has synced subscription
    const subscription = await storage.getSubscriptionByUserId(req.userId);

    if (!subscription) {
      // Webhook hasn't processed yet
      return res.json({
        status: 'processing',
        message: 'Payment complete, syncing subscription...',
      });
    }

    // Check if subscription matches the session tier
    const sessionTier = session.metadata?.tier || 'free';
    const isCorrectTier = subscription.tier === sessionTier;

    if (!isCorrectTier) {
      // Webhook hasn't updated tier yet
      return res.json({
        status: 'processing',
        message: 'Subscription exists but not yet updated',
      });
    }

    // All done - subscription synced
    return res.json({
      status: 'complete',
      message: 'Subscription activated',
      subscription: {
        tier: subscription.tier,
        status: subscription.status,
        billingInterval: subscription.billingInterval,
      },
    });
  } catch (error: any) {
    // If session not found or error retrieving
    if (error.type === 'StripeInvalidRequestError') {
      throw new NotFoundError('Checkout session not found');
    }
    throw error;
  }
}

/**
 * Cancel subscription
 * POST /api/billing/cancel
 */
export async function cancelSubscription(req: AuthRequest, res: Response) {
  if (!req.userId) {
    throw new UnauthorizedError();
  }

  const { cancelAtPeriodEnd } = req.body as CancelSubscriptionInput;

  const subscription = await storage.getSubscriptionByUserId(req.userId);

  if (!subscription) {
    throw new NotFoundError('No subscription found. Please contact support.');
  }

  // Free tier users cannot cancel (they don't have a paid subscription)
  if (subscription.tier === 'free' || !subscription.stripeSubscriptionId) {
    throw new ValidationError('You do not have an active paid subscription to cancel. You are currently on the free tier.');
  }

  // Cancel in Stripe
  await billingService.cancelSubscription(
    subscription.stripeSubscriptionId,
    cancelAtPeriodEnd
  );

  // Update local database
  await storage.updateSubscription(subscription.id, {
    cancelAtPeriodEnd,
  });

  res.json({
    message: cancelAtPeriodEnd
      ? 'Subscription will cancel at period end'
      : 'Subscription cancellation resumed',
    data: { cancelAtPeriodEnd },
  });
}

/**
 * Handle Stripe webhook
 * POST /api/billing/webhook
 */
export async function handleWebhook(req: AuthRequest, res: Response) {
  const signature = req.headers['stripe-signature'] as string;
  if (!signature) {
    throw new UnauthorizedError('Missing stripe-signature header');
  }

  // Use rawBody which is saved by express.json verify callback
  // (req.body is already parsed as JSON by global middleware)
  const rawBody = req.rawBody as Buffer;
  const payload = rawBody.toString('utf8');

  // Verify webhook
  const event = billingService.verifyWebhook(payload, signature);

  // Handle different event types
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as any;
      const userId = session.metadata?.userId;
      const customerId = session.customer as string;

      console.log(`[Billing] 🔍 DIAGNOSTIC: checkout.session.completed webhook`);
      console.log(`[Billing] 🔍   - Session ID: ${session.id}`);
      console.log(`[Billing] 🔍   - User ID from metadata: ${userId || 'MISSING'}`);
      console.log(`[Billing] 🔍   - Customer ID: ${customerId || 'MISSING'}`);
      console.log(`[Billing] 🔍   - Tier from metadata: ${session.metadata?.tier || 'MISSING'}`);
      console.log(`[Billing] 🔍   - BillingInterval from metadata: ${session.metadata?.billingInterval || 'MISSING'}`);

      if (!userId) {
        console.warn('[Billing] ⚠️  No userId in checkout session metadata');
        break;
      }

      if (!customerId) {
        console.warn('[Billing] ⚠️  No customer ID in checkout session');
        break;
      }

      console.log(`[Billing] ✅ Checkout completed: ${session.id} for user: ${userId}`);

      // Save customer ID to database
      // This links the Stripe customer to our user BEFORE subscription sync
      const existingSubscription = await storage.getSubscriptionByUserId(userId);

      if (existingSubscription) {
        // Update existing subscription with customer ID
        // For free tier users upgrading, also update the tier immediately from session metadata
        const updateData: any = {
          stripeCustomerId: customerId,
        };

        // If upgrading from free tier, update tier and billing interval from metadata
        if (existingSubscription.tier === 'free' && session.metadata?.tier && session.metadata.tier !== 'free') {
          updateData.tier = session.metadata.tier;
          updateData.billingInterval = session.metadata.billingInterval || null;
          updateData.status = 'active';
          console.log(`[Billing] 🎉 Upgrading user from free to ${session.metadata.tier}`);
        }

        await storage.updateSubscription(existingSubscription.id, updateData);
        console.log(`[Billing] ✅ Updated subscription with customer ID: ${customerId}`);
      } else {
        // Create new subscription record with customer ID and tier from metadata
        // The full subscription details will be synced when customer.subscription.created fires
        await storage.createSubscription({
          userId,
          stripeCustomerId: customerId,
          tier: session.metadata?.tier || 'free', // Extract from session metadata
          status: 'active', // Will be updated by subscription.created webhook
          billingInterval: session.metadata?.billingInterval || undefined,
        });
        console.log(`[Billing] ✅ Created subscription record with customer ID: ${customerId}, tier: ${session.metadata?.tier || 'free'}`);
      }
      break;
    }

    case 'customer.subscription.created':
    case 'customer.subscription.updated': {
      const subscription = event.data.object as any;
      await billingService.syncSubscription(subscription);

      // Apply any scheduled changes if period has renewed
      if (event.type === 'customer.subscription.updated') {
        // Sync cancel_at_period_end status from Stripe
        const dbSub = await storage.getSubscriptionByStripeSubscriptionId(subscription.id);
        if (dbSub && subscription.cancel_at_period_end !== dbSub.cancelAtPeriodEnd) {
          await storage.updateSubscription(dbSub.id, {
            cancelAtPeriodEnd: subscription.cancel_at_period_end,
          });
          console.log(`[Billing] ✅ Synced cancel_at_period_end: ${subscription.cancel_at_period_end} for subscription ${subscription.id}`);
        }

        await billingService.applyScheduledChanges(subscription.id);
      }
      break;
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object as any;

      const dbSubscription = await storage.getSubscriptionByStripeSubscriptionId(
        subscription.id
      );

      if (dbSubscription) {
        // Check if this was a scheduled downgrade to free
        const wasDowngradeToFree = dbSubscription.scheduledTier === 'free';

        if (wasDowngradeToFree) {
          // Downgrade: Set to free tier instead of deleting
          await storage.updateSubscription(dbSubscription.id, {
            tier: 'free',
            status: 'active',
            billingInterval: null,
            stripePriceId: null,
            stripeSubscriptionId: null,
            cancelAtPeriodEnd: false,
            scheduledTier: null,
            scheduledChangeDate: null,
            currentPeriodStart: null,
            currentPeriodEnd: null,
          });
          console.log(`[Billing] ✅ Downgraded user ${dbSubscription.userId} to free tier`);
        } else {
          // Regular cancellation: Sync status from Stripe
          await billingService.syncSubscription(subscription);
        }

        // Send cancellation email
        const user = await storage.getUser(dbSubscription.userId);
        if (user && user.email) {
          const cancelDate = new Date(subscription.current_period_end * 1000).toLocaleDateString();

          await emailService.sendEmail(
            SUBSCRIPTION_CANCELED({
              email: user.email,
              userName: user.firstName || 'there',
              cancelDate,
              locale: user.locale,
            })
          );
        }
      }
      break;
    }

    case 'invoice.paid': {
      const invoice = event.data.object as any;
      console.log(`[Billing] Invoice paid: ${invoice.id}`);

      // Apply any scheduled changes if period has renewed
      if (invoice.subscription) {
        await billingService.applyScheduledChanges(invoice.subscription);
      }

      // Get user from subscription
      const subscription = await storage.getSubscriptionByStripeSubscriptionId(
        invoice.subscription
      );

      if (subscription) {
        const user = await storage.getUser(subscription.userId);
        if (user && user.email) {
          // Send payment success email
          await emailService.sendEmail(
            PAYMENT_SUCCEEDED({
              email: user.email,
              userName: user.firstName || 'there',
              amount: invoice.amount_paid,
              currency: invoice.currency,
              invoiceUrl: invoice.hosted_invoice_url || `${config.app.url}/billing`,
              locale: user.locale,
            })
          );
        }
      }
      break;
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as any;
      console.log(`[Billing] Payment failed: ${invoice.id}`);

      // Get user from subscription
      const subscription = await storage.getSubscriptionByStripeSubscriptionId(
        invoice.subscription
      );

      if (subscription) {
        const user = await storage.getUser(subscription.userId);
        if (user && user.email) {
          // Create portal URL for payment update
          const portal = await billingService.createPortalSession(user.id);

          // Send payment failure email
          await emailService.sendEmail(
            PAYMENT_FAILED({
              email: user.email,
              userName: user.firstName || 'there',
              amount: invoice.amount_due,
              currency: invoice.currency,
              portalUrl: portal.url,
              locale: user.locale,
            })
          );
        }
      }
      break;
    }

    case 'customer.subscription.trial_will_end': {
      const subscription = event.data.object as any;
      console.log(`[Billing] Trial ending: ${subscription.id}`);

      const dbSubscription = await storage.getSubscriptionByStripeSubscriptionId(
        subscription.id
      );

      if (dbSubscription) {
        const user = await storage.getUser(dbSubscription.userId);
        if (user && user.email) {
          // Calculate days remaining
          const trialEnd = new Date(subscription.trial_end * 1000);
          const now = new Date();
          const daysRemaining = Math.ceil(
            (trialEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
          );

          // Send trial ending email
          await emailService.sendEmail(
            TRIAL_ENDING({
              email: user.email,
              userName: user.firstName || 'there',
              daysRemaining,
              billingUrl: `${config.app.url}/billing`,
              locale: user.locale,
            })
          );
        }
      }
      break;
    }

    default:
      console.log(`[Billing] Unhandled event type: ${event.type}`);
  }

  res.json({ received: true });
}

/**
 * Get invoice history
 * GET /api/billing/invoices
 */
export async function getInvoices(req: AuthRequest, res: Response) {
  if (!req.userId) {
    throw new UnauthorizedError();
  }

  const subscription = await storage.getSubscriptionByUserId(req.userId);

  if (!subscription || !subscription.stripeCustomerId) {
    res.json({
      message: 'No invoices found',
      data: [],
    });
    return;
  }

  // Get invoices from Stripe
  const invoices = await billingService.getInvoices(subscription.stripeCustomerId);

  const formattedInvoices = invoices.map((invoice) => ({
    id: invoice.id,
    amount: invoice.amount_paid,
    currency: invoice.currency,
    status: invoice.status,
    created: new Date(invoice.created * 1000),
    pdfUrl: invoice.invoice_pdf,
    hostedUrl: invoice.hosted_invoice_url,
  }));

  res.json({
    message: 'Invoices retrieved',
    data: formattedInvoices,
  });
}

/**
 * Get all pricing information from Stripe
 * GET /api/billing/prices
 */
export async function getPrices(req: AuthRequest, res: Response) {
  const prices = await billingService.getAllPrices();

  res.json({
    message: 'Prices retrieved from Stripe',
    data: prices,
  });
}

/**
 * Update subscription plan (MVP: Simple upgrade - Stripe handles proration)
 * POST /api/billing/update-plan
 */
export async function updateSubscriptionPlan(req: AuthRequest, res: Response) {
  if (!req.userId) {
    throw new UnauthorizedError();
  }

  const { tier, billingInterval } = req.body as UpdateSubscriptionPlanInput;

  // Get current subscription
  const subscription = await storage.getSubscriptionByUserId(req.userId);

  if (!subscription) {
    throw new NotFoundError('No subscription found. Please contact support.');
  }

  // Free tier users should use checkout flow
  if (!subscription.stripeSubscriptionId) {
    throw new ValidationError('Please use the checkout flow to subscribe to a paid plan.');
  }

  // Get new price ID
  const priceId = getPriceId(tier, billingInterval);
  if (!priceId) {
    throw new InternalServerError(`Price ID not configured for ${tier} ${billingInterval}`);
  }

  // Use Stripe's native subscription update (Stripe handles proration automatically)
  await billingService.simpleUpgradeSubscription(subscription.stripeSubscriptionId, priceId);

  res.json({
    message: 'Subscription upgraded successfully. Stripe has applied proration automatically.',
    data: {
      tier,
      billingInterval,
    },
  });
}
