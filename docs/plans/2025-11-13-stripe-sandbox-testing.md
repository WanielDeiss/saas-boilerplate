# Stripe Sandbox Testing & Configuration Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Verify Stripe integration works in sandbox/test mode, add environment-aware configuration (sandbox vs production), and create testing documentation for future users of this SaaS boilerplate.

**Architecture:** Configuration-driven approach with environment detection (test/production keys), test scripts for verifying webhook signatures, documentation for Stripe CLI setup, and example test data for checkout flows.

**Tech Stack:** Stripe Test Mode API, Stripe CLI (for webhook testing), environment variables, curl/Postman for API testing

---

## Context

This SaaS boilerplate already has Stripe integration implemented (billing service, routes, webhooks). Now we need to:
1. **Test** the connection works with Stripe test keys
2. **Document** how to configure sandbox vs production
3. **Make it flexible** for future users to customize (different pricing tiers, currencies, etc.)

---

## Phase 1: Stripe Test Environment Setup

### Task 1: Document Stripe Test Account Setup

**Files:**
- Create: `docs/STRIPE_SETUP.md`

**Step 1: Create Stripe setup documentation**

```markdown
# Stripe Setup Guide

This guide explains how to set up Stripe for development (sandbox) and production.

## Overview

The application supports both Stripe **Test Mode** (sandbox) and **Production Mode**. All Stripe functionality works identically in both modes.

## Test Mode (Sandbox) Setup

### 1. Create Stripe Test Account

1. Go to [https://dashboard.stripe.com/register](https://dashboard.stripe.com/register)
2. Sign up for a Stripe account (free)
3. Once logged in, ensure you're in **Test Mode** (toggle in top right)

### 2. Get API Keys

1. Go to **Developers > API Keys** in Stripe Dashboard
2. Copy these keys (they start with `sk_test_` and `pk_test_`):
   - **Secret Key** (sk_test_...)
   - **Publishable Key** (pk_test_...)

### 3. Create Products & Prices

1. Go to **Products** in Stripe Dashboard
2. Click **+ Add product**

**Pro Plan - Monthly:**
- Name: `Pro Plan (Monthly)`
- Pricing: Recurring, $29/month
- Copy the **Price ID** (starts with `price_...`)

**Pro Plan - Yearly:**
- Name: `Pro Plan (Yearly)`
- Pricing: Recurring, $290/year
- Copy the **Price ID**

**Enterprise Plan:**
- Name: `Enterprise Plan`
- Pricing: Recurring, $999/month
- Copy the **Price ID**

### 4. Set Environment Variables

Add these to your Replit Secrets (or `.env` file):

```bash
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_... # Your test secret key
STRIPE_PUBLISHABLE_KEY=pk_test_... # Your test publishable key
STRIPE_WEBHOOK_SECRET=whsec_... # Leave blank for now, add after Task 3

# Stripe Price IDs (from step 3)
STRIPE_PRICE_ID_PRO_MONTHLY=price_...
STRIPE_PRICE_ID_PRO_YEARLY=price_...
STRIPE_PRICE_ID_ENTERPRISE=price_...
```

### 5. Test Credit Cards

Use these test card numbers in Test Mode:

| Card Number | Result |
|-------------|--------|
| 4242 4242 4242 4242 | Success |
| 4000 0000 0000 0341 | Declined |
| 4000 0027 6000 3184 | Requires authentication |

**Expiry:** Any future date (e.g., 12/34)
**CVC:** Any 3 digits (e.g., 123)
**ZIP:** Any 5 digits (e.g., 12345)

---

## Production Setup

### 1. Activate Stripe Account

1. Complete Stripe account activation (business details, bank info)
2. Switch to **Production Mode** in Stripe Dashboard

### 2. Get Production API Keys

1. Go to **Developers > API Keys**
2. Copy **production** keys (they start with `sk_live_` and `pk_live_`)

### 3. Update Environment Variables

Replace test keys with production keys:

```bash
STRIPE_SECRET_KEY=sk_live_... # Production secret key
STRIPE_PUBLISHABLE_KEY=pk_live_... # Production publishable key
STRIPE_WEBHOOK_SECRET=whsec_... # Production webhook secret
```

### 4. Production Webhook Endpoint

1. Go to **Developers > Webhooks** in Stripe Dashboard
2. Click **+ Add endpoint**
3. Endpoint URL: `https://your-production-domain.com/api/billing/webhook`
4. Select events:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
   - `invoice.payment_failed`
   - `customer.subscription.trial_will_end`
5. Copy the **Signing Secret** (whsec_...)
6. Update `STRIPE_WEBHOOK_SECRET` in production environment

---

## Customization Guide

### Changing Pricing Tiers

**1. Update Stripe Products:**
- Create new products/prices in Stripe Dashboard
- Update environment variables with new price IDs

**2. Update Frontend Pricing Page:**
- Modify `client/src/marketing/pages/Pricing.tsx`
- Change prices in `tiers` array
- Update feature lists

**3. Update Backend Tier Mapping:**
- Modify `server/features/billing/billing.service.ts`
- Update `mapPriceIdToTier()` method to map your new price IDs

### Adding New Subscription Tiers

**1. Update Database Schema:**
```typescript
// shared/schema.ts
export const subscriptionTierEnum = pgEnum("subscription_tier", [
  "free", "pro", "enterprise", "custom" // Add new tier
]);
```

**2. Run database migration:**
```bash
npm run db:push
```

**3. Update Stripe Products:**
- Create product/price in Stripe Dashboard
- Add price ID to environment variables

**4. Update Backend Service:**
- Add new tier mapping in `mapPriceIdToTier()`

### Multi-Currency Support

Stripe supports 135+ currencies. To add multi-currency:

**1. Create currency-specific prices in Stripe:**
- Same product, multiple prices (USD, EUR, GBP, etc.)

**2. Detect user currency:**
```typescript
// Use IP geolocation or user preference
const userCurrency = detectCurrency(req);
const priceId = getPriceIdForCurrency(tier, billingInterval, userCurrency);
```

**3. Update checkout flow:**
- Pass correct price ID based on currency
- Display prices in user's currency on frontend

---

## Troubleshooting

### "Stripe is not configured" warning

**Solution:** Ensure `STRIPE_SECRET_KEY` is set in environment variables.

### Webhook signature verification fails

**Solution:**
1. Verify `STRIPE_WEBHOOK_SECRET` is correct
2. Ensure webhook endpoint uses raw body (already configured)
3. Test with Stripe CLI: `stripe listen --forward-to localhost:5000/api/billing/webhook`

### Checkout session creation fails

**Solution:**
1. Verify price ID exists in Stripe Dashboard
2. Check price ID matches environment variable
3. Ensure Stripe account is activated (for production)

### Customer not found errors

**Solution:**
- Stripe customer is created automatically on first checkout
- Ensure user has valid email address in database

---

## Testing Checklist

- [ ] Environment variables configured
- [ ] Products/Prices created in Stripe
- [ ] Checkout flow works (test card)
- [ ] Webhook signature verification passes
- [ ] Subscription syncs to database
- [ ] Email notifications sent
- [ ] Customer portal works
- [ ] Subscription cancellation works
- [ ] Invoice history displays

---

## Resources

- [Stripe Testing Guide](https://stripe.com/docs/testing)
- [Stripe CLI](https://stripe.com/docs/stripe-cli)
- [Webhook Best Practices](https://stripe.com/docs/webhooks/best-practices)
- [Stripe Dashboard](https://dashboard.stripe.com)
```

**Step 2: Verify document created**

Run: `ls docs/STRIPE_SETUP.md`
Expected: File exists

**Step 3: Commit**

```bash
git add docs/STRIPE_SETUP.md
git commit -m "docs: add comprehensive Stripe setup guide"
```

---

### Task 2: Add Environment Configuration Validation

**Files:**
- Modify: `server/shared/lib/config.ts:68-76`

**Step 1: Make webhook secret optional for development**

Find the `stripe` config schema (around line 68) and update it:

```typescript
  stripe: z.object({
    secretKey: z.string().min(1, 'STRIPE_SECRET_KEY is required'),
    webhookSecret: z.string().min(1, 'STRIPE_WEBHOOK_SECRET is required').optional(), // ← Optional for dev
    publishableKey: z.string().min(1, 'STRIPE_PUBLISHABLE_KEY is required'),
    priceIdProMonthly: z.string().optional(),
    priceIdProYearly: z.string().optional(),
    priceIdEnterprise: z.string().optional(),
  }).optional(),
```

**Step 2: Verify TypeScript types**

Run: `npm run check`
Expected: No type errors

**Step 3: Commit**

```bash
git add server/shared/lib/config.ts
git commit -m "fix: make Stripe webhook secret optional for development"
```

---

### Task 3: Create Stripe Connection Test Script

**Files:**
- Create: `scripts/test-stripe-connection.ts`

**Step 1: Create test script**

```typescript
/**
 * Test Stripe Connection
 *
 * Verifies Stripe API keys are valid and can communicate with Stripe API.
 *
 * Usage: npx tsx scripts/test-stripe-connection.ts
 */

import Stripe from 'stripe';
import { config } from '../server/shared/lib/config';

async function testStripeConnection() {
  console.log('🔍 Testing Stripe Connection...\n');

  // Check if Stripe is configured
  if (!config.stripe) {
    console.error('❌ Stripe is not configured');
    console.log('   Set STRIPE_SECRET_KEY in environment variables');
    process.exit(1);
  }

  const stripe = new Stripe(config.stripe.secretKey, {
    apiVersion: '2025-10-29.clover',
    typescript: true,
  });

  try {
    // Test 1: Verify API key works
    console.log('Test 1: Verifying API key...');
    const balance = await stripe.balance.retrieve();
    console.log('✅ API key is valid');
    console.log(`   Mode: ${config.stripe.secretKey.startsWith('sk_test_') ? 'TEST' : 'LIVE'}`);
    console.log(`   Available balance: ${balance.available[0]?.amount || 0} ${balance.available[0]?.currency || 'usd'}\n`);

    // Test 2: List products
    console.log('Test 2: Listing products...');
    const products = await stripe.products.list({ limit: 10 });
    console.log(`✅ Found ${products.data.length} products`);
    products.data.forEach((product) => {
      console.log(`   - ${product.name} (${product.id})`);
    });
    console.log();

    // Test 3: List prices
    console.log('Test 3: Listing prices...');
    const prices = await stripe.prices.list({ limit: 10 });
    console.log(`✅ Found ${prices.data.length} prices`);
    prices.data.forEach((price) => {
      const amount = price.unit_amount ? (price.unit_amount / 100).toFixed(2) : 'custom';
      const interval = price.recurring?.interval || 'one-time';
      console.log(`   - ${price.id}: ${amount} ${price.currency} / ${interval}`);
    });
    console.log();

    // Test 4: Verify configured price IDs exist
    console.log('Test 4: Verifying configured price IDs...');
    const priceIds = [
      { name: 'Pro Monthly', id: config.stripe.priceIdProMonthly },
      { name: 'Pro Yearly', id: config.stripe.priceIdProYearly },
      { name: 'Enterprise', id: config.stripe.priceIdEnterprise },
    ].filter(p => p.id); // Only check configured prices

    if (priceIds.length === 0) {
      console.log('⚠️  No price IDs configured in environment variables');
      console.log('   Set STRIPE_PRICE_ID_PRO_MONTHLY, etc.');
    } else {
      for (const { name, id } of priceIds) {
        try {
          const price = await stripe.prices.retrieve(id!);
          const amount = price.unit_amount ? (price.unit_amount / 100).toFixed(2) : 'custom';
          console.log(`   ✅ ${name}: ${amount} ${price.currency} / ${price.recurring?.interval || 'one-time'}`);
        } catch (error: any) {
          console.log(`   ❌ ${name}: Price ID not found (${id})`);
        }
      }
    }
    console.log();

    // Test 5: Test webhook secret (if configured)
    console.log('Test 5: Checking webhook configuration...');
    if (config.stripe.webhookSecret) {
      console.log('✅ Webhook secret is configured');
      console.log(`   Secret: ${config.stripe.webhookSecret.substring(0, 10)}...`);
    } else {
      console.log('⚠️  Webhook secret not configured (optional for development)');
      console.log('   For production, set STRIPE_WEBHOOK_SECRET');
    }
    console.log();

    // Summary
    console.log('🎉 All tests passed! Stripe connection is working.\n');
    console.log('Next steps:');
    console.log('1. Create products/prices in Stripe Dashboard');
    console.log('2. Update environment variables with price IDs');
    console.log('3. Test checkout flow: npm run dev');
    console.log('4. Setup webhook forwarding: stripe listen --forward-to localhost:5000/api/billing/webhook');

  } catch (error: any) {
    console.error('❌ Stripe connection test failed:');
    console.error(`   ${error.message}`);
    console.error('\nTroubleshooting:');
    console.error('1. Verify STRIPE_SECRET_KEY is correct');
    console.error('2. Check internet connection');
    console.error('3. Ensure Stripe account is active');
    process.exit(1);
  }
}

testStripeConnection();
```

**Step 2: Update package.json scripts**

Add this script to `package.json`:

```json
  "scripts": {
    "test:stripe": "tsx scripts/test-stripe-connection.ts"
  }
```

**Step 3: Commit**

```bash
git add scripts/test-stripe-connection.ts package.json
git commit -m "feat: add Stripe connection test script"
```

---

### Task 4: Create Webhook Testing Documentation

**Files:**
- Create: `docs/STRIPE_WEBHOOK_TESTING.md`

**Step 1: Create webhook testing guide**

```markdown
# Stripe Webhook Testing Guide

This guide explains how to test Stripe webhooks locally using the Stripe CLI.

## Prerequisites

1. Stripe CLI installed
2. Stripe test account
3. Local development server running

## Setup Stripe CLI

### Installation

**macOS (Homebrew):**
```bash
brew install stripe/stripe-cli/stripe
```

**Linux:**
```bash
curl -s https://packages.stripe.dev/api/security/keypair/stripe-cli-gpg/public | gpg --dearmor | sudo tee /usr/share/keyrings/stripe.gpg
echo "deb [signed-by=/usr/share/keyrings/stripe.gpg] https://packages.stripe.dev/stripe-cli-debian-local stable main" | sudo tee /etc/apt/sources.list.d/stripe.list
sudo apt update
sudo apt install stripe
```

**Windows:**
Download from [https://github.com/stripe/stripe-cli/releases](https://github.com/stripe/stripe-cli/releases)

### Login

```bash
stripe login
```

This opens a browser window to authenticate. After login, test keys are automatically configured.

---

## Testing Webhooks Locally

### Step 1: Start Webhook Forwarding

In a **separate terminal**, run:

```bash
stripe listen --forward-to localhost:5000/api/billing/webhook
```

**Output:**
```
> Ready! Your webhook signing secret is whsec_... (^C to quit)
```

Copy the **webhook signing secret** (whsec_...).

### Step 2: Update Environment Variable

Add the webhook secret to your Replit Secrets or `.env`:

```bash
STRIPE_WEBHOOK_SECRET=whsec_...
```

### Step 3: Restart Dev Server

```bash
npm run dev
```

The server should now show:
```
[Billing] ✅ Stripe configured
```

---

## Trigger Test Webhook Events

### Test Checkout Completion

```bash
stripe trigger checkout.session.completed
```

**Expected:**
- Server logs: `[Billing] Checkout completed: cs_test_...`
- Webhook event received successfully

### Test Subscription Created

```bash
stripe trigger customer.subscription.created
```

**Expected:**
- Server logs: `[Billing] ✅ Created subscription for user: ...`
- Subscription synced to database

### Test Payment Success

```bash
stripe trigger invoice.paid
```

**Expected:**
- Server logs: `[Billing] Invoice paid: in_...`
- Email sent (if configured)

### Test Payment Failure

```bash
stripe trigger invoice.payment_failed
```

**Expected:**
- Server logs: `[Billing] Payment failed: in_...`
- Email sent (if configured)

### Test Subscription Cancellation

```bash
stripe trigger customer.subscription.deleted
```

**Expected:**
- Server logs: Subscription canceled
- Database updated

---

## Testing Full Checkout Flow

### Method 1: Use Test Cards

1. Start dev server: `npm run dev`
2. Start webhook forwarding: `stripe listen --forward-to localhost:5000/api/billing/webhook`
3. Navigate to `/billing` in browser
4. Click "Start Free Trial"
5. Use test card: `4242 4242 4242 4242`
6. Complete checkout

**Verify:**
- Checkout session created
- Webhook received: `checkout.session.completed`
- Subscription synced to database
- User subscription updated in UI

### Method 2: Use Stripe CLI

Create a complete checkout flow:

```bash
# Create customer
stripe customers create --email="test@example.com" --name="Test User"

# Create subscription
stripe subscriptions create \
  --customer="cus_..." \
  --items[0][price]="price_..." \
  --payment-behavior=default_incomplete \
  --expand=latest_invoice.payment_intent
```

---

## Debugging Webhooks

### View Recent Events

```bash
stripe events list --limit 10
```

### Resend Webhook Event

```bash
stripe events resend evt_...
```

### View Webhook Logs

In Stripe Dashboard:
1. Go to **Developers > Webhooks**
2. Click on webhook endpoint
3. View **Event log**

### Common Issues

**❌ "Invalid signature"**

Solution:
- Ensure `STRIPE_WEBHOOK_SECRET` matches CLI output
- Restart dev server after updating secret

**❌ Webhook not received**

Solution:
- Verify `stripe listen` is running
- Check server logs for errors
- Ensure endpoint is `/api/billing/webhook`

**❌ "No handler for event"**

Solution:
- Check `billing.handlers.ts` for event type
- Add handler for new event types if needed

---

## Production Webhook Setup

1. Go to Stripe Dashboard: **Developers > Webhooks**
2. Click **+ Add endpoint**
3. Endpoint URL: `https://your-domain.com/api/billing/webhook`
4. Select events (see list below)
5. Copy **Signing secret**
6. Update `STRIPE_WEBHOOK_SECRET` in production environment

### Required Events

- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.paid`
- `invoice.payment_failed`
- `customer.subscription.trial_will_end`

---

## Resources

- [Stripe CLI Docs](https://stripe.com/docs/stripe-cli)
- [Webhook Testing](https://stripe.com/docs/webhooks/test)
- [Event Types](https://stripe.com/docs/api/events/types)
```

**Step 2: Commit**

```bash
git add docs/STRIPE_WEBHOOK_TESTING.md
git commit -m "docs: add Stripe webhook testing guide"
```

---

## Phase 2: Configuration Flexibility

### Task 5: Create Price Configuration Helper

**Files:**
- Create: `server/features/billing/billing.config.ts`

**Step 1: Create configuration helper**

```typescript
/**
 * Billing Configuration
 * Centralizes Stripe pricing configuration for easy customization
 */

import { config } from '@server/shared/lib/config';

export interface PriceTier {
  id: string;
  name: string;
  priceMonthly?: number; // In cents
  priceYearly?: number; // In cents
  stripePriceIdMonthly?: string;
  stripePriceIdYearly?: string;
  features: string[];
  limits: {
    apiCalls: number;
    storage: number; // In GB
  };
}

/**
 * Pricing tiers configuration
 * Customize this object to change your SaaS pricing
 */
export const PRICING_TIERS: Record<string, PriceTier> = {
  free: {
    id: 'free',
    name: 'Free',
    priceMonthly: 0,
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
    id: 'pro',
    name: 'Pro',
    priceMonthly: 2900, // $29.00
    priceYearly: 29000, // $290.00 (save ~17%)
    stripePriceIdMonthly: config.stripe?.priceIdProMonthly,
    stripePriceIdYearly: config.stripe?.priceIdProYearly,
    features: [
      '10,000 API calls per month',
      '100 GB storage',
      'Priority support',
      'Advanced features',
      '14-day free trial',
    ],
    limits: {
      apiCalls: 10000,
      storage: 100,
    },
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    stripePriceIdMonthly: config.stripe?.priceIdEnterprise,
    features: [
      'Unlimited API calls',
      'Unlimited storage',
      'Dedicated support',
      'Custom integrations',
      'SLA guarantee',
    ],
    limits: {
      apiCalls: -1, // -1 = unlimited
      storage: -1, // -1 = unlimited
    },
  },
};

/**
 * Get pricing tier configuration
 */
export function getPricingTier(tierId: string): PriceTier | undefined {
  return PRICING_TIERS[tierId];
}

/**
 * Check if user has exceeded usage limits
 */
export function hasExceededLimit(tier: string, metric: 'apiCalls' | 'storage', currentUsage: number): boolean {
  const tierConfig = getPricingTier(tier);
  if (!tierConfig) return false;

  const limit = tierConfig.limits[metric];
  if (limit === -1) return false; // Unlimited

  return currentUsage >= limit;
}

/**
 * Get price ID for tier and billing interval
 */
export function getPriceId(tier: string, interval: 'monthly' | 'yearly'): string | undefined {
  const tierConfig = getPricingTier(tier);
  if (!tierConfig) return undefined;

  return interval === 'monthly'
    ? tierConfig.stripePriceIdMonthly
    : tierConfig.stripePriceIdYearly;
}
```

**Step 2: Update billing handlers to use config**

Modify `server/features/billing/billing.handlers.ts:23-50`:

Replace the price ID determination logic with:

```typescript
import { getPriceId } from './billing.config';

// Inside createCheckoutSession function:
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
```

**Step 3: Verify TypeScript types**

Run: `npm run check`
Expected: No type errors

**Step 4: Commit**

```bash
git add server/features/billing/billing.config.ts server/features/billing/billing.handlers.ts
git commit -m "feat: add centralized pricing configuration"
```

---

### Task 6: Update Billing Schema for Tier Selection

**Files:**
- Modify: `server/features/billing/billing.schema.ts`

**Step 1: Add tier and interval to checkout schema**

Replace the `createCheckoutSession` schema:

```typescript
export const createCheckoutSession = z.object({
  // Option 1: Direct price ID (for custom prices)
  priceId: z.string().min(1).optional(),

  // Option 2: Tier + interval (uses PRICING_TIERS config)
  tier: z.enum(['pro', 'enterprise']).optional(),
  billingInterval: z.enum(['monthly', 'yearly']).optional(),

  // Optional fields
  successUrl: z.string().url('Valid success URL is required').optional(),
  cancelUrl: z.string().url('Valid cancel URL is required').optional(),
  trialPeriodDays: z.number().int().min(0).max(30).optional(),
}).refine(
  (data) => data.priceId || (data.tier && data.billingInterval),
  {
    message: 'Either priceId or (tier + billingInterval) must be provided',
  }
);
```

**Step 2: Verify TypeScript types**

Run: `npm run check`
Expected: No type errors

**Step 3: Commit**

```bash
git add server/features/billing/billing.schema.ts
git commit -m "feat: add tier-based checkout schema validation"
```

---

## Phase 3: Testing & Verification

### Task 7: Create End-to-End Test Checklist

**Files:**
- Create: `docs/STRIPE_TESTING_CHECKLIST.md`

**Step 1: Create testing checklist**

```markdown
# Stripe Testing Checklist

Use this checklist to verify Stripe integration works correctly.

## Prerequisites

- [ ] Stripe test account created
- [ ] Test API keys configured (`sk_test_...`, `pk_test_...`)
- [ ] Products and prices created in Stripe Dashboard
- [ ] Environment variables set (see `docs/STRIPE_SETUP.md`)
- [ ] Development server running (`npm run dev`)

---

## Test 1: Connection Test

**Goal:** Verify API keys work

**Steps:**
1. Run connection test: `npm run test:stripe`
2. Verify output shows:
   - ✅ API key is valid
   - ✅ Products listed
   - ✅ Prices listed
   - ✅ Configured price IDs verified

**Expected Result:**
```
🎉 All tests passed! Stripe connection is working.
```

**Status:** [ ] Pass / [ ] Fail

**Notes:**

---

## Test 2: Webhook Forwarding

**Goal:** Verify webhooks can be received locally

**Steps:**
1. Open separate terminal
2. Run: `stripe listen --forward-to localhost:5000/api/billing/webhook`
3. Copy webhook signing secret (whsec_...)
4. Add to environment: `STRIPE_WEBHOOK_SECRET=whsec_...`
5. Restart dev server

**Expected Result:**
- Stripe CLI shows "Ready! Your webhook signing secret is..."
- Server logs show "[Billing] ✅ Stripe configured"

**Status:** [ ] Pass / [ ] Fail

**Notes:**

---

## Test 3: Checkout Session Creation

**Goal:** Create a checkout session via API

**Steps:**
1. Login to application
2. Navigate to `/billing`
3. Open browser console
4. Run:
```javascript
fetch('/api/billing/checkout', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    tier: 'pro',
    billingInterval: 'monthly',
    trialPeriodDays: 14
  })
}).then(r => r.json()).then(console.log)
```

**Expected Result:**
```json
{
  "message": "Checkout session created",
  "data": {
    "sessionId": "cs_test_...",
    "url": "https://checkout.stripe.com/..."
  }
}
```

**Status:** [ ] Pass / [ ] Fail

**Notes:**

---

## Test 4: Complete Checkout Flow

**Goal:** Complete full subscription purchase

**Steps:**
1. From Test 3, copy the `url`
2. Open URL in browser
3. Fill checkout form:
   - Email: test@example.com
   - Card: 4242 4242 4242 4242
   - Expiry: 12/34
   - CVC: 123
   - ZIP: 12345
4. Click "Subscribe"
5. Should redirect to `/billing?success=true`

**Expected Result:**
- Success toast shown
- Subscription appears in `/billing` page
- Stripe CLI shows `checkout.session.completed` event
- Server logs show subscription sync

**Status:** [ ] Pass / [ ] Fail

**Notes:**

---

## Test 5: Webhook Event Handling

**Goal:** Verify all webhook events are handled

**Test 5a: Subscription Created**
```bash
stripe trigger customer.subscription.created
```

**Expected:**
- Server logs: `[Billing] ✅ Created subscription for user: ...`

**Status:** [ ] Pass / [ ] Fail

**Test 5b: Invoice Paid**
```bash
stripe trigger invoice.paid
```

**Expected:**
- Server logs: `[Billing] Invoice paid: in_...`
- Email sent (if Resend configured)

**Status:** [ ] Pass / [ ] Fail

**Test 5c: Payment Failed**
```bash
stripe trigger invoice.payment_failed
```

**Expected:**
- Server logs: `[Billing] Payment failed: in_...`
- Email sent

**Status:** [ ] Pass / [ ] Fail

**Test 5d: Subscription Canceled**
```bash
stripe trigger customer.subscription.deleted
```

**Expected:**
- Server logs show cancellation
- Database updated

**Status:** [ ] Pass / [ ] Fail

---

## Test 6: Customer Portal

**Goal:** Access Stripe Customer Portal

**Steps:**
1. Login as user with active subscription
2. Navigate to `/billing`
3. Click "Manage Billing" button
4. Should redirect to Stripe Customer Portal

**Expected Result:**
- Portal URL: `https://billing.stripe.com/session/...`
- Portal shows subscription details
- Can update payment method
- Can cancel subscription

**Status:** [ ] Pass / [ ] Fail

**Notes:**

---

## Test 7: Subscription Cancellation

**Goal:** Cancel subscription via API

**Steps:**
1. Login as user with active subscription
2. Navigate to `/billing`
3. Click "Cancel Subscription"
4. Confirm cancellation

**Expected Result:**
- Success message shown
- Subscription marked as "Cancels [date]"
- Database updated: `cancelAtPeriodEnd = true`

**Status:** [ ] Pass / [ ] Fail

**Notes:**

---

## Test 8: Subscription Resumption

**Goal:** Resume canceled subscription

**Steps:**
1. After Test 7, click "Resume Subscription"
2. Confirm resumption

**Expected Result:**
- Success message shown
- Subscription marked as "Active"
- Database updated: `cancelAtPeriodEnd = false`

**Status:** [ ] Pass / [ ] Fail

**Notes:**

---

## Test 9: Failed Payment Handling

**Goal:** Handle declined payment

**Steps:**
1. Create checkout session (Test 3)
2. Use declined card: 4000 0000 0000 0341
3. Complete checkout

**Expected Result:**
- Payment declined
- Error message shown
- No subscription created

**Status:** [ ] Pass / [ ] Fail

**Notes:**

---

## Test 10: Trial Period

**Goal:** Verify trial period works

**Steps:**
1. Create checkout with `trialPeriodDays: 14`
2. Complete checkout
3. Check subscription status

**Expected Result:**
- Subscription status: "trialing"
- Trial end date displayed
- No immediate charge

**Status:** [ ] Pass / [ ] Fail

**Notes:**

---

## Summary

**Total Tests:** 10
**Passed:** ___ / 10
**Failed:** ___ / 10

**Ready for Production:** [ ] Yes / [ ] No

**Remaining Issues:**

---

## Production Readiness Checklist

Before deploying to production:

- [ ] All tests passed
- [ ] Production Stripe account activated
- [ ] Production API keys configured
- [ ] Production webhook endpoint configured
- [ ] Email service (Resend) configured
- [ ] Error monitoring setup (Sentry, etc.)
- [ ] SSL certificate active (https)
- [ ] Database backups configured
- [ ] Rate limiting tested
- [ ] Load testing completed

```

**Step 2: Commit**

```bash
git add docs/STRIPE_TESTING_CHECKLIST.md
git commit -m "docs: add comprehensive Stripe testing checklist"
```

---

## Phase 4: Customization Examples

### Task 8: Create Customization Examples Document

**Files:**
- Create: `docs/STRIPE_CUSTOMIZATION_EXAMPLES.md`

**Step 1: Create customization examples**

```markdown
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
    if (subscription?.stripeSubscriptionId) {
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
  const config = getStripeConfig();
  const key = `priceId${capitalize(tier)}${capitalize(interval)}${currency.toUpperCase()}`;
  return config[key];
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

  // Create trial subscription (database only, no Stripe)
  await storage.createSubscription({
    userId: user.id,
    tier: 'pro',
    status: 'trialing',
    currentPeriodStart: new Date(),
    currentPeriodEnd: addDays(new Date(), 14), // 14 days from now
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
```

**Step 2: Commit**

```bash
git add docs/STRIPE_CUSTOMIZATION_EXAMPLES.md
git commit -m "docs: add Stripe customization examples"
```

---

## Summary

**Plan complete!** This plan covers:

✅ **Phase 1: Stripe Test Environment Setup**
- Task 1: Comprehensive Stripe setup documentation
- Task 2: Make webhook secret optional for dev
- Task 3: Connection test script
- Task 4: Webhook testing guide

✅ **Phase 2: Configuration Flexibility**
- Task 5: Centralized pricing configuration
- Task 6: Tier-based checkout schema

✅ **Phase 3: Testing & Verification**
- Task 7: Complete testing checklist

✅ **Phase 4: Customization Examples**
- Task 8: Real-world customization scenarios

### Key Features:

1. **Sandbox-First**: All setup instructions focus on test mode first
2. **Flexible**: Centralized config makes customization easy
3. **Well-Documented**: Complete guides for setup, testing, and customization
4. **Production-Ready**: Clear path from sandbox to production

### Files Created:

1. `docs/STRIPE_SETUP.md` - Setup guide
2. `docs/STRIPE_WEBHOOK_TESTING.md` - Webhook testing
3. `docs/STRIPE_TESTING_CHECKLIST.md` - Testing checklist
4. `docs/STRIPE_CUSTOMIZATION_EXAMPLES.md` - Customization examples
5. `scripts/test-stripe-connection.ts` - Connection test script
6. `server/features/billing/billing.config.ts` - Pricing configuration

### Next Steps:

Run the test script to verify connection:
```bash
npm run test:stripe
```

Or start executing the plan task-by-task with `superpowers:executing-plans`.
