import { describe, it, expect } from 'vitest';
import {
  createMockSubscription,
  createMockInvoice,
  mockPlans,
  mockSubscriptionScenarios,
  mockInvoiceScenarios,
} from './fixtures/billing-mocks';

describe('Billing Mocks', () => {
  describe('createMockSubscription', () => {
    it('should create mock subscription with defaults', () => {
      const sub = createMockSubscription();
      expect(sub.tier).toBe('pro');
      expect(sub.status).toBe('active');
      expect(sub.userId).toBe('user_test123');
      expect(sub.stripeCustomerId).toBe('cus_test123');
      expect(sub.stripeSubscriptionId).toBe('sub_stripe123');
      expect(sub.stripePriceId).toBe('price_pro_monthly');
      expect(sub.billingInterval).toBe('monthly');
      expect(sub.cancelAtPeriodEnd).toBe(false);
    });

    it('should create mock subscription with overrides', () => {
      const sub = createMockSubscription({
        tier: 'ultra',
        status: 'past_due',
        cancelAtPeriodEnd: true,
      });
      expect(sub.tier).toBe('ultra');
      expect(sub.status).toBe('past_due');
      expect(sub.cancelAtPeriodEnd).toBe(true);
    });

    it('should support null overrides for free tier', () => {
      const sub = createMockSubscription({
        tier: 'free',
        stripeCustomerId: null,
        stripeSubscriptionId: null,
        stripePriceId: null,
        billingInterval: null,
      });
      expect(sub.tier).toBe('free');
      expect(sub.stripeCustomerId).toBeNull();
      expect(sub.stripeSubscriptionId).toBeNull();
      expect(sub.stripePriceId).toBeNull();
      expect(sub.billingInterval).toBeNull();
    });
  });

  describe('createMockInvoice', () => {
    it('should create mock invoice with defaults', () => {
      const invoice = createMockInvoice();
      expect(invoice.id).toBe('in_test123');
      expect(invoice.amount).toBe(2900);
      expect(invoice.currency).toBe('usd');
      expect(invoice.status).toBe('paid');
      expect(invoice.hostedUrl).toBe('https://invoice.stripe.com/test');
      expect(invoice.pdfUrl).toBe('https://invoice.stripe.com/test.pdf');
    });

    it('should create mock invoice with overrides', () => {
      const invoice = createMockInvoice({
        id: 'in_custom',
        amount: 9900,
        status: 'open',
      });
      expect(invoice.id).toBe('in_custom');
      expect(invoice.amount).toBe(9900);
      expect(invoice.status).toBe('open');
    });
  });

  describe('mockPlans', () => {
    it('should have all plan tiers', () => {
      expect(mockPlans.free).toBeDefined();
      expect(mockPlans.pro).toBeDefined();
      expect(mockPlans.enterprise).toBeDefined();
    });

    it('should have correct free plan structure', () => {
      expect(mockPlans.free.id).toBe('free');
      expect(mockPlans.free.name).toBe('Free');
      expect(mockPlans.free.price).toBe(0);
      expect(mockPlans.free.interval).toBe('month');
      expect(mockPlans.free.features).toBeInstanceOf(Array);
    });

    it('should have correct pro plan structure', () => {
      expect(mockPlans.pro.id).toBe('price_pro_monthly');
      expect(mockPlans.pro.name).toBe('Pro');
      expect(mockPlans.pro.price).toBe(2900);
      expect(mockPlans.pro.interval).toBe('month');
      expect(mockPlans.pro.features).toBeInstanceOf(Array);
    });

    it('should have correct enterprise plan structure', () => {
      expect(mockPlans.enterprise.id).toBe('price_enterprise_monthly');
      expect(mockPlans.enterprise.name).toBe('Enterprise');
      expect(mockPlans.enterprise.price).toBe(9900);
      expect(mockPlans.enterprise.interval).toBe('month');
      expect(mockPlans.enterprise.features).toBeInstanceOf(Array);
    });
  });

  describe('mockSubscriptionScenarios', () => {
    it('should have free tier scenario', () => {
      const sub = mockSubscriptionScenarios.free;
      expect(sub.tier).toBe('free');
      expect(sub.status).toBe('active');
      expect(sub.stripeCustomerId).toBeNull();
      expect(sub.stripeSubscriptionId).toBeNull();
    });

    it('should have active pro scenario', () => {
      const sub = mockSubscriptionScenarios.activePro;
      expect(sub.tier).toBe('pro');
      expect(sub.status).toBe('active');
      expect(sub.cancelAtPeriodEnd).toBe(false);
      expect(sub.billingInterval).toBe('monthly');
    });

    it('should have active pro yearly scenario', () => {
      const sub = mockSubscriptionScenarios.activeProYearly;
      expect(sub.tier).toBe('pro');
      expect(sub.status).toBe('active');
      expect(sub.billingInterval).toBe('yearly');
    });

    it('should have canceled pro scenario', () => {
      const sub = mockSubscriptionScenarios.canceledPro;
      expect(sub.tier).toBe('pro');
      expect(sub.status).toBe('active');
      expect(sub.cancelAtPeriodEnd).toBe(true);
    });

    it('should have past due scenario', () => {
      const sub = mockSubscriptionScenarios.pastDue;
      expect(sub.status).toBe('past_due');
    });

    it('should have canceled scenario', () => {
      const sub = mockSubscriptionScenarios.canceled;
      expect(sub.status).toBe('canceled');
      expect(sub.stripeSubscriptionId).toBeNull();
    });

    it('should have trialing scenario', () => {
      const sub = mockSubscriptionScenarios.trialing;
      expect(sub.status).toBe('trialing');
    });

    it('should have active enterprise scenario', () => {
      const sub = mockSubscriptionScenarios.activeEnterprise;
      expect(sub.tier).toBe('ultra');
      expect(sub.status).toBe('active');
    });

    it('should have scheduled downgrade scenario', () => {
      const sub = mockSubscriptionScenarios.scheduledDowngradeToFree;
      expect(sub.tier).toBe('pro');
      expect(sub.scheduledTier).toBe('free');
      expect(sub.cancelAtPeriodEnd).toBe(true);
      expect(sub.scheduledChangeDate).toBeInstanceOf(Date);
    });

    it('should have scheduled interval change scenario', () => {
      const sub = mockSubscriptionScenarios.scheduledIntervalChange;
      expect(sub.billingInterval).toBe('monthly');
      expect(sub.scheduledBillingInterval).toBe('yearly');
      expect(sub.scheduledChangeDate).toBeInstanceOf(Date);
    });
  });

  describe('mockInvoiceScenarios', () => {
    it('should have paid invoice scenario', () => {
      const invoice = mockInvoiceScenarios.paid;
      expect(invoice.status).toBe('paid');
      expect(invoice.amount).toBe(2900);
    });

    it('should have pending invoice scenario', () => {
      const invoice = mockInvoiceScenarios.pending;
      expect(invoice.status).toBe('open');
    });

    it('should have failed invoice scenario', () => {
      const invoice = mockInvoiceScenarios.failed;
      expect(invoice.status).toBe('uncollectible');
    });

    it('should have invoice history scenario', () => {
      const history = mockInvoiceScenarios.history;
      expect(history).toBeInstanceOf(Array);
      expect(history).toHaveLength(3);
      expect(history[0].id).toBe('in_1');
      expect(history[1].id).toBe('in_2');
      expect(history[2].id).toBe('in_3');
    });
  });
});
