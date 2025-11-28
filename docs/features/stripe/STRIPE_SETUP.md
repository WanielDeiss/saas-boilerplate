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
STRIPE_WEBHOOK_SECRET=whsec_... # Leave blank for now, add after webhook setup (see Production Webhook Endpoint section)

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
