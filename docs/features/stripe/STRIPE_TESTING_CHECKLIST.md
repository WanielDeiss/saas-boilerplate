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

**Note:** The connection test script was created as part of the Stripe setup (Task 3). If the script is not available, you can run it directly: `npx tsx scripts/test-stripe-connection.ts`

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

**Total Test Sections:** 10 (with 13 individual test procedures)
**Passed:** ___ / 13
**Failed:** ___ / 13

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
