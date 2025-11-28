/**
 * Billing Service
 * Handles Stripe API interactions for subscriptions
 * Implements Singleton Pattern
 */

import Stripe from 'stripe';
import { config } from '@server/shared/lib/config';
import { storage } from '@server/shared/storage';
import { InternalServerError, NotFoundError, ValidationError } from '@server/shared/lib/errors';
import { STRIPE_API_VERSION } from '@server/shared/lib/stripe-config';
import type {
  CheckoutSessionRequest,
  CheckoutSessionResponse,
  PortalSessionResponse,
  SubscriptionSyncData,
  StripeWebhookEvent
} from './billing.types';

export class BillingService {
  private stripe: Stripe | null = null;
  private isConfigured: boolean = false;
  private mode: 'test' | 'live' | null = null;

  constructor() {
    if (!config.stripe) {
      console.warn('[Billing] ⚠️  Stripe not configured. Subscription features disabled.');
      return;
    }

    // Detect mode from secret key
    this.mode = config.stripe.secretKey.startsWith('sk_test_') ? 'test' : 'live';

    // Validate publishable key matches secret key mode
    const expectedPkPrefix = this.mode === 'test' ? 'pk_test_' : 'pk_live_';
    if (!config.stripe.publishableKey.startsWith(expectedPkPrefix)) {
      console.error(
        `[Billing] ❌ Mode mismatch! Secret key is ${this.mode} mode but publishable key is not.`
      );
      console.error(
        `[Billing] Expected publishable key to start with: ${expectedPkPrefix}`
      );
      throw new Error('Stripe configuration error: publishable key does not match secret key mode');
    }

    this.stripe = new Stripe(config.stripe.secretKey, {
      apiVersion: STRIPE_API_VERSION,
      typescript: true,
    });

    this.isConfigured = true;
    console.log(`[Billing] ✅ Stripe configured in ${this.mode} mode`);

    // Validate price IDs if configured
    this.validatePriceConfiguration();
  }

  /**
   * Check if Stripe is configured
   */
  private ensureConfigured(): Stripe {
    if (!this.isConfigured || !this.stripe) {
      throw new InternalServerError('Stripe is not configured');
    }
    return this.stripe;
  }

  /**
   * Create Stripe Checkout Session for subscription
   */
  async createCheckoutSession(
    userId: string,
    request: CheckoutSessionRequest
  ): Promise<CheckoutSessionResponse> {
    const stripe = this.ensureConfigured();

    try {
      // Get or create Stripe customer
      const user = await storage.getUserWithSubscription(userId);
      if (!user) {
        throw new NotFoundError('User not found');
      }

      let customerId = user.subscription?.stripeCustomerId;

      // Customer deduplication: Search Stripe if no customer in DB
      if (!customerId && user.email) {
        console.log(`[Billing] 🔍 Searching for existing Stripe customer: ${user.email}`);

        const customers = await stripe.customers.search({
          query: `email:'${user.email}'`,
        });

        if (customers.data.length > 0) {
          customerId = customers.data[0].id;
          console.log(`[Billing] ♻️  Found existing customer in Stripe: ${customerId}`);

          // Save to DB for future lookups
          const subscription = await storage.getSubscriptionByUserId(userId);
          if (subscription) {
            await storage.updateSubscription(subscription.id, {
              stripeCustomerId: customerId,
            });
          } else {
            await storage.createSubscription({
              userId,
              stripeCustomerId: customerId,
              tier: 'free',
              status: 'active',
            });
          }
          console.log(`[Billing] 💾 Saved customer ID to database`);
        }
      }

      // Smart customer handling:
      // - If user has existing Stripe customer → reuse it (e.g., previous subscription)
      // - If not → let Stripe auto-create during checkout (only after payment succeeds)
      const sessionConfig: Stripe.Checkout.SessionCreateParams = {
        mode: 'subscription',
        payment_method_types: ['card'],
        line_items: [
          {
            price: request.priceId,
            quantity: 1,
          },
        ],
        success_url: request.successUrl || `${config.app.url}/billing?success=true`,
        cancel_url: request.cancelUrl || `${config.app.url}/billing?canceled=true`,
        subscription_data: {
          ...(request.trialPeriodDays
            ? { trial_period_days: request.trialPeriodDays }
            : {}),
          metadata: {
            userId,
            tier: this.mapPriceIdToTier(request.priceId),
            billingInterval: this.mapPriceIdToBillingInterval(request.priceId) || 'monthly',
          },
        },
        metadata: {
          userId,
          tier: this.mapPriceIdToTier(request.priceId),
          billingInterval: this.mapPriceIdToBillingInterval(request.priceId) || 'monthly',
        },
      };

      // Use found/existing customer or let Stripe auto-create
      if (customerId) {
        sessionConfig.customer = customerId;
        console.log(`[Billing] ✅ Using customer: ${customerId}`);
      } else {
        sessionConfig.customer_email = user.email || undefined;
        console.log(`[Billing] ✨ Stripe will auto-create customer for: ${user.email}`);
      }

      // Create checkout session
      const session = await stripe.checkout.sessions.create(sessionConfig);

      console.log(`[Billing] ✅ Created checkout session: ${session.id}`);

      return {
        sessionId: session.id,
        url: session.url!,
      };
    } catch (error) {
      this.logStripeError('Create checkout session', error);
      throw new InternalServerError('Failed to create checkout session');
    }
  }

  /**
   * Retrieve checkout session from Stripe
   * Used to validate session status and payment completion
   */
  async getCheckoutSession(sessionId: string): Promise<Stripe.Checkout.Session> {
    const stripe = this.ensureConfigured();

    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId, {
        expand: ['customer', 'subscription'],
      });

      console.log(`[Billing] ✅ Retrieved checkout session: ${sessionId}, payment_status: ${session.payment_status}`);
      return session;
    } catch (error) {
      this.logStripeError('Get checkout session', error);
      throw new InternalServerError('Failed to retrieve checkout session');
    }
  }

  /**
   * Create Stripe Customer Portal session
   */
  async createPortalSession(userId: string, returnUrl?: string): Promise<PortalSessionResponse> {
    const stripe = this.ensureConfigured();

    try {
      const user = await storage.getUserWithSubscription(userId);
      if (!user) {
        throw new NotFoundError('User not found');
      }

      const customerId = user.subscription?.stripeCustomerId;
      if (!customerId) {
        throw new ValidationError('You do not have an active paid subscription. Please upgrade to access the customer portal.');
      }

      const session = await stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: returnUrl || `${config.app.url}/billing`,
      });

      console.log(`[Billing] ✅ Created portal session for customer: ${customerId}`);

      return {
        url: session.url,
      };
    } catch (error) {
      this.logStripeError('Create portal session', error);
      throw new InternalServerError('Failed to create portal session');
    }
  }

  /**
   * Create Stripe Customer Portal session for subscription update
   * Returns direct URL to subscription update page
   */
  async createSubscriptionUpdateSession(userId: string, returnUrl?: string): Promise<PortalSessionResponse> {
    const stripe = this.ensureConfigured();

    try {
      const user = await storage.getUserWithSubscription(userId);
      if (!user) {
        throw new NotFoundError('User not found');
      }

      const customerId = user.subscription?.stripeCustomerId;
      const subscriptionId = user.subscription?.stripeSubscriptionId;

      if (!customerId || !subscriptionId) {
        throw new ValidationError('You do not have an active paid subscription.');
      }

      // Create portal session with flow_data to go directly to subscription update
      const session = await stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: returnUrl || `${config.app.url}/billing`,
        flow_data: {
          type: 'subscription_update',
          subscription_update: {
            subscription: subscriptionId,
          },
        },
      });

      console.log(`[Billing] ✅ Created subscription update session for: ${subscriptionId}`);

      return {
        url: session.url,
      };
    } catch (error) {
      this.logStripeError('Create subscription update session', error);
      throw new InternalServerError('Failed to create subscription update session');
    }
  }

  /**
   * Verify Stripe webhook signature
   */
  verifyWebhook(payload: string, signature: string): Stripe.Event {
    const stripe = this.ensureConfigured();

    if (!config.stripe?.webhookSecret) {
      throw new InternalServerError('Stripe webhook secret not configured');
    }

    try {
      const event = stripe.webhooks.constructEvent(
        payload,
        signature,
        config.stripe.webhookSecret
      );

      console.log(`[Billing] ✅ Verified webhook: ${event.type}`);
      return event;
    } catch (error) {
      console.error('[Billing] ❌ Webhook verification failed:', error);
      throw new ValidationError('Invalid webhook signature');
    }
  }

  /**
   * Map Stripe price ID to subscription tier
   */
  private mapPriceIdToTier(priceId: string): 'free' | 'pro' | 'ultra' {
    if (!config.stripe) return 'free';

    if (
      priceId === config.stripe.priceIdProMonthly ||
      priceId === config.stripe.priceIdProYearly
    ) {
      return 'pro';
    }

    if (
      priceId === config.stripe.priceIdUltraMonthly ||
      priceId === config.stripe.priceIdUltraYearly
    ) {
      return 'ultra';
    }

    return 'free';
  }

  /**
   * Map Stripe price ID to billing interval
   */
  private mapPriceIdToBillingInterval(priceId: string): 'monthly' | 'yearly' | null {
    if (!config.stripe) return null;

    if (priceId === config.stripe.priceIdProMonthly || priceId === config.stripe.priceIdUltraMonthly) {
      return 'monthly';
    }

    if (priceId === config.stripe.priceIdProYearly || priceId === config.stripe.priceIdUltraYearly) {
      return 'yearly';
    }

    return null;
  }

  /**
   * Sync subscription from Stripe to database
   */
  async syncSubscription(stripeSubscription: Stripe.Subscription): Promise<void> {
    try {
      const sub = stripeSubscription as any; // Stripe webhook objects have snake_case properties
      const userId = sub.metadata?.userId;
      if (!userId) {
        console.warn('[Billing] ⚠️  No userId in subscription metadata');
        return;
      }

      const priceId = sub.items?.data?.[0]?.price?.id;
      if (!priceId) {
        console.warn('[Billing] ⚠️  No price ID in subscription');
        return;
      }

      // FIX: Prefer tier/billingInterval from subscription metadata (most reliable)
      // Fallback to price ID mapping only if metadata is missing
      const tierFromMetadata = sub.metadata?.tier as ('free' | 'pro' | 'ultra') | undefined;
      const billingIntervalFromMetadata = sub.metadata?.billingInterval as ('monthly' | 'yearly') | undefined;

      const tier = tierFromMetadata || this.mapPriceIdToTier(priceId);
      const billingInterval = billingIntervalFromMetadata || this.mapPriceIdToBillingInterval(priceId);

      console.log(`[Billing] ✅ Syncing subscription: ${sub.id}`);
      console.log(`[Billing]   - User ID: ${userId}`);
      console.log(`[Billing]   - Tier: ${tier} (from ${tierFromMetadata ? 'metadata' : 'price mapping'})`);
      console.log(`[Billing]   - Billing Interval: ${billingInterval || 'N/A'} (from ${billingIntervalFromMetadata ? 'metadata' : 'price mapping'})`);

      const syncData: SubscriptionSyncData = {
        stripeCustomerId: sub.customer as string,
        stripeSubscriptionId: sub.id,
        stripePriceId: priceId,
        status: sub.status,
        currentPeriodStart: new Date(sub.current_period_start * 1000),
        currentPeriodEnd: new Date(sub.current_period_end * 1000),
        cancelAtPeriodEnd: sub.cancel_at_period_end || false,
        tier,
        billingInterval: billingInterval || undefined,
      };

      // Get existing subscription
      const existingSubscription = await storage.getSubscriptionByUserId(userId);

      if (existingSubscription) {
        // Update existing
        await storage.updateSubscription(existingSubscription.id, syncData);
        console.log(`[Billing] ✅ Updated subscription for user: ${userId}`);
      } else {
        // Create new
        await storage.createSubscription({
          userId,
          ...syncData,
        });
        console.log(`[Billing] ✅ Created subscription for user: ${userId}`);
      }
    } catch (error) {
      console.error('[Billing] ❌ Failed to sync subscription:', error);
      throw error;
    }
  }

  /**
   * Cancel or resume subscription
   */
  async cancelSubscription(subscriptionId: string, cancelAtPeriodEnd: boolean): Promise<void> {
    const stripe = this.ensureConfigured();

    await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: cancelAtPeriodEnd,
    });

    console.log(
      `[Billing] ${cancelAtPeriodEnd ? '⏸️' : '▶️'} Subscription ${subscriptionId} cancellation ${
        cancelAtPeriodEnd ? 'scheduled' : 'resumed'
      }`
    );
  }

  /**
   * Get invoices for customer
   */
  async getInvoices(customerId: string): Promise<any[]> {
    const stripe = this.ensureConfigured();

    const invoices = await stripe.invoices.list({
      customer: customerId,
      limit: 100,
    });

    return invoices.data;
  }

  /**
   * Get all pricing information from Stripe
   * Returns prices and product details for all tiers
   */
  async getAllPrices(): Promise<{
    free: {
      price: number;
      description: string;
      features: string[];
      limits: { apiCalls: number; storage: number };
    };
    pro: {
      priceMonthly: number;
      priceYearly: number;
      priceIdMonthly: string | null;
      priceIdYearly: string | null;
      currency: string;
      description: string;
      features: string[];
      limits: { apiCalls: number; storage: number };
      savingsPercent?: number;
    };
    ultra: {
      priceMonthly: number;
      priceYearly: number;
      priceIdMonthly: string | null;
      priceIdYearly: string | null;
      currency: string;
      description: string;
      features: string[];
      limits: { apiCalls: number; storage: number };
    };
  }> {
    const stripe = this.ensureConfigured();

    try {
      // Fetch prices from Stripe in parallel
      const [proMonthlyPrice, proYearlyPrice, ultraMonthlyPrice, ultraYearlyPrice] = await Promise.all([
        config.stripe?.priceIdProMonthly
          ? stripe.prices.retrieve(config.stripe.priceIdProMonthly, {
              expand: ['product'],
            })
          : null,
        config.stripe?.priceIdProYearly
          ? stripe.prices.retrieve(config.stripe.priceIdProYearly, {
              expand: ['product'],
            })
          : null,
        config.stripe?.priceIdUltraMonthly
          ? stripe.prices.retrieve(config.stripe.priceIdUltraMonthly, {
              expand: ['product'],
            })
          : null,
        config.stripe?.priceIdUltraYearly
          ? stripe.prices.retrieve(config.stripe.priceIdUltraYearly, {
              expand: ['product'],
            })
          : null,
      ]);

      // Extract product details and features
      const proProduct = proMonthlyPrice?.product as Stripe.Product | null;
      const ultraProduct = ultraMonthlyPrice?.product as Stripe.Product | null;

      // Calculate savings percentage
      let savingsPercent: number | undefined;
      if (proMonthlyPrice && proYearlyPrice) {
        const monthlyAnnual = (proMonthlyPrice.unit_amount || 0) * 12;
        const yearlyTotal = proYearlyPrice.unit_amount || 0;
        savingsPercent = Math.round(((monthlyAnnual - yearlyTotal) / monthlyAnnual) * 100);
      }

      // Extract features from product metadata or marketing features
      const getFeatures = (product: Stripe.Product | null, defaultFeatures: string[]): string[] => {
        if (!product) return defaultFeatures;

        // Try marketing_features first (Stripe built-in)
        if (product.marketing_features && product.marketing_features.length > 0) {
          return product.marketing_features.map((f) => f.name || '').filter(Boolean);
        }

        // Try custom metadata
        if (product.metadata?.features) {
          try {
            return JSON.parse(product.metadata.features);
          } catch {
            // If not JSON, split by comma
            return product.metadata.features.split(',').map((s) => s.trim());
          }
        }

        return defaultFeatures;
      };

      const proFeatures = getFeatures(proProduct, [
        '10,000 API calls per month',
        '100 GB storage',
        'Priority support',
        'Advanced features',
        '14-day free trial',
      ]);

      const ultraFeatures = getFeatures(ultraProduct, [
        'Unlimited API calls',
        'Unlimited storage',
        'Dedicated support',
        'Custom integrations',
        'SLA guarantee',
      ]);

      return {
        free: {
          price: 0,
          description: 'Perfect for getting started',
          features: [
            '100 API calls per month',
            '1 GB storage',
            'Basic support',
            'Community access',
          ],
          limits: {
            apiCalls: 100,
            storage: 1,
          },
        },
        pro: {
          priceMonthly: (proMonthlyPrice?.unit_amount || 2900) / 100,
          priceYearly: (proYearlyPrice?.unit_amount || 29000) / 100,
          priceIdMonthly: config.stripe?.priceIdProMonthly || null,
          priceIdYearly: config.stripe?.priceIdProYearly || null,
          currency: proMonthlyPrice?.currency || 'usd',
          description: proProduct?.description || 'For professionals and growing teams',
          features: proFeatures,
          limits: {
            apiCalls: 10000,
            storage: 100,
          },
          savingsPercent,
        },
        ultra: {
          priceMonthly: (ultraMonthlyPrice?.unit_amount || 9900) / 100,
          priceYearly: (ultraYearlyPrice?.unit_amount || 99000) / 100,
          priceIdMonthly: config.stripe?.priceIdUltraMonthly || null,
          priceIdYearly: config.stripe?.priceIdUltraYearly || null,
          currency: ultraMonthlyPrice?.currency || 'usd',
          description: ultraProduct?.description || 'For large organizations with custom needs',
          features: ultraFeatures,
          limits: {
            apiCalls: -1, // Unlimited
            storage: -1, // Unlimited
          },
        },
      };
    } catch (error) {
      this.logStripeError('Get all prices', error);

      // Return fallback prices if Stripe API fails
      console.warn('[Billing] ⚠️  Using fallback pricing due to Stripe error');
      return {
        free: {
          price: 0,
          description: 'Perfect for getting started',
          features: [
            '100 API calls per month',
            '1 GB storage',
            'Basic support',
          ],
          limits: { apiCalls: 100, storage: 1 },
        },
        pro: {
          priceMonthly: 29,
          priceYearly: 290,
          priceIdMonthly: null,
          priceIdYearly: null,
          currency: 'usd',
          description: 'For professionals and growing teams',
          features: [
            '10,000 API calls per month',
            '100 GB storage',
            'Priority support',
            '14-day free trial',
          ],
          limits: { apiCalls: 10000, storage: 100 },
          savingsPercent: 17,
        },
        ultra: {
          priceMonthly: 99,
          priceYearly: 990,
          priceIdMonthly: null,
          priceIdYearly: null,
          currency: 'usd',
          description: 'For large organizations with custom needs',
          features: [
            'Unlimited API calls',
            'Unlimited storage',
            'Dedicated support',
            'SLA guarantee',
          ],
          limits: { apiCalls: -1, storage: -1 },
        },
      };
    }
  }

  /**
   * MVP: Simple subscription upgrade - Stripe handles all proration
   * Used for Pro → Enterprise upgrades or interval changes
   */
  async simpleUpgradeSubscription(subscriptionId: string, newPriceId: string): Promise<void> {
    const stripe = this.ensureConfigured();

    try {
      const subscription = await stripe.subscriptions.retrieve(subscriptionId);
      const itemId = subscription.items.data[0]?.id;

      if (!itemId) {
        throw new InternalServerError('Subscription has no items');
      }

      // Update subscription in Stripe - Stripe handles proration automatically
      const updated = await stripe.subscriptions.update(subscriptionId, {
        items: [
          {
            id: itemId,
            price: newPriceId,
          },
        ],
        proration_behavior: 'create_prorations', // Stripe calculates and invoices proration
      });

      console.log(`[Billing] ✅ Stripe subscription updated: ${subscriptionId}`);

      // ✅ FIX: Update database immediately after Stripe update
      const dbSubscription = await storage.getSubscriptionByStripeSubscriptionId(subscriptionId);
      if (dbSubscription) {
        // Parse tier and interval from price ID
        const { getTierFromPriceId } = require('./billing.config');
        const tierInfo = getTierFromPriceId(newPriceId);

        if (!tierInfo) {
          console.warn(`[Billing] ⚠️  Could not determine tier from price ID: ${newPriceId}`);
          console.warn(`[Billing] DB will be synced via webhook instead`);
          return;
        }

        // Update database with new tier and billing interval
        const updatedSubscription = updated as any; // Stripe API response uses snake_case
        await storage.updateSubscription(dbSubscription.id, {
          tier: tierInfo.tier,
          billingInterval: tierInfo.billingInterval,
          stripePriceId: newPriceId,
          currentPeriodStart: new Date(updatedSubscription.current_period_start * 1000),
          currentPeriodEnd: new Date(updatedSubscription.current_period_end * 1000),
        });

        console.log(`[Billing] ✅ Database updated: ${tierInfo.tier} (${tierInfo.billingInterval})`);
      } else {
        console.warn(`[Billing] ⚠️  Subscription not found in database: ${subscriptionId}`);
      }
    } catch (error: any) {
      console.error('[Billing] ❌ Failed to upgrade subscription:', error);
      throw new InternalServerError(`Failed to upgrade subscription: ${error.message}`);
    }
  }

  /**
   * Update subscription plan (upgrade/downgrade)
   * - Tier upgrades: Immediate with proration (Stripe handles calculation)
   * - Tier downgrades: Cancel at period end
   * - Billing interval changes: Scheduled at period end
   * - Downgrade to free: Cancel at period end (newPriceId is null)
   *
   * @deprecated Use simpleUpgradeSubscription() for MVP billing
   */
  async updateSubscriptionPlan(
    subscriptionId: string,
    newPriceId: string | null,
    newTier: 'free' | 'pro' | 'ultra',
    newBillingInterval: 'monthly' | 'yearly'
  ): Promise<{ immediate: boolean; action: 'UPGRADE' | 'CANCEL' | 'SCHEDULE'; scheduledDate?: Date }> {
    const stripe = this.ensureConfigured();

    try {
      // Get current subscription from DB
      const dbSubscription = await storage.getSubscriptionByStripeSubscriptionId(subscriptionId);
      if (!dbSubscription) {
        throw new NotFoundError('Subscription not found in database');
      }

      // Determine change type
      const tierRanking = { free: 0, pro: 1, ultra: 2 };
      const currentRank = tierRanking[dbSubscription.tier];
      const newRank = tierRanking[newTier];
      const isTierUpgrade = newRank > currentRank;
      const isTierDowngrade = newRank < currentRank;
      const isSameTier = currentRank === newRank;
      const isBillingIntervalChange = isSameTier && dbSubscription.billingInterval !== newBillingInterval;

      if (isTierUpgrade) {
        // ═══════════════════════════════════════════════════════════
        // TIER UPGRADE: Immediate with Stripe proration
        // ═══════════════════════════════════════════════════════════
        if (!newPriceId) {
          throw new ValidationError('Price ID required for tier upgrades');
        }

        const subscription = await stripe.subscriptions.retrieve(subscriptionId);
        const itemId = subscription.items.data[0]?.id;

        if (!itemId) {
          throw new InternalServerError('Subscription has no items');
        }

        // Update subscription with proration (Stripe calculates automatically)
        const updateParams: any = {
          items: [
            {
              id: itemId,
              price: newPriceId,
            },
          ],
          proration_behavior: 'always_invoice',
        };

        // Preserve trial if active
        if (subscription.status === 'trialing' && subscription.trial_end) {
          updateParams.trial_end = subscription.trial_end;
        }

        const updated = await stripe.subscriptions.update(subscriptionId, updateParams) as any;

        console.log(`[Billing] ✅ Immediate upgrade: ${subscriptionId} to ${newTier} (${newBillingInterval})`);

        // Update database
        await storage.updateSubscription(dbSubscription.id, {
          tier: newTier,
          billingInterval: newBillingInterval,
          stripePriceId: newPriceId,
          currentPeriodStart: new Date(updated.current_period_start * 1000),
          currentPeriodEnd: new Date(updated.current_period_end * 1000),
          cancelAtPeriodEnd: false,
          // Clear any scheduled changes
          scheduledTier: null,
          scheduledBillingInterval: null,
          scheduledChangeDate: null,
        });

        return { immediate: true, action: 'UPGRADE' };

      } else if (isTierDowngrade) {
        // ═══════════════════════════════════════════════════════════
        // TIER DOWNGRADE: Cancel at period end
        // ═══════════════════════════════════════════════════════════
        const subscription = await stripe.subscriptions.retrieve(subscriptionId);
        const periodEnd = new Date((subscription as any).current_period_end * 1000);

        // Set cancel_at_period_end in Stripe
        await stripe.subscriptions.update(subscriptionId, {
          cancel_at_period_end: true,
        });

        // Update database
        await storage.updateSubscription(dbSubscription.id, {
          cancelAtPeriodEnd: true,
          // Store the intended downgrade tier
          scheduledTier: newTier,
          scheduledChangeDate: periodEnd,
        });

        console.log(`[Billing] 🛑 Downgrade scheduled: ${subscriptionId} will cancel on ${periodEnd.toISOString()}, then switch to ${newTier}`);
        return { immediate: false, action: 'CANCEL', scheduledDate: periodEnd };

      } else if (isBillingIntervalChange) {
        // ═══════════════════════════════════════════════════════════
        // BILLING INTERVAL CHANGE: Schedule at period end
        // ═══════════════════════════════════════════════════════════
        const subscription = await stripe.subscriptions.retrieve(subscriptionId);
        const periodEnd = new Date((subscription as any).current_period_end * 1000);

        // Store scheduled interval change
        await storage.updateSubscription(dbSubscription.id, {
          scheduledBillingInterval: newBillingInterval,
          scheduledChangeDate: periodEnd,
        });

        console.log(`[Billing] 📅 Interval change scheduled: ${subscriptionId} to ${newBillingInterval} on ${periodEnd.toISOString()}`);
        return { immediate: false, action: 'SCHEDULE', scheduledDate: periodEnd };

      } else {
        throw new ValidationError('No valid plan change detected');
      }
    } catch (error) {
      this.logStripeError('Update subscription plan', error);
      throw new InternalServerError('Failed to update subscription plan');
    }
  }

  /**
   * Apply scheduled billing interval changes at period end
   * Called by webhooks when subscription period renews
   * Note: Tier downgrades are handled via cancel_at_period_end
   */
  async applyScheduledChanges(subscriptionId: string): Promise<boolean> {
    const stripe = this.ensureConfigured();

    try {
      // Get subscription from DB
      const dbSubscription = await storage.getSubscriptionByStripeSubscriptionId(subscriptionId);

      if (!dbSubscription) {
        console.log(`[Billing] ⚠️  Subscription ${subscriptionId} not found in database`);
        return false;
      }

      // Only handle billing interval changes (tier downgrades use cancel_at_period_end)
      if (!dbSubscription.scheduledBillingInterval) {
        return false;
      }

      // Check if scheduled date has been reached
      const now = new Date();
      if (dbSubscription.scheduledChangeDate && dbSubscription.scheduledChangeDate > now) {
        console.log(`[Billing] ⏳ Scheduled change not yet due for ${subscriptionId} (scheduled: ${dbSubscription.scheduledChangeDate})`);
        return false;
      }

      console.log(`[Billing] 🔄 Applying scheduled billing interval change for ${subscriptionId}...`);

      // Get new price ID for same tier but different interval
      const newPriceId = this.getPriceIdForPlan(
        dbSubscription.tier as 'pro' | 'ultra',
        dbSubscription.scheduledBillingInterval as 'monthly' | 'yearly'
      );

      if (!newPriceId) {
        console.error(`[Billing] ❌ Price ID not configured for ${dbSubscription.tier} ${dbSubscription.scheduledBillingInterval}`);
        return false;
      }

      // Update subscription in Stripe
      const subscription = await stripe.subscriptions.retrieve(subscriptionId);
      const itemId = subscription.items.data[0]?.id;

      if (!itemId) {
        throw new InternalServerError('Subscription has no items');
      }

      const updated = await stripe.subscriptions.update(subscriptionId, {
        items: [
          {
            id: itemId,
            price: newPriceId,
          },
        ],
        proration_behavior: 'none', // No proration for scheduled interval changes
      }) as any;

      // Update database and clear scheduled fields
      await storage.updateSubscription(dbSubscription.id, {
        billingInterval: dbSubscription.scheduledBillingInterval,
        stripePriceId: newPriceId,
        currentPeriodStart: new Date(updated.current_period_start * 1000),
        currentPeriodEnd: new Date(updated.current_period_end * 1000),
        // Clear scheduled changes
        scheduledBillingInterval: null,
        scheduledChangeDate: null,
      });

      console.log(`[Billing] ✅ Applied billing interval change: ${subscriptionId} now ${dbSubscription.scheduledBillingInterval}`);
      return true;

    } catch (error) {
      this.logStripeError('Apply scheduled changes', error);
      return false;
    }
  }

  /**
   * Preview upgrade costs with proration
   * Returns the prorated amount that will be charged for an immediate upgrade
   */
  async previewUpgrade(
    userId: string,
    newTier: 'pro' | 'ultra',
    newBillingInterval: 'monthly' | 'yearly'
  ): Promise<{
    proratedAmount: number;
    currency: string;
    effectiveDate: Date;
    newTier: string;
    newBillingInterval: string;
    periodEnd: Date;
  }> {
    const stripe = this.ensureConfigured();

    try {
      // Get user's current subscription
      const subscription = await storage.getSubscriptionByUserId(userId);

      if (!subscription) {
        throw new NotFoundError('No subscription found. Please create a subscription first.');
      }

      if (!subscription.stripeSubscriptionId) {
        throw new NotFoundError('No active paid subscription found. Free tier users should use checkout to upgrade.');
      }

      // Get price ID for new plan
      const newPriceId = this.getPriceIdForPlan(newTier, newBillingInterval);

      if (!newPriceId) {
        throw new ValidationError(`Price ID not configured for ${newTier} ${newBillingInterval}`);
      }

      // Retrieve current subscription from Stripe
      const stripeSubscription = await stripe.subscriptions.retrieve(subscription.stripeSubscriptionId);
      const itemId = stripeSubscription.items.data[0]?.id;

      if (!itemId) {
        throw new InternalServerError('Subscription has no items');
      }

      // Preview upcoming invoice with the new price
      const upcomingInvoice = await (stripe.invoices as any).retrieveUpcoming({
        customer: subscription.stripeCustomerId!,
        subscription: subscription.stripeSubscriptionId,
        subscription_items: [
          {
            id: itemId,
            price: newPriceId,
          },
        ],
        subscription_proration_behavior: 'always_invoice',
      });

      // Calculate prorated amount (amount due now)
      const proratedAmount = upcomingInvoice.amount_due / 100; // Convert from cents

      return {
        proratedAmount,
        currency: upcomingInvoice.currency,
        effectiveDate: new Date(),
        newTier,
        newBillingInterval,
        periodEnd: new Date((stripeSubscription as any).current_period_end * 1000),
      };
    } catch (error) {
      this.logStripeError('Preview upgrade', error);
      throw new InternalServerError('Failed to preview upgrade costs');
    }
  }

  /**
   * Get price ID for a given tier and billing interval
   */
  private getPriceIdForPlan(tier: 'pro' | 'ultra', billingInterval: 'monthly' | 'yearly'): string | null {
    if (!config.stripe) return null;

    if (tier === 'pro') {
      return billingInterval === 'monthly'
        ? (config.stripe.priceIdProMonthly || null)
        : (config.stripe.priceIdProYearly || null);
    }

    if (tier === 'ultra') {
      return billingInterval === 'monthly'
        ? (config.stripe.priceIdUltraMonthly || null)
        : (config.stripe.priceIdUltraYearly || null);
    }

    return null;
  }

  /**
   * Validate price ID configuration at startup
   */
  private validatePriceConfiguration(): void {
    if (!config.stripe) return;

    const warnings: string[] = [];

    // Check if price IDs are configured
    if (!config.stripe.priceIdProMonthly && !config.stripe.priceIdProYearly) {
      warnings.push('No Pro plan price IDs configured (STRIPE_PRICE_ID_PRO_MONTHLY/YEARLY)');
    }

    if (!config.stripe.priceIdUltraMonthly && !config.stripe.priceIdUltraYearly) {
      warnings.push('No Ultra plan price IDs configured (STRIPE_PRICE_ID_ULTRA_MONTHLY/YEARLY)');
    }

    // Validate price ID format matches mode
    const expectedPricePrefix = this.mode === 'test' ? 'price_' : 'price_';
    const priceIds = [
      config.stripe.priceIdProMonthly,
      config.stripe.priceIdProYearly,
      config.stripe.priceIdUltraMonthly,
      config.stripe.priceIdUltraYearly,
    ].filter(Boolean);

    for (const priceId of priceIds) {
      if (!priceId?.startsWith(expectedPricePrefix)) {
        console.warn(
          `[Billing] ⚠️  Price ID may be invalid: ${priceId} (expected format: ${expectedPricePrefix}...)`
        );
      }
    }

    // Log warnings
    if (warnings.length > 0) {
      console.warn('[Billing] ⚠️  Configuration warnings:');
      warnings.forEach((warning) => console.warn(`  - ${warning}`));
    } else {
      console.log('[Billing] ✅ All price IDs configured');
    }
  }

  /**
   * Log detailed Stripe error information for debugging
   */
  private logStripeError(operation: string, error: any): void {
    console.error(`[Billing] ❌ ${operation} failed`);

    // Check if it's a Stripe error
    if (error.type) {
      console.error(`[Billing]   Type: ${error.type}`);
      console.error(`[Billing]   Message: ${error.message}`);

      if (error.code) {
        console.error(`[Billing]   Code: ${error.code}`);
      }

      if (error.param) {
        console.error(`[Billing]   Parameter: ${error.param}`);
      }

      if (error.statusCode) {
        console.error(`[Billing]   HTTP Status: ${error.statusCode}`);
      }

      // Log specific error types with helpful hints
      switch (error.type) {
        case 'StripeInvalidRequestError':
          console.error('[Billing]   💡 Hint: Check that price IDs match the current mode (test/live)');
          break;
        case 'StripeAuthenticationError':
          console.error('[Billing]   💡 Hint: Check that STRIPE_SECRET_KEY is valid');
          break;
        case 'StripePermissionError':
          console.error('[Billing]   💡 Hint: Check that your Stripe API key has the required permissions');
          break;
        case 'StripeRateLimitError':
          console.error('[Billing]   💡 Hint: Too many requests - implement retry logic');
          break;
      }
    } else {
      // Not a Stripe error
      console.error('[Billing]   Error:', error);
    }
  }
}

/**
 * Singleton instance
 * Export a single instance to be used across the application
 */
export const billingService = new BillingService();
