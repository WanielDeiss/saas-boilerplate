# Stripe Customization Examples

This document provides code examples for common Stripe customization scenarios.

## Example 1: Change Pricing

### Scenario: Change Pro plan to $39/month

**Step 1: Update Stripe product price**
1. Go to Stripe Dashboard > Products
2. Edit "Pro Plan (Monthly)" price to $39

**Step 2: Update frontend pricing page**

```typescript
// client/src/marketing/pages/Pricing.tsx

const tiers = [
  {
    name: 'Pro',
    price: billingInterval === 'monthly' ? 39 : 390, // Changed from 29/290
    // ... rest of config
  },
];
```

**Step 3: Update backend config (optional)**

```typescript
// server/features/billing/billing.config.ts

export const PRICING_TIERS: Record<string, PriceTier> = {
  pro: {
    priceMonthly: 3900, // Changed from 2900 ($39.00)
    priceYearly: 39000, // Changed from 29000 ($390.00)
    // ... rest of config
  },
};
```

---

## Example 2: Add New "Team" Tier

### Scenario: Add Team plan between Pro and Enterprise

**Step 1: Update database schema**

```typescript
// shared/schema.ts

export const subscriptionTierEnum = pgEnum("subscription_tier", [
  "free",
  "pro",
  "team", // ← New tier
  "enterprise"
]);
```

**Step 2: Push schema change**

```bash
npm run db:push
```

**Step 3: Create Stripe product**
1. Stripe Dashboard > Products > Add product
2. Name: "Team Plan"
3. Recurring price: $99/month
4. Copy Price ID: `price_team_monthly`

**Step 4: Add environment variable**

```bash
STRIPE_PRICE_ID_TEAM_MONTHLY=price_team_monthly
```

**Step 5: Update config schema**

```typescript
// server/shared/lib/config.ts

stripe: z.object({
  // ... existing fields
  priceIdTeamMonthly: z.string().optional(), // ← Add
}),

// In parsing section:
stripe: process.env.STRIPE_SECRET_KEY ? {
  // ... existing fields
  priceIdTeamMonthly: process.env.STRIPE_PRICE_ID_TEAM_MONTHLY, // ← Add
} : undefined,
```

**Step 6: Update pricing config**

```typescript
// server/features/billing/billing.config.ts

export const PRICING_TIERS: Record<string, PriceTier> = {
  // ... existing tiers
  team: {
    id: 'team',
    name: 'Team',
    priceMonthly: 9900, // $99.00
    stripePriceIdMonthly: config.stripe?.priceIdTeamMonthly,
    features: [
      '50,000 API calls per month',
      '500 GB storage',
      'Team collaboration',
      'Priority support',
      'Advanced analytics',
    ],
    limits: {
      apiCalls: 50000,
      storage: 500,
    },
  },
};
```

**Step 7: Update billing service mapper**

```typescript
// server/features/billing/billing.service.ts

private mapPriceIdToTier(priceId: string): 'free' | 'pro' | 'team' | 'enterprise' {
  if (!config.stripe) return 'free';

  if (priceId === config.stripe.priceIdProMonthly || priceId === config.stripe.priceIdProYearly) {
    return 'pro';
  }

  if (priceId === config.stripe.priceIdTeamMonthly) { // ← Add
    return 'team';
  }

  if (priceId === config.stripe.priceIdEnterprise) {
    return 'enterprise';
  }

  return 'free';
}
```

**Step 8: Update frontend pricing page**

```typescript
// client/src/marketing/pages/Pricing.tsx

const tiers = [
  // ... existing tiers
  {
    name: 'Team',
    price: 99,
    priceId: import.meta.env.VITE_STRIPE_PRICE_ID_TEAM_MONTHLY,
    description: 'For growing teams',
    features: [
      '50,000 API calls per month',
      '500 GB storage',
      'Team collaboration',
      'Priority support',
      'Advanced analytics',
    ],
    cta: 'Start Free Trial',
    highlighted: true, // Make this the recommended plan
  },
];
```

---

## Example 3: Add Usage-Based Pricing

### Scenario: Add metered billing for API calls

**Step 1: Create metered price in Stripe**
1. Stripe Dashboard > Products > Add product
2. Name: "API Calls (Metered)"
3. Pricing model: **Usage-based**
4. Unit: "API call"
5. Price: $0.001 per API call
6. Copy Price ID: `price_api_calls_metered`

**Step 2: Create subscription with metered item**

```typescript
// server/features/billing/billing.service.ts

async createCheckoutSession(/* ... */) {
  // ... existing code

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    line_items: [
      {
        price: request.priceId, // Base subscription
        quantity: 1,
      },
      {
        price: 'price_api_calls_metered', // Metered API calls
      },
    ],
    // ... rest of config
  });
}
```

**Step 3: Report usage to Stripe**

```typescript
// server/features/usage/usage.service.ts

async reportUsage(subscriptionItemId: string, quantity: number) {
  const stripe = this.ensureConfigured();

  await stripe.subscriptionItems.createUsageRecord(
    subscriptionItemId,
    {
      quantity,
      timestamp: Math.floor(Date.now() / 1000),
      action: 'increment',
    }
  );
}
```

**Step 4: Track usage**

```typescript
// server/shared/middleware/track-usage.ts

import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { storage } from '../storage';
import { usageService } from '../../features/usage/usage.service';
import Stripe from 'stripe';
import { config } from '../lib/config';

const stripe = config.stripe ? new Stripe(config.stripe.secretKey, {
  apiVersion: '2024-11-20.acacia',
}) : null;

function getCurrentPeriod(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function trackApiUsage() {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.userId) {
      return next();
    }

    // Increment usage counter
    const period = getCurrentPeriod(); // e.g., "2025-11"
    await storage.incrementUsage(req.userId, 'api_calls', period, 1);

    // Report to Stripe (if user has metered subscription)
    const subscription = await storage.getSubscriptionByUserId(req.userId);
    if (subscription?.stripeSubscriptionId && stripe) {
      // Find metered subscription item
      const sub = await stripe.subscriptions.retrieve(subscription.stripeSubscriptionId);
      const meteredItem = sub.items.data.find(item =>
        item.price.id === 'price_api_calls_metered'
      );

      if (meteredItem) {
        await usageService.reportUsage(meteredItem.id, 1);
      }
    }

    next();
  };
}
```

---

## Example 4: Add Multi-Currency Support

### Scenario: Support USD, EUR, and GBP

**Step 1: Create prices for each currency**

In Stripe Dashboard, for each plan:
1. Create USD price (existing)
2. Create EUR price (e.g., €29/month for Pro)
3. Create GBP price (e.g., £25/month for Pro)

**Step 2: Update environment variables**

```bash
# USD (existing)
STRIPE_PRICE_ID_PRO_MONTHLY_USD=price_...
STRIPE_PRICE_ID_PRO_YEARLY_USD=price_...

# EUR
STRIPE_PRICE_ID_PRO_MONTHLY_EUR=price_...
STRIPE_PRICE_ID_PRO_YEARLY_EUR=price_...

# GBP
STRIPE_PRICE_ID_PRO_MONTHLY_GBP=price_...
STRIPE_PRICE_ID_PRO_YEARLY_GBP=price_...
```

**Step 3: Update config schema**

```typescript
// server/shared/lib/config.ts

stripe: z.object({
  // ... existing
  priceIdProMonthlyUsd: z.string().optional(),
  priceIdProMonthlyEur: z.string().optional(),
  priceIdProMonthlyGbp: z.string().optional(),
  // ... more currencies
}),
```

**Step 4: Create currency detection helper**

```typescript
// server/shared/lib/currency.ts

import { Request } from 'express';
import { AuthRequest } from '../types';
import { config } from './config';
import geoip from 'geoip-lite'; // npm install geoip-lite @types/geoip-lite

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function getStripeConfig() {
  if (!config.stripe) {
    throw new Error('Stripe not configured');
  }
  return config.stripe;
}

export function detectCurrency(req: Request): 'usd' | 'eur' | 'gbp' {
  // Option 1: From user preference
  const user = (req as AuthRequest).user;
  if (user?.currency) {
    return user.currency;
  }

  // Option 2: From IP geolocation (use library like 'geoip-lite')
  const ip = req.ip || req.headers['x-forwarded-for'] as string;
  const geo = geoip.lookup(ip);

  if (geo?.country === 'GB') return 'gbp';
  if (['DE', 'FR', 'IT', 'ES', 'NL'].includes(geo?.country || '')) return 'eur';

  return 'usd'; // Default
}

export function getPriceIdForCurrency(
  tier: string,
  interval: 'monthly' | 'yearly',
  currency: 'usd' | 'eur' | 'gbp'
): string | undefined {
  const stripeConfig = getStripeConfig();
  const key = `priceId${capitalize(tier)}${capitalize(interval)}${currency.toUpperCase()}`;
  return stripeConfig[key];
}
```

**Step 5: Update checkout handler**

```typescript
// server/features/billing/billing.handlers.ts

export async function createCheckoutSession(req: AuthRequest, res: Response) {
  const { tier, billingInterval } = req.body;

  // Detect currency
  const currency = detectCurrency(req);

  // Get price ID for currency
  const finalPriceId = getPriceIdForCurrency(tier, billingInterval, currency);

  if (!finalPriceId) {
    throw new InternalServerError(`Price not available in ${currency.toUpperCase()}`);
  }

  // ... rest of checkout logic
}
```

**Step 6: Update frontend to display prices**

```typescript
// client/src/marketing/pages/Pricing.tsx

const PRICES = {
  pro: {
    usd: { monthly: 29, yearly: 290 },
    eur: { monthly: 29, yearly: 290 },
    gbp: { monthly: 25, yearly: 250 },
  },
};

// Detect user currency
const userCurrency = detectUserCurrency(); // From browser locale or user preference

// Display price
<span>{PRICES.pro[userCurrency].monthly}</span>
```

---

## Example 5: Add Coupons/Discounts

### Scenario: Apply 20% discount for annual plans

**Step 1: Create coupon in Stripe**
1. Stripe Dashboard > Coupons > Create coupon
2. ID: `ANNUAL20`
3. Discount: 20% off
4. Duration: Once
5. Applies to: Specific products (select annual plans)

**Step 2: Add coupon to checkout**

```typescript
// server/features/billing/billing.schema.ts

export const createCheckoutSession = z.object({
  // ... existing fields
  couponCode: z.string().optional(), // ← Add
});
```

**Step 3: Apply coupon in checkout session**

```typescript
// server/features/billing/billing.service.ts

async createCheckoutSession(userId: string, request: CheckoutSessionRequest) {
  // ... existing code

  const session = await stripe.checkout.sessions.create({
    // ... existing fields
    discounts: request.couponCode ? [{
      coupon: request.couponCode,
    }] : undefined,
  });

  return { sessionId: session.id, url: session.url! };
}
```

**Step 4: Add coupon input to frontend**

```typescript
// client/src/app/features/billing/Billing.tsx

const [couponCode, setCouponCode] = useState('');

<input
  value={couponCode}
  onChange={(e) => setCouponCode(e.target.value)}
  placeholder="Coupon code"
/>

<Button onClick={() => createCheckout.mutate({
  tier: 'pro',
  billingInterval: 'yearly',
  couponCode, // ← Include
})}>
  Subscribe
</Button>
```

---

## Example 6: Add Free Trial Without Credit Card

### Scenario: 14-day trial with no credit card required

This requires a different approach since Stripe Checkout requires payment method.

**Option 1: Manual trial (database-only)**

**Step 1: Create trial on signup**

```typescript
// server/features/auth/auth.handlers.ts

async function signup(req: Request, res: Response) {
  // Create user
  const user = await storage.createUser(userData);

  // Calculate trial end date (14 days from now)
  const trialEnd = new Date();
  trialEnd.setDate(trialEnd.getDate() + 14);

  // Create trial subscription (database only, no Stripe)
  await storage.createSubscription({
    userId: user.id,
    tier: 'pro',
    status: 'trialing',
    currentPeriodStart: new Date(),
    currentPeriodEnd: trialEnd,
    cancelAtPeriodEnd: false,
  });

  res.json({ user });
}
```

**Step 2: Check trial expiration**

```typescript
// server/shared/middleware/check-trial.ts

export function checkTrialExpired() {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.userId) return next();

    const subscription = await storage.getSubscriptionByUserId(req.userId);

    if (subscription?.status === 'trialing' &&
        subscription.currentPeriodEnd < new Date()) {
      // Trial expired, downgrade to free
      await storage.updateSubscription(subscription.id, {
        tier: 'free',
        status: 'active',
      });
    }

    next();
  };
}
```

**Option 2: Stripe trial with payment method (convert later)**

Use Stripe's `trial_period_days` and collect payment method during trial.

```typescript
const session = await stripe.checkout.sessions.create({
  mode: 'subscription',
  subscription_data: {
    trial_period_days: 14,
  },
  // ... rest
});
```

---

## Resources

- [Stripe Product Pricing](https://stripe.com/docs/products-prices/pricing-models)
- [Usage-Based Pricing](https://stripe.com/docs/billing/subscriptions/usage-based)
- [Multi-Currency Support](https://stripe.com/docs/currencies)
- [Coupons & Promotions](https://stripe.com/docs/billing/subscriptions/coupons)
- [Trial Periods](https://stripe.com/docs/billing/subscriptions/trials)
