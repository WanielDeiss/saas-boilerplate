# Stripe Integration Documentation

Complete guide to the Stripe billing integration in the SaaS boilerplate.

## 📚 Documentation Files

### Setup Guides

#### [Stripe Setup](STRIPE_SETUP.md)
**Overview of Stripe integration**
- Architecture and data flow
- Required Stripe configuration
- Environment variables
- Product and price setup

#### [Local Development](STRIPE_LOCAL_DEVELOPMENT.md)
**Running Stripe locally**
- Setting up Stripe CLI
- Testing webhooks locally
- Using test cards
- Debugging payment flows

#### [Production Setup](STRIPE_PRODUCTION_SETUP.md)
**Deploying to production**
- Live vs test mode
- Webhook endpoint configuration
- Security best practices
- Going live checklist

### Testing & Tools

#### [CLI Setup](STRIPE_CLI_SETUP.md)
**Installing and using Stripe CLI**
- Installation instructions
- Forwarding webhooks
- Testing events
- Common commands

#### [Webhook Testing](STRIPE_WEBHOOK_TESTING.md)
**Testing webhook integration**
- Manual webhook testing
- Automated tests
- Webhook signature verification
- Common webhook events

#### [Testing Checklist](STRIPE_TESTING_CHECKLIST.md)
**Complete testing guide**
- Subscription creation
- Upgrades and downgrades
- Cancellations
- Payment failures
- Webhook handling

### Customization

#### [Customization Examples](STRIPE_CUSTOMIZATION_EXAMPLES.md)
**How to customize the integration**
- Adding new tiers
- Changing pricing
- Custom billing cycles
- Usage-based billing
- Add-ons and metering

---

## 🎯 Quick Start

### 1. Get Stripe Account
1. Sign up at [stripe.com](https://stripe.com)
2. Complete account verification
3. Get API keys from [Dashboard → API Keys](https://dashboard.stripe.com/test/apikeys)

### 2. Configure Environment

```bash
# .env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...  # Get after webhook setup
```

### 3. Create Products

**In Stripe Dashboard:**
1. Go to [Products](https://dashboard.stripe.com/test/products)
2. Create products:
   - **Pro Plan** - Monthly and yearly prices
   - **Ultra Plan** - Monthly and yearly prices

3. Copy price IDs to `.env`:
```bash
STRIPE_PRICE_ID_PRO_MONTHLY=price_...
STRIPE_PRICE_ID_PRO_YEARLY=price_...
STRIPE_PRICE_ID_ULTRA_MONTHLY=price_...
STRIPE_PRICE_ID_ULTRA_YEARLY=price_...
```

### 4. Set Up Webhooks

**Local Development:**
```bash
stripe listen --forward-to localhost:5000/api/billing/webhook
# Copy webhook secret to .env
```

**Production:**
1. Go to [Webhooks](https://dashboard.stripe.com/webhooks)
2. Add endpoint: `https://yourdomain.com/api/billing/webhook`
3. Select events:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
   - `invoice.payment_failed`
4. Copy signing secret to production `.env`

### 5. Test

```bash
# Start app
npm run dev

# In another terminal, forward webhooks
stripe listen --forward-to localhost:5000/api/billing/webhook

# Test subscription flow
# 1. Visit /billing
# 2. Click "Upgrade to Pro"
# 3. Use test card: 4242 4242 4242 4242
```

---

## 💳 Included Features

### Subscription Management
- ✅ 3-tier pricing (Free, Pro, Ultra)
- ✅ Monthly and yearly billing
- ✅ Proration on upgrades/downgrades
- ✅ Scheduled tier changes
- ✅ Subscription pause/resume
- ✅ Cancellation with feedback

### Payment Features
- ✅ Stripe Checkout integration
- ✅ Customer Portal for self-service
- ✅ Payment method updates
- ✅ Invoice history
- ✅ Failed payment handling
- ✅ Retry logic

### Webhook Handling
- ✅ Signature verification
- ✅ Idempotent processing
- ✅ Error handling and retries
- ✅ Event logging
- ✅ Database sync on webhook events

---

## 🏗️ Architecture

### Data Flow

```
User clicks "Upgrade"
     ↓
Frontend calls /api/billing/checkout
     ↓
Backend creates Stripe Checkout Session
     ↓
User redirected to Stripe payment page
     ↓
User completes payment
     ↓
Stripe sends webhook to /api/billing/webhook
     ↓
Backend verifies signature
     ↓
Backend updates database (subscription status)
     ↓
User redirected back to app with success
```

### Database Schema

```typescript
// shared/schema.ts
export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id).unique(),
  tier: varchar("tier").notNull().default("free"), // free | pro | ultra
  status: varchar("status").notNull().default("active"), // active | canceled | past_due

  // Stripe fields
  stripeCustomerId: varchar("stripe_customer_id").unique(),
  stripeSubscriptionId: varchar("stripe_subscription_id").unique(),
  stripePriceId: varchar("stripe_price_id"),
  stripeCurrentPeriodEnd: timestamp("stripe_current_period_end"),

  // Scheduling
  scheduledTier: varchar("scheduled_tier"), // For scheduled changes
  scheduledDate: timestamp("scheduled_date"),

  // Metadata
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
```

### API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/billing/checkout` | POST | Create checkout session |
| `/api/billing/portal` | POST | Create customer portal session |
| `/api/billing/subscription` | GET | Get current subscription |
| `/api/billing/subscription` | PATCH | Update subscription |
| `/api/billing/webhook` | POST | Handle Stripe webhooks |

---

## 🧪 Testing

### Test Cards

Use these test cards in Stripe test mode:

| Card Number | Scenario |
|-------------|----------|
| `4242 4242 4242 4242` | Successful payment |
| `4000 0025 0000 3155` | Requires authentication (3D Secure) |
| `4000 0000 0000 9995` | Payment declined |
| `4000 0000 0000 0341` | Charge succeeds but capture fails |

**Any future date for expiry, any 3-digit CVC**

### Testing Webhooks

```bash
# Trigger specific webhook events
stripe trigger customer.subscription.created
stripe trigger customer.subscription.updated
stripe trigger invoice.payment_failed
```

### Testing Subscription Flows

See [Testing Checklist](STRIPE_TESTING_CHECKLIST.md) for complete test scenarios.

---

## 🔒 Security

### Best Practices
- ✅ Verify webhook signatures
- ✅ Never expose secret key on frontend
- ✅ Use environment variables
- ✅ Validate all inputs with Zod
- ✅ Rate limit API endpoints
- ✅ Use HTTPS in production

### Webhook Security

```typescript
// server/features/billing/billing.handlers.ts
const sig = req.headers['stripe-signature'];
const event = stripe.webhooks.constructEvent(
  req.body,
  sig,
  config.stripe.webhookSecret
);
// Event is verified ✅
```

---

## 🚀 Going to Production

### Checklist

- [ ] Switch to live API keys (starts with `sk_live_`)
- [ ] Create live products and prices
- [ ] Set up production webhook endpoint
- [ ] Update price IDs in production `.env`
- [ ] Enable live mode in Stripe Dashboard
- [ ] Test with real payment
- [ ] Set up billing alerts
- [ ] Configure tax settings (if needed)
- [ ] Review Stripe compliance requirements
- [ ] Set up customer support email

See [Production Setup](STRIPE_PRODUCTION_SETUP.md) for detailed guide.

---

## 📚 Additional Resources

**Stripe Documentation:**
- [Subscriptions Guide](https://stripe.com/docs/billing/subscriptions/overview)
- [Webhooks Guide](https://stripe.com/docs/webhooks)
- [Testing Guide](https://stripe.com/docs/testing)
- [CLI Reference](https://stripe.com/docs/stripe-cli)

**Boilerplate Docs:**
- [Architecture](../../architecture/ARCHITECTURE.md)
- [Contributing Guide](../../development/CONTRIBUTING.md)
- [Security Guidelines](../../security/SECURITY_GUIDELINES.md)

---

## 💬 Questions?

- 🐛 [Report Issue](https://github.com/yourusername/repo/issues)
- 💬 [Join Discussions](https://github.com/yourusername/repo/discussions)
- 📖 [Stripe Support](https://support.stripe.com)
