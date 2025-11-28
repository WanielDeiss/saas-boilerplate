import { http, HttpResponse } from 'msw';
import { mockPlans, createMockSubscription, createMockInvoice } from '../fixtures/billing-mocks';

/**
 * MSW handlers for billing API endpoints
 *
 * These handlers mock the billing API responses for testing.
 * They can be used with MSW's server.use() to override default responses.
 *
 * @example
 * ```ts
 * import { server } from '@/test-utils/server';
 * import { billingHandlers } from './mocks/handlers';
 *
 * // Override default subscription response
 * server.use(
 *   http.get('/api/billing/subscription', () => {
 *     return HttpResponse.json(mockSubscriptionScenarios.pastDue);
 *   })
 * );
 * ```
 */
export const billingHandlers = [
  /**
   * GET /api/billing/subscription
   * Returns the current user's subscription
   */
  http.get('/api/billing/subscription', () => {
    return HttpResponse.json({
      message: 'Subscription retrieved',
      data: createMockSubscription(),
    });
  }),

  /**
   * GET /api/billing/invoices
   * Returns invoice history for the current user
   */
  http.get('/api/billing/invoices', () => {
    return HttpResponse.json({
      message: 'Invoices retrieved',
      data: [
        createMockInvoice({ id: 'in_1', amount: 2900, status: 'paid', created: new Date('2024-03-01') }),
        createMockInvoice({ id: 'in_2', amount: 2900, status: 'paid', created: new Date('2024-02-01') }),
      ],
    });
  }),

  /**
   * GET /api/billing/prices
   * Returns available pricing plans from Stripe
   */
  http.get('/api/billing/prices', () => {
    return HttpResponse.json({
      message: 'Prices retrieved from Stripe',
      data: {
        free: {
          price: 0,
          description: 'Perfect for getting started',
          features: ['Basic features', 'Community support'],
          limits: { apiCalls: 1000, storage: 100 },
        },
        pro: {
          priceMonthly: 2900,
          priceYearly: 29000,
          priceIdMonthly: 'price_pro_monthly',
          priceIdYearly: 'price_pro_yearly',
          currency: 'usd',
          description: 'For professionals and small teams',
          features: ['All Free features', 'Priority support', 'Advanced analytics'],
          limits: { apiCalls: 100000, storage: 10000 },
          savingsPercent: 17,
        },
        enterprise: {
          price: 'Contact us',
          priceId: null,
          currency: 'usd',
          description: 'For large organizations',
          features: ['All Pro features', 'Custom integrations', 'Dedicated support'],
          limits: { apiCalls: -1, storage: -1 },
        },
      },
    });
  }),

  /**
   * POST /api/billing/checkout
   * Creates a new Stripe checkout session
   */
  http.post('/api/billing/checkout', async () => {
    return HttpResponse.json({
      message: 'Checkout session created',
      data: {
        sessionId: 'cs_test_123',
        url: 'https://checkout.stripe.com/test-session',
      },
    });
  }),

  /**
   * GET /api/billing/portal
   * Creates a Stripe customer portal session
   */
  http.get('/api/billing/portal', () => {
    return HttpResponse.json({
      message: 'Portal session created',
      data: {
        url: 'https://billing.stripe.com/p/session/test_123',
      },
    });
  }),

  /**
   * POST /api/billing/cancel
   * Cancels or resumes a subscription
   */
  http.post('/api/billing/cancel', async ({ request }) => {
    const body = await request.json() as { cancelAtPeriodEnd: boolean };

    return HttpResponse.json({
      message: body.cancelAtPeriodEnd
        ? 'Subscription will cancel at period end'
        : 'Subscription cancellation resumed',
      data: {
        cancelAtPeriodEnd: body.cancelAtPeriodEnd,
      },
    });
  }),

  /**
   * POST /api/billing/validate-plan-change
   * Validates a plan change request
   */
  http.post('/api/billing/validate-plan-change', async ({ request }) => {
    const body = await request.json() as { tier: string; billingInterval?: string };

    // Default response: upgrade scenario
    return HttpResponse.json({
      action: 'UPGRADE',
      currentTier: 'free',
      currentInterval: null,
      newTier: body.tier,
      newInterval: body.billingInterval,
      message: 'Plan change detected: UPGRADE',
    });
  }),

  /**
   * POST /api/billing/preview-upgrade
   * Previews upgrade costs with proration
   */
  http.post('/api/billing/preview-upgrade', async ({ request }) => {
    const body = await request.json() as { tier: string; billingInterval: string };

    return HttpResponse.json({
      message: 'Upgrade preview calculated',
      data: {
        proratedAmount: 1500, // $15.00 prorated amount
        currency: 'usd',
        effectiveDate: new Date().toISOString(),
        newTier: body.tier,
        newBillingInterval: body.billingInterval,
        periodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      },
    });
  }),

  /**
   * POST /api/billing/update-plan
   * Updates subscription plan (upgrade/downgrade)
   */
  http.post('/api/billing/update-plan', async ({ request }) => {
    const body = await request.json() as { tier: string; billingInterval: string };

    return HttpResponse.json({
      message: 'Subscription upgraded successfully with prorated charges',
      data: {
        tier: body.tier,
        billingInterval: body.billingInterval,
        immediate: true,
        action: 'UPGRADE',
        scheduledDate: null,
      },
    });
  }),
];

/**
 * Error handlers for testing error scenarios
 */
export const billingErrorHandlers = {
  /**
   * 404 - No subscription found
   */
  noSubscription: http.get('/api/billing/subscription', () => {
    return HttpResponse.json(
      {
        error: 'NOT_FOUND',
        message: 'No subscription found',
      },
      { status: 404 }
    );
  }),

  /**
   * 400 - Active subscription exists (duplicate subscription error)
   */
  activeSubscriptionExists: http.post('/api/billing/checkout', () => {
    return HttpResponse.json(
      {
        error: 'ACTIVE_SUBSCRIPTION_EXISTS',
        message: 'You already have an active subscription. Please upgrade or downgrade your existing subscription instead.',
        currentTier: 'pro',
        currentStatus: 'active',
      },
      { status: 400 }
    );
  }),

  /**
   * 400 - Same plan error
   */
  samePlan: http.post('/api/billing/validate-plan-change', () => {
    return HttpResponse.json(
      {
        action: 'SAME_PLAN',
        message: 'You already have this plan',
      },
      { status: 400 }
    );
  }),

  /**
   * 401 - Unauthorized
   */
  unauthorized: http.get('/api/billing/subscription', () => {
    return HttpResponse.json(
      {
        error: 'UNAUTHORIZED',
        message: 'Authentication required',
      },
      { status: 401 }
    );
  }),

  /**
   * 500 - Internal server error
   */
  serverError: http.get('/api/billing/subscription', () => {
    return HttpResponse.json(
      {
        error: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred',
      },
      { status: 500 }
    );
  }),
};
