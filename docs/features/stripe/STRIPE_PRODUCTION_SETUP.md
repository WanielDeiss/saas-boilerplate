# Stripe Production Setup

## Webhook Configuration

### 1. Create Webhook Endpoint

Go to: https://dashboard.stripe.com/webhooks

Click "Add endpoint"

**Endpoint URL:** `https://yourdomain.com/api/billing/webhook`

**Events to listen to:**
- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.paid`
- `invoice.payment_failed`
- `customer.subscription.trial_will_end`

### 2. Get Signing Secret

After creating endpoint:

1. Click on the endpoint
2. Click "Reveal" under "Signing secret"
3. Copy the secret (starts with `whsec_`)

### 3. Update Production Environment Variables

Add to your production environment (Vercel/Railway/Heroku/etc):

```env
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx
```

⚠️ **Important:** Use the PRODUCTION signing secret, not the CLI secret!

### 4. Verify Webhook is Receiving Events

1. Complete a test checkout in production
2. Go to Stripe Dashboard → Webhooks → [Your Endpoint]
3. Check "Events" tab - should see events delivered
4. Check "Response" - should be `200 OK`

If webhook fails:
- Check server logs for errors
- Verify signing secret is correct
- Verify endpoint URL is accessible (not behind auth)

## Testing in Production

### Test Mode (Recommended First)

1. Use test API keys in production environment
2. Complete test checkout with `4242 4242 4242 4242`
3. Verify webhook receives events
4. Verify subscription syncs in UI

### Live Mode

1. Switch to live API keys
2. Complete real checkout
3. Verify webhook receives events
4. Verify subscription syncs in UI

## Monitoring

**Check webhook health:**
https://dashboard.stripe.com/webhooks/[endpoint_id]

**Key metrics:**
- Success rate (should be >99%)
- Average response time (should be <500ms)
- Failed events (should retry automatically)

**Set up alerts:**
1. Go to webhook settings
2. Enable "Email on failure"
3. Add your ops email

## Troubleshooting

### Webhook Timeout (>30s response)

If webhook handler takes >30 seconds, Stripe marks it as failed.

**Solution:** Move long-running tasks to background job queue.

### Webhook Signature Verification Failed

**Cause:** Wrong signing secret

**Solution:**
1. Verify secret in environment matches Stripe dashboard
2. Check for typos (trailing spaces, etc.)
3. Redeploy if environment variable was updated

### Duplicate Events

Stripe may send the same event multiple times.

**Solution:** Already handled in `billing.handlers.ts` - uses idempotent operations.

### Events Out of Order

Events may arrive out of order (e.g., `subscription.updated` before `subscription.created`).

**Solution:** Already handled - service syncs from Stripe as source of truth.
