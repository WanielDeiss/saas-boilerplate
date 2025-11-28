# Stripe Webhook Testing Guide

This guide explains how to test Stripe webhooks locally using the Stripe CLI.

## Prerequisites

1. Stripe CLI installed
2. Stripe test account (see [STRIPE_SETUP.md](STRIPE_SETUP.md))
3. API keys configured (see [STRIPE_SETUP.md](STRIPE_SETUP.md))
4. Local development server running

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

**Note:** This webhook secret is **temporary** and only valid while `stripe listen` is running. Each time you restart `stripe listen`, a new webhook secret will be generated and you'll need to update `STRIPE_WEBHOOK_SECRET`. Production webhook secrets (created in the Stripe Dashboard) are permanent and do not change.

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

**Note:** The log messages shown in the examples below are representative samples. Actual log output may vary depending on your implementation and configuration.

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
