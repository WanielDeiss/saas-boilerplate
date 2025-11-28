import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock Stripe SDK
vi.mock('stripe', () => {
  const StripeMock = vi.fn(function(this: any) {
    this.checkout = {
      sessions: {
        create: vi.fn(),
      },
    };
    this.billingPortal = {
      sessions: {
        create: vi.fn(),
      },
    };
    this.customers = {
      search: vi.fn(),
    };
    this.subscriptions = {
      retrieve: vi.fn(),
      update: vi.fn(),
    };
    this.webhooks = {
      constructEvent: vi.fn(),
    };
    this.prices = {
      retrieve: vi.fn(),
    };
    this.invoices = {
      list: vi.fn(),
    };
  });

  return {
    default: StripeMock,
  };
});

// Mock config module - will be updated per test
vi.mock('@server/shared/lib/config', () => ({
  config: {
    nodeEnv: 'test',
    port: 5000,
    database: { url: 'postgresql://test' },
    auth: {
      provider: 'replit',
      sessionSecret: 'test-session-secret-32-characters-long',
    },
    app: { url: 'http://localhost:5000' },
    stripe: {
      secretKey: 'sk_test_default',
      publishableKey: 'pk_test_default',
      webhookSecret: 'whsec_test_default',
    },
  },
}));

describe('BillingService', () => {
  describe('Mode Detection', () => {
    let consoleLogSpy: any;
    let consoleErrorSpy: any;

    beforeEach(() => {
      // Spy on console methods to verify logging
      consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      // Reset modules to clear cached imports
      vi.resetModules();
    });

    afterEach(() => {
      consoleLogSpy.mockRestore();
      consoleErrorSpy.mockRestore();
      vi.clearAllMocks();
    });

    it('should detect test mode from secret key starting with sk_test_', async () => {
      // Update mock config for this test
      vi.doMock('@server/shared/lib/config', () => ({
        config: {
          nodeEnv: 'test',
          port: 5000,
          database: { url: 'postgresql://test' },
          auth: {
            provider: 'replit',
            sessionSecret: 'test-session-secret-32-characters-long',
          },
          app: { url: 'http://localhost:5000' },
          stripe: {
            secretKey: 'sk_test_abc123',
            publishableKey: 'pk_test_abc123',
            webhookSecret: 'whsec_test123',
          },
        },
      }));

      // Re-import to get mocked config
      const { BillingService } = await import('../billing.service');
      const service = new BillingService();

      // Access private mode property via reflection
      const mode = (service as any).mode;

      expect(mode).toBe('test');

      // Verify success logging
      expect(consoleLogSpy).toHaveBeenCalledWith(
        expect.stringContaining('Stripe configured in test mode')
      );
    });

    it('should detect live mode from secret key starting with sk_live_', async () => {
      // Update mock config for live mode
      vi.doMock('@server/shared/lib/config', () => ({
        config: {
          nodeEnv: 'test',
          port: 5000,
          database: { url: 'postgresql://test' },
          auth: {
            provider: 'replit',
            sessionSecret: 'test-session-secret-32-characters-long',
          },
          app: { url: 'http://localhost:5000' },
          stripe: {
            secretKey: 'sk_live_abc123',
            publishableKey: 'pk_live_abc123',
            webhookSecret: 'whsec_live123',
          },
        },
      }));

      // Re-import to get mocked config
      const { BillingService } = await import('../billing.service');
      const service = new BillingService();

      // Access private mode property via reflection
      const mode = (service as any).mode;

      expect(mode).toBe('live');

      // Verify success logging
      expect(consoleLogSpy).toHaveBeenCalledWith(
        expect.stringContaining('Stripe configured in live mode')
      );
    });

    it('should throw error if publishable key does not match secret key mode (test secret, live publishable)', async () => {
      // Mock config with mismatched keys
      vi.doMock('@server/shared/lib/config', () => ({
        config: {
          nodeEnv: 'test',
          port: 5000,
          database: { url: 'postgresql://test' },
          auth: {
            provider: 'replit',
            sessionSecret: 'test-session-secret-32-characters-long',
          },
          app: { url: 'http://localhost:5000' },
          stripe: {
            secretKey: 'sk_test_abc123',
            publishableKey: 'pk_live_abc123', // MISMATCH
            webhookSecret: 'whsec_test123',
          },
        },
      }));

      // Import should throw because singleton is created at module level
      await expect(async () => {
        await import('../billing.service');
      }).rejects.toThrow('publishable key does not match secret key mode');

      // Verify error logging
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Mode mismatch')
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Expected publishable key to start with: pk_test_')
      );
    });

    it('should throw error if publishable key is test mode when secret is live mode', async () => {
      // Mock config with opposite mismatch
      vi.doMock('@server/shared/lib/config', () => ({
        config: {
          nodeEnv: 'test',
          port: 5000,
          database: { url: 'postgresql://test' },
          auth: {
            provider: 'replit',
            sessionSecret: 'test-session-secret-32-characters-long',
          },
          app: { url: 'http://localhost:5000' },
          stripe: {
            secretKey: 'sk_live_abc123',
            publishableKey: 'pk_test_abc123', // MISMATCH
            webhookSecret: 'whsec_live123',
          },
        },
      }));

      // Import should throw because singleton is created at module level
      await expect(async () => {
        await import('../billing.service');
      }).rejects.toThrow('publishable key does not match secret key mode');

      // Verify error logging
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Mode mismatch')
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Expected publishable key to start with: pk_live_')
      );
    });
  });

  describe('Customer Deduplication', () => {
    let service: any;
    let mockStripe: any;
    let consoleLogSpy: any;

    beforeEach(async () => {
      // Reset modules to get fresh instance
      vi.resetModules();

      // Spy on console.log to verify logging
      consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      // Mock config with valid matching keys (test mode)
      vi.doMock('@server/shared/lib/config', () => ({
        config: {
          nodeEnv: 'test',
          port: 5000,
          database: { url: 'postgresql://test' },
          auth: {
            provider: 'replit',
            sessionSecret: 'test-session-secret-32-characters-long',
          },
          app: { url: 'http://localhost:5000' },
          stripe: {
            secretKey: 'sk_test_dedup123',
            publishableKey: 'pk_test_dedup123',
            webhookSecret: 'whsec_test_dedup',
          },
        },
      }));

      // Mock storage methods
      const { storage } = await import('@server/shared/storage');
      vi.spyOn(storage, 'getUserWithSubscription').mockResolvedValue({
        id: 'user-123',
        email: 'test@example.com',
        subscription: null,
      } as any);

      vi.spyOn(storage, 'getSubscriptionByUserId').mockResolvedValue(null);
      vi.spyOn(storage, 'createSubscription').mockResolvedValue({
        id: 'sub-db-123',
        userId: 'user-123',
        stripeCustomerId: 'cus_test123',
        tier: 'free',
        status: 'active',
      } as any);
      vi.spyOn(storage, 'updateSubscription').mockResolvedValue({} as any);

      // Import service after mocking storage
      const { BillingService } = await import('../billing.service');
      service = new BillingService();
      mockStripe = (service as any).stripe;
    });

    afterEach(() => {
      consoleLogSpy.mockRestore();
      vi.clearAllMocks();
    });

    it('should reuse existing Stripe customer when found by email', async () => {
      const { mockStripeCustomer } = await import('./fixtures/stripe-events');
      const { storage } = await import('@server/shared/storage');

      // Mock customer search returning existing customer
      mockStripe.customers.search.mockResolvedValue({
        data: [mockStripeCustomer],
      });

      // Mock checkout session creation
      mockStripe.checkout.sessions.create.mockResolvedValue({
        id: 'cs_test123',
        url: 'https://checkout.stripe.com/pay/cs_test123',
      });

      // Create checkout session
      const result = await service.createCheckoutSession('user-123', {
        priceId: 'price_test123',
      });

      // Verify customer search was called with correct email
      expect(mockStripe.customers.search).toHaveBeenCalledWith({
        query: "email:'test@example.com'",
      });

      // Verify checkout session used existing customer
      expect(mockStripe.checkout.sessions.create).toHaveBeenCalledWith(
        expect.objectContaining({
          customer: 'cus_test123',
        })
      );

      // Verify customer_email was NOT used (since we have customer ID)
      const createCall = mockStripe.checkout.sessions.create.mock.calls[0][0];
      expect(createCall.customer_email).toBeUndefined();

      // Verify customer ID was saved to DB
      expect(storage.createSubscription).toHaveBeenCalledWith(
        expect.objectContaining({
          stripeCustomerId: 'cus_test123',
        })
      );

      // Verify logging (exact log messages from implementation)
      expect(consoleLogSpy).toHaveBeenCalledWith(
        '[Billing] 🔍 Searching for existing Stripe customer: test@example.com'
      );
      expect(consoleLogSpy).toHaveBeenCalledWith(
        '[Billing] ♻️  Found existing customer in Stripe: cus_test123'
      );
      expect(consoleLogSpy).toHaveBeenCalledWith(
        '[Billing] 💾 Saved customer ID to database'
      );
      expect(consoleLogSpy).toHaveBeenCalledWith(
        '[Billing] ✅ Using customer: cus_test123'
      );

      // Verify response structure
      expect(result).toHaveProperty('sessionId', 'cs_test123');
      expect(result).toHaveProperty('url', 'https://checkout.stripe.com/pay/cs_test123');
    });

    it('should create new customer if none found in Stripe', async () => {
      const { storage } = await import('@server/shared/storage');

      // Mock customer search returning no results
      mockStripe.customers.search.mockResolvedValue({
        data: [], // No existing customers
      });

      // Mock checkout session creation
      mockStripe.checkout.sessions.create.mockResolvedValue({
        id: 'cs_test456',
        url: 'https://checkout.stripe.com/pay/cs_test456',
      });

      // Create checkout session
      const result = await service.createCheckoutSession('user-123', {
        priceId: 'price_test123',
      });

      // Verify customer search was still called
      expect(mockStripe.customers.search).toHaveBeenCalledWith({
        query: "email:'test@example.com'",
      });

      // Verify checkout session has customer_email instead of customer ID
      expect(mockStripe.checkout.sessions.create).toHaveBeenCalledWith(
        expect.objectContaining({
          customer_email: 'test@example.com',
        })
      );

      // Verify customer ID was NOT used
      const createCall = mockStripe.checkout.sessions.create.mock.calls[0][0];
      expect(createCall.customer).toBeUndefined();

      // Verify no subscription was created yet (waiting for webhook)
      expect(storage.createSubscription).not.toHaveBeenCalled();

      // Verify logging (exact log messages from implementation)
      expect(consoleLogSpy).toHaveBeenCalledWith(
        '[Billing] 🔍 Searching for existing Stripe customer: test@example.com'
      );
      expect(consoleLogSpy).toHaveBeenCalledWith(
        '[Billing] ✨ Stripe will auto-create customer for: test@example.com'
      );

      // Verify response structure
      expect(result).toHaveProperty('sessionId', 'cs_test456');
      expect(result).toHaveProperty('url', 'https://checkout.stripe.com/pay/cs_test456');
    });

    it('should update existing subscription when user has subscription but no customer ID', async () => {
      const { mockStripeCustomer } = await import('./fixtures/stripe-events');
      const { storage } = await import('@server/shared/storage');

      // Mock user with existing subscription but no customer ID
      vi.spyOn(storage, 'getUserWithSubscription').mockResolvedValue({
        id: 'user-123',
        email: 'test@example.com',
        subscription: {
          id: 'sub-db-existing',
          userId: 'user-123',
          stripeCustomerId: null, // No customer ID yet
          tier: 'free',
          status: 'active',
        },
      } as any);

      // Mock getSubscriptionByUserId to return the existing subscription
      vi.spyOn(storage, 'getSubscriptionByUserId').mockResolvedValue({
        id: 'sub-db-existing',
        userId: 'user-123',
        stripeCustomerId: null,
        tier: 'free',
        status: 'active',
      } as any);

      // Mock customer search returning existing customer
      mockStripe.customers.search.mockResolvedValue({
        data: [mockStripeCustomer],
      });

      // Mock checkout session creation
      mockStripe.checkout.sessions.create.mockResolvedValue({
        id: 'cs_test789',
        url: 'https://checkout.stripe.com/pay/cs_test789',
      });

      // Create checkout session
      const result = await service.createCheckoutSession('user-123', {
        priceId: 'price_test123',
      });

      // Verify customer search was called
      expect(mockStripe.customers.search).toHaveBeenCalledWith({
        query: "email:'test@example.com'",
      });

      // Verify updateSubscription was called (not createSubscription)
      expect(storage.updateSubscription).toHaveBeenCalledWith(
        'sub-db-existing',
        {
          stripeCustomerId: 'cus_test123',
        }
      );

      // Verify createSubscription was NOT called
      expect(storage.createSubscription).not.toHaveBeenCalled();

      // Verify checkout session used existing customer
      expect(mockStripe.checkout.sessions.create).toHaveBeenCalledWith(
        expect.objectContaining({
          customer: 'cus_test123',
        })
      );

      // Verify logging (exact log messages from implementation)
      expect(consoleLogSpy).toHaveBeenCalledWith(
        '[Billing] 🔍 Searching for existing Stripe customer: test@example.com'
      );
      expect(consoleLogSpy).toHaveBeenCalledWith(
        '[Billing] ♻️  Found existing customer in Stripe: cus_test123'
      );
      expect(consoleLogSpy).toHaveBeenCalledWith(
        '[Billing] 💾 Saved customer ID to database'
      );
      expect(consoleLogSpy).toHaveBeenCalledWith(
        '[Billing] ✅ Using customer: cus_test123'
      );

      // Verify response structure
      expect(result).toHaveProperty('sessionId', 'cs_test789');
      expect(result).toHaveProperty('url', 'https://checkout.stripe.com/pay/cs_test789');
    });
  });

  describe('Subscription Sync', () => {
    let service: any;
    let consoleLogSpy: any;
    let consoleWarnSpy: any;

    beforeEach(async () => {
      // Reset modules to get fresh instance
      vi.resetModules();

      // Spy on console methods
      consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      // Mock config with valid matching keys and price IDs
      vi.doMock('@server/shared/lib/config', () => ({
        config: {
          nodeEnv: 'test',
          port: 5000,
          database: { url: 'postgresql://test' },
          auth: {
            provider: 'replit',
            sessionSecret: 'test-session-secret-32-characters-long',
          },
          app: { url: 'http://localhost:5000' },
          stripe: {
            secretKey: 'sk_test_sync123',
            publishableKey: 'pk_test_sync123',
            webhookSecret: 'whsec_test_sync',
            priceIdProMonthly: 'price_pro_monthly',
            priceIdProYearly: 'price_pro_yearly',
            priceIdEnterprise: 'price_enterprise',
          },
        },
      }));

      // Import service after mocking config
      const { BillingService } = await import('../billing.service');
      service = new BillingService();
    });

    afterEach(() => {
      consoleLogSpy.mockRestore();
      consoleWarnSpy.mockRestore();
      vi.clearAllMocks();
    });

    it('should sync subscription from Stripe to database (create new)', async () => {
      const { storage } = await import('@server/shared/storage');

      // Mock no existing subscription
      vi.spyOn(storage, 'getSubscriptionByUserId').mockResolvedValue(null);
      vi.spyOn(storage, 'createSubscription').mockResolvedValue({
        id: 'sub-db-new',
        userId: 'user-123',
        stripeCustomerId: 'cus_test123',
        tier: 'pro',
        status: 'active',
      } as any);

      // Create mock subscription with pro monthly price
      const mockSubscription = {
        id: 'sub_test123',
        customer: 'cus_test123',
        status: 'active',
        items: {
          data: [
            {
              price: {
                id: 'price_pro_monthly',
              },
            },
          ],
        },
        current_period_start: 1700000000,
        current_period_end: 1702592000,
        cancel_at_period_end: false,
        metadata: {
          userId: 'user-123',
        },
      } as any;

      await service.syncSubscription(mockSubscription);

      // Verify createSubscription was called with correct data
      expect(storage.createSubscription).toHaveBeenCalledWith({
        userId: 'user-123',
        stripeCustomerId: 'cus_test123',
        stripeSubscriptionId: 'sub_test123',
        stripePriceId: 'price_pro_monthly',
        tier: 'pro',
        status: 'active',
        billingInterval: 'monthly',
        currentPeriodStart: new Date(1700000000 * 1000),
        currentPeriodEnd: new Date(1702592000 * 1000),
        cancelAtPeriodEnd: false,
      });

      // Verify logging
      expect(consoleLogSpy).toHaveBeenCalledWith(
        '[Billing] ✅ Created subscription for user: user-123'
      );
    });

    it('should update existing subscription if already exists in DB', async () => {
      const { storage } = await import('@server/shared/storage');

      // Mock existing subscription
      vi.spyOn(storage, 'getSubscriptionByUserId').mockResolvedValue({
        id: 'sub-db-existing',
        userId: 'user-123',
        stripeCustomerId: 'cus_old',
        tier: 'free',
        status: 'trialing',
      } as any);

      vi.spyOn(storage, 'updateSubscription').mockResolvedValue({
        id: 'sub-db-existing',
        userId: 'user-123',
        stripeCustomerId: 'cus_test123',
        tier: 'pro',
        status: 'active',
      } as any);

      // Create mock subscription with pro yearly price
      const mockSubscription = {
        id: 'sub_test456',
        customer: 'cus_test123',
        status: 'active',
        items: {
          data: [
            {
              price: {
                id: 'price_pro_yearly',
              },
            },
          ],
        },
        current_period_start: 1700000000,
        current_period_end: 1731536000, // ~1 year later
        cancel_at_period_end: false,
        metadata: {
          userId: 'user-123',
        },
      } as any;

      await service.syncSubscription(mockSubscription);

      // Verify updateSubscription was called (not createSubscription)
      expect(storage.updateSubscription).toHaveBeenCalledWith(
        'sub-db-existing',
        {
          stripeCustomerId: 'cus_test123',
          stripeSubscriptionId: 'sub_test456',
          stripePriceId: 'price_pro_yearly',
          status: 'active',
          currentPeriodStart: new Date(1700000000 * 1000),
          currentPeriodEnd: new Date(1731536000 * 1000),
          cancelAtPeriodEnd: false,
          tier: 'pro',
          billingInterval: 'yearly',
        }
      );

      // Verify logging
      expect(consoleLogSpy).toHaveBeenCalledWith(
        '[Billing] ✅ Updated subscription for user: user-123'
      );
    });

    it('should skip sync if no userId in metadata', async () => {
      const { storage } = await import('@server/shared/storage');

      const createSpy = vi.spyOn(storage, 'createSubscription');
      const updateSpy = vi.spyOn(storage, 'updateSubscription');

      // Create mock subscription without userId
      const subscriptionWithoutUserId = {
        id: 'sub_test789',
        customer: 'cus_test123',
        status: 'active',
        items: {
          data: [
            {
              price: {
                id: 'price_pro_monthly',
              },
            },
          ],
        },
        current_period_start: 1700000000,
        current_period_end: 1702592000,
        cancel_at_period_end: false,
        metadata: {}, // No userId
      } as any;

      await service.syncSubscription(subscriptionWithoutUserId);

      // Verify no DB operations occurred
      expect(createSpy).not.toHaveBeenCalled();
      expect(updateSpy).not.toHaveBeenCalled();

      // Verify warning was logged
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        '[Billing] ⚠️  No userId in subscription metadata'
      );
    });

    it('should map enterprise price ID to enterprise tier', async () => {
      const { storage } = await import('@server/shared/storage');

      // Mock no existing subscription
      vi.spyOn(storage, 'getSubscriptionByUserId').mockResolvedValue(null);
      vi.spyOn(storage, 'createSubscription').mockResolvedValue({} as any);

      // Create mock subscription with enterprise price
      const mockSubscription = {
        id: 'sub_enterprise',
        customer: 'cus_enterprise',
        status: 'active',
        items: {
          data: [
            {
              price: {
                id: 'price_enterprise',
              },
            },
          ],
        },
        current_period_start: 1700000000,
        current_period_end: 1702592000,
        cancel_at_period_end: false,
        metadata: {
          userId: 'user-enterprise',
        },
      } as any;

      await service.syncSubscription(mockSubscription);

      // Verify tier was mapped correctly
      expect(storage.createSubscription).toHaveBeenCalledWith(
        expect.objectContaining({
          tier: 'enterprise',
          billingInterval: 'monthly', // Enterprise defaults to monthly
        })
      );
    });

    it('should handle cancel_at_period_end flag correctly', async () => {
      const { storage } = await import('@server/shared/storage');

      // Mock existing subscription
      vi.spyOn(storage, 'getSubscriptionByUserId').mockResolvedValue({
        id: 'sub-db-123',
        userId: 'user-123',
        cancelAtPeriodEnd: false,
      } as any);

      vi.spyOn(storage, 'updateSubscription').mockResolvedValue({} as any);

      // Create mock subscription with cancel_at_period_end = true
      const mockSubscription = {
        id: 'sub_canceling',
        customer: 'cus_test123',
        status: 'active',
        items: {
          data: [
            {
              price: {
                id: 'price_pro_monthly',
              },
            },
          ],
        },
        current_period_start: 1700000000,
        current_period_end: 1702592000,
        cancel_at_period_end: true, // User canceled but subscription still active until period end
        metadata: {
          userId: 'user-123',
        },
      } as any;

      await service.syncSubscription(mockSubscription);

      // Verify cancelAtPeriodEnd was updated
      expect(storage.updateSubscription).toHaveBeenCalledWith(
        'sub-db-123',
        expect.objectContaining({
          cancelAtPeriodEnd: true,
        })
      );
    });
  });

  describe('Error Logging', () => {
    let service: any;
    let mockStripe: any;
    let consoleErrorSpy: any;

    beforeEach(async () => {
      // Reset modules to get fresh instance
      vi.resetModules();

      // Spy on console.error to verify logging
      consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      // Mock config with valid matching keys (test mode)
      vi.doMock('@server/shared/lib/config', () => ({
        config: {
          nodeEnv: 'test',
          port: 5000,
          database: { url: 'postgresql://test' },
          auth: {
            provider: 'replit',
            sessionSecret: 'test-session-secret-32-characters-long',
          },
          app: { url: 'http://localhost:5000' },
          stripe: {
            secretKey: 'sk_test_error123',
            publishableKey: 'pk_test_error123',
            webhookSecret: 'whsec_test_error',
          },
        },
      }));

      // Mock storage methods
      const { storage } = await import('@server/shared/storage');
      vi.spyOn(storage, 'getUserWithSubscription').mockResolvedValue({
        id: 'user-123',
        email: 'test@example.com',
        subscription: null,
      } as any);
      vi.spyOn(storage, 'getSubscriptionByUserId').mockResolvedValue(null);

      // Import service after mocking storage
      const { BillingService } = await import('../billing.service');
      service = new BillingService();
      mockStripe = (service as any).stripe;

      // Mock customer search to return empty (no existing customer)
      mockStripe.customers.search.mockResolvedValue({
        data: [],
      });
    });

    afterEach(() => {
      consoleErrorSpy.mockRestore();
      vi.clearAllMocks();
    });

    it('should log detailed Stripe error information for StripeInvalidRequestError', async () => {
      const stripeError = {
        type: 'StripeInvalidRequestError',
        message: 'Invalid price ID',
        code: 'resource_missing',
        param: 'price',
        statusCode: 400,
      };

      mockStripe.checkout.sessions.create.mockRejectedValue(stripeError);

      await expect(
        service.createCheckoutSession('user-123', { priceId: 'invalid' })
      ).rejects.toThrow('Failed to create checkout session');

      // Verify detailed error was logged
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing] ❌ Create checkout session failed'
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing]   Type: StripeInvalidRequestError'
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing]   Message: Invalid price ID'
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing]   Code: resource_missing'
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing]   Parameter: price'
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing]   HTTP Status: 400'
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing]   💡 Hint: Check that price IDs match the current mode (test/live)'
      );
    });

    it('should log helpful hint for StripeAuthenticationError', async () => {
      const stripeError = {
        type: 'StripeAuthenticationError',
        message: 'Invalid API Key provided',
        statusCode: 401,
      };

      mockStripe.checkout.sessions.create.mockRejectedValue(stripeError);

      await expect(
        service.createCheckoutSession('user-123', { priceId: 'price_test' })
      ).rejects.toThrow('Failed to create checkout session');

      // Verify authentication error hint
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing] ❌ Create checkout session failed'
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing]   Type: StripeAuthenticationError'
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing]   Message: Invalid API Key provided'
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing]   💡 Hint: Check that STRIPE_SECRET_KEY is valid'
      );
    });

    it('should log helpful hint for StripePermissionError', async () => {
      const stripeError = {
        type: 'StripePermissionError',
        message: 'Your account does not have access to this resource',
        statusCode: 403,
      };

      mockStripe.checkout.sessions.create.mockRejectedValue(stripeError);

      await expect(
        service.createCheckoutSession('user-123', { priceId: 'price_test' })
      ).rejects.toThrow('Failed to create checkout session');

      // Verify permission error hint
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing] ❌ Create checkout session failed'
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing]   Type: StripePermissionError'
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing]   💡 Hint: Check that your Stripe API key has the required permissions'
      );
    });

    it('should log helpful hint for StripeRateLimitError', async () => {
      const stripeError = {
        type: 'StripeRateLimitError',
        message: 'Too many requests',
        statusCode: 429,
      };

      mockStripe.checkout.sessions.create.mockRejectedValue(stripeError);

      await expect(
        service.createCheckoutSession('user-123', { priceId: 'price_test' })
      ).rejects.toThrow('Failed to create checkout session');

      // Verify rate limit error hint
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing] ❌ Create checkout session failed'
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing]   Type: StripeRateLimitError'
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing]   💡 Hint: Too many requests - implement retry logic'
      );
    });

    it('should log error without hints for non-Stripe errors', async () => {
      const genericError = new Error('Generic error message');

      mockStripe.checkout.sessions.create.mockRejectedValue(genericError);

      await expect(
        service.createCheckoutSession('user-123', { priceId: 'price_test' })
      ).rejects.toThrow('Failed to create checkout session');

      // Verify generic error logging (no type, code, param fields)
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing] ❌ Create checkout session failed'
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing]   Error:',
        genericError
      );
    });

    it('should log all error properties when available', async () => {
      const stripeError = {
        type: 'StripeInvalidRequestError',
        message: 'Price already exists',
        code: 'resource_already_exists',
        param: 'price_id',
        statusCode: 409,
      };

      mockStripe.checkout.sessions.create.mockRejectedValue(stripeError);

      await expect(
        service.createCheckoutSession('user-123', { priceId: 'duplicate' })
      ).rejects.toThrow('Failed to create checkout session');

      // Verify all error properties are logged
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing] ❌ Create checkout session failed'
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing]   Type: StripeInvalidRequestError'
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing]   Message: Price already exists'
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing]   Code: resource_already_exists'
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing]   Parameter: price_id'
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Billing]   HTTP Status: 409'
      );
    });
  });
});
