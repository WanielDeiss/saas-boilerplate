import type Stripe from 'stripe';

export const mockStripeCustomer: Stripe.Customer = {
  id: 'cus_test123',
  object: 'customer',
  email: 'test@example.com',
  created: Date.now() / 1000,
  livemode: false,
} as any;

export const mockStripeSubscription: Stripe.Subscription = {
  id: 'sub_test123',
  object: 'subscription',
  customer: 'cus_test123',
  status: 'active',
  items: {
    object: 'list',
    data: [
      {
        id: 'si_test123',
        object: 'subscription_item',
        price: {
          id: 'price_test123',
          object: 'price',
          active: true,
          currency: 'usd',
          unit_amount: 2900,
          recurring: {
            interval: 'month',
            interval_count: 1,
          },
        } as Stripe.Price,
        quantity: 1,
      } as Stripe.SubscriptionItem,
    ],
    has_more: false,
    url: '/v1/subscription_items',
  },
  current_period_start: Date.now() / 1000,
  current_period_end: (Date.now() / 1000) + 30 * 24 * 60 * 60,
  cancel_at_period_end: false,
  metadata: {
    userId: 'user-123',
  },
} as any;

export const mockCheckoutSession: Stripe.Checkout.Session = {
  id: 'cs_test123',
  object: 'checkout.session',
  customer: 'cus_test123',
  status: 'complete',
  url: 'https://checkout.stripe.com/pay/cs_test123',
  metadata: {
    userId: 'user-123',
  },
} as any;

export const mockWebhookEvent = (type: string, data: any): Stripe.Event => ({
  id: 'evt_test123',
  object: 'event',
  type,
  data: { object: data },
  created: Date.now() / 1000,
  livemode: false,
  api_version: '2025-10-29.clover',
  pending_webhooks: 0,
  request: null,
} as any);
