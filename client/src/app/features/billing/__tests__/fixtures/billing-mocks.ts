import type { Subscription } from '@shared/schema';

/**
 * Invoice type (from API response)
 */
export interface Invoice {
  id: string;
  amount: number;
  currency: string;
  status: string;
  created: Date;
  pdfUrl: string;
  hostedUrl: string;
}

/**
 * Plan type (from pricing configuration)
 */
export interface Plan {
  id: string;
  name: string;
  price: number;
  interval: 'month' | 'year';
  features: string[];
}

/**
 * Mock Plan data
 */
export const mockPlans = {
  free: {
    id: 'free',
    name: 'Free',
    price: 0,
    interval: 'month' as const,
    features: ['Basic features', 'Community support'],
  },
  pro: {
    id: 'price_pro_monthly',
    name: 'Pro',
    price: 2900, // $29.00 in cents
    interval: 'month' as const,
    features: ['All Free features', 'Priority support', 'Advanced analytics'],
  },
  enterprise: {
    id: 'price_enterprise_monthly',
    name: 'Enterprise',
    price: 9900, // $99.00 in cents
    interval: 'month' as const,
    features: ['All Pro features', 'Custom integrations', 'Dedicated support'],
  },
};

/**
 * Mock Subscription factory
 * Creates a subscription with defaults that can be overridden
 */
export const createMockSubscription = (overrides?: Partial<Subscription>): Subscription => ({
  id: 'sub_test123',
  userId: 'user_test123',
  tier: 'pro',
  status: 'active',
  stripeCustomerId: 'cus_test123',
  stripeSubscriptionId: 'sub_stripe123',
  stripePriceId: 'price_pro_monthly',
  billingInterval: 'monthly',
  currentPeriodStart: new Date('2024-01-01'),
  currentPeriodEnd: new Date('2024-02-01'),
  cancelAtPeriodEnd: false,
  scheduledTier: null,
  scheduledBillingInterval: null,
  scheduledChangeDate: null,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  ...overrides,
});

/**
 * Mock Invoice factory
 * Creates an invoice with defaults that can be overridden
 */
export const createMockInvoice = (overrides?: Partial<Invoice>): Invoice => ({
  id: 'in_test123',
  created: new Date('2024-01-01'),
  amount: 2900,
  currency: 'usd',
  status: 'paid',
  hostedUrl: 'https://invoice.stripe.com/test',
  pdfUrl: 'https://invoice.stripe.com/test.pdf',
  ...overrides,
});

/**
 * Preset subscription scenarios for common test cases
 */
export const mockSubscriptionScenarios = {
  /**
   * Free tier user (no Stripe integration)
   */
  free: createMockSubscription({
    tier: 'free',
    status: 'active',
    stripeCustomerId: null,
    stripeSubscriptionId: null,
    stripePriceId: null,
    billingInterval: null,
    currentPeriodStart: null,
    currentPeriodEnd: null,
  }),

  /**
   * Active Pro subscription (monthly)
   */
  activePro: createMockSubscription({
    tier: 'pro',
    status: 'active',
    billingInterval: 'monthly',
    stripePriceId: 'price_pro_monthly',
    cancelAtPeriodEnd: false,
  }),

  /**
   * Active Pro subscription (yearly)
   */
  activeProYearly: createMockSubscription({
    tier: 'pro',
    status: 'active',
    billingInterval: 'yearly',
    stripePriceId: 'price_pro_yearly',
    currentPeriodEnd: new Date('2025-01-01'),
    cancelAtPeriodEnd: false,
  }),

  /**
   * Pro subscription scheduled for cancellation
   */
  canceledPro: createMockSubscription({
    tier: 'pro',
    status: 'active',
    billingInterval: 'monthly',
    cancelAtPeriodEnd: true,
    currentPeriodEnd: new Date('2024-02-01'),
  }),

  /**
   * Past due subscription (payment failed)
   */
  pastDue: createMockSubscription({
    tier: 'pro',
    status: 'past_due',
    billingInterval: 'monthly',
    cancelAtPeriodEnd: false,
  }),

  /**
   * Fully canceled subscription
   */
  canceled: createMockSubscription({
    tier: 'pro',
    status: 'canceled',
    billingInterval: 'monthly',
    stripeSubscriptionId: null,
    cancelAtPeriodEnd: false,
  }),

  /**
   * Trialing subscription
   */
  trialing: createMockSubscription({
    tier: 'pro',
    status: 'trialing',
    billingInterval: 'monthly',
    currentPeriodEnd: new Date('2024-01-15'),
    cancelAtPeriodEnd: false,
  }),

  /**
   * Enterprise subscription (monthly)
   */
  activeEnterprise: createMockSubscription({
    tier: 'ultra',
    status: 'active',
    billingInterval: 'monthly',
    stripePriceId: 'price_enterprise_monthly',
    cancelAtPeriodEnd: false,
  }),

  /**
   * Subscription with scheduled downgrade to free
   */
  scheduledDowngradeToFree: createMockSubscription({
    tier: 'pro',
    status: 'active',
    billingInterval: 'monthly',
    cancelAtPeriodEnd: true,
    scheduledTier: 'free',
    scheduledChangeDate: new Date('2024-02-01'),
  }),

  /**
   * Subscription with scheduled billing interval change
   */
  scheduledIntervalChange: createMockSubscription({
    tier: 'pro',
    status: 'active',
    billingInterval: 'monthly',
    cancelAtPeriodEnd: false,
    scheduledBillingInterval: 'yearly',
    scheduledChangeDate: new Date('2024-02-01'),
  }),
};

/**
 * Mock invoice scenarios
 */
export const mockInvoiceScenarios = {
  /**
   * Paid invoice
   */
  paid: createMockInvoice({
    id: 'in_paid123',
    status: 'paid',
    amount: 2900,
  }),

  /**
   * Pending invoice
   */
  pending: createMockInvoice({
    id: 'in_pending123',
    status: 'open',
    amount: 2900,
  }),

  /**
   * Failed invoice
   */
  failed: createMockInvoice({
    id: 'in_failed123',
    status: 'uncollectible',
    amount: 2900,
  }),

  /**
   * Multiple invoices for history
   */
  history: [
    createMockInvoice({
      id: 'in_1',
      created: new Date('2024-03-01'),
      amount: 2900,
      status: 'paid',
    }),
    createMockInvoice({
      id: 'in_2',
      created: new Date('2024-02-01'),
      amount: 2900,
      status: 'paid',
    }),
    createMockInvoice({
      id: 'in_3',
      created: new Date('2024-01-01'),
      amount: 2900,
      status: 'paid',
    }),
  ],
};
