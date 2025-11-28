# Stripe CLI Webhook Setup Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Enable local Stripe webhook testing by setting up Stripe CLI to forward webhook events to localhost.

**Architecture:** Stripe CLI acts as a proxy between Stripe's servers and localhost. When checkout/subscription events occur, Stripe sends webhooks to CLI, which forwards them to our local server at `localhost:5000/api/billing/webhook`. This allows us to test the complete subscription flow locally without deploying to production.

**Tech Stack:** Stripe CLI, Express.js webhook endpoint (already implemented), Windows environment

**Root Cause Identified:** Webhooks don't reach localhost because Stripe can't send requests to private networks. Without webhooks, `checkout.session.completed` and `customer.subscription.created` events never fire, so subscriptions stay at tier='free'.

---

## Prerequisites Verification

**Current State:**
- ✅ Webhook endpoint implemented at `/api/billing/webhook` (server/features/billing/billing.routes.ts:121-125)
- ✅ Webhook handler implemented (server/features/billing/billing.handlers.ts:231-466)
- ✅ Diagnostic logging added to track webhook events
- ✅ Subscription sync logic fixed to use metadata (billing.service.ts:309-320)
- ❌ Stripe CLI not installed
- ❌ Webhooks not reaching local server

---

## Task 1: Install Stripe CLI

**Files:**
- None (system installation)

**Platform:** Windows

**Step 1: Check if Scoop is installed**

Run:
```bash
scoop --version
```

Expected: Version number (e.g., `v0.3.1`) OR error `scoop: command not found`

**Step 2a: If Scoop installed → Install Stripe CLI**

Run:
```bash
scoop install stripe
```

Expected output:
```
Installing 'stripe' (1.x.x)
...
'stripe' (1.x.x) was installed successfully!
```

**Step 2b: If Scoop NOT installed → Download Stripe CLI manually**

1. Open browser: https://github.com/stripe/stripe-cli/releases/latest
2. Download: `stripe_X.X.X_windows_x86_64.zip`
3. Extract to: `C:\stripe\` (or preferred location)
4. Add to PATH:
   - Open System Properties → Environment Variables
   - Edit PATH → Add `C:\stripe`
   - Open NEW terminal window (PATH changes require restart)

**Step 3: Verify installation**

Run:
```bash
stripe --version
```

Expected output:
```
stripe version 1.x.x
```

**Step 4: Document installation method**

Create file: `docs/STRIPE_CLI_SETUP.md`

Content:
```markdown
# Stripe CLI Setup

## Installation

Installed via: [Scoop/Manual Download]
Version: [X.X.X]
Date: [YYYY-MM-DD]

## Verify

```bash
stripe --version
```

## Next Steps

See: docs/plans/2025-01-18-stripe-cli-webhook-setup.md (Task 2)
```

**Step 5: Commit**

```bash
git add docs/STRIPE_CLI_SETUP.md
git commit -m "docs: add Stripe CLI installation guide"
```

---

## Task 2: Authenticate Stripe CLI

**Files:**
- None (CLI authentication)

**Step 1: Login to Stripe**

Run:
```bash
stripe login
```

Expected output:
```
Your pairing code is: abc-def-ghi
Press Enter to open the browser (^C to quit)
```

**Step 2: Complete authentication in browser**

- Press Enter (browser opens automatically)
- Login to Stripe Dashboard with your account
- Click "Allow access"

Expected in terminal:
```
> Done! The Stripe CLI is configured for [Your Account Name] with account id acct_xxxxx
```

**Step 3: Verify authentication**

Run:
```bash
stripe config --list
```

Expected output (contains):
```
[default]
device_name = [your-computer-name]
account_id = acct_xxxxx
test_mode_api_key = sk_test_xxxxx (redacted)
```

**Step 4: Test API access**

Run:
```bash
stripe customers list --limit 3
```

Expected: JSON output with customer data OR empty list `{"data": []}`

**Step 5: Document authentication**

Update: `docs/STRIPE_CLI_SETUP.md`

Add section:
```markdown
## Authentication

Authenticated on: [Date]
Account: [Account Name]
Account ID: acct_xxxxx

Verify with:
```bash
stripe config --list
```
```

**Step 6: Commit**

```bash
git add docs/STRIPE_CLI_SETUP.md
git commit -m "docs: document Stripe CLI authentication"
```

---

## Task 3: Start Webhook Forwarding

**Files:**
- Modify: `.env`
- Create: `scripts/dev-with-webhooks.sh` (optional helper script)

**Background:** `stripe listen` creates a temporary webhook endpoint and forwards events to localhost. It provides a NEW webhook secret (whsec_xxx) that must be added to .env.

**Step 1: Start webhook listener (in NEW terminal window)**

Open second terminal, navigate to project root, run:
```bash
stripe listen --forward-to localhost:5000/api/billing/webhook
```

Expected output:
```
> Ready! You are using Stripe API Version [2024-xx-xx]. Your webhook signing secret is whsec_xxxxxxxxxxxxxxxxxxxxx (^C to quit)
```

**IMPORTANT:** Copy the webhook secret `whsec_xxxxxxxxxxxxxxxxxxxxx`

**Step 2: Update environment variables**

File: `.env`

Find line:
```env
STRIPE_WEBHOOK_SECRET=whsec_gR1QWsPub76PRCX4QyMpyCIkaWlCC5u8
```

Replace with NEW secret from Step 1:
```env
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxxxxxx
```

**Step 3: Restart dev server**

In original terminal (where `npm run dev` is running):
- Press Ctrl+C to stop
- Run: `npm run dev`

Expected in logs:
```
[Billing] ✅ Stripe configured in test mode
[Billing] ✅ All price IDs configured
...
Server listening on port 5000
```

**Step 4: Verify webhook endpoint is reachable**

In webhook forwarding terminal, you should see:
```
> Ready! You are using Stripe API Version [2024-xx-xx]. Your webhook signing secret is whsec_xxxxxxxxxxxxxxxxxxxxx (^C to quit)

[No events yet - waiting for Stripe events...]
```

**Step 5: Create helper script (optional but recommended)**

File: `scripts/dev-with-webhooks.sh`

```bash
#!/bin/bash

# Start Stripe webhook forwarding and dev server
# Usage: ./scripts/dev-with-webhooks.sh

echo "🚀 Starting Stripe webhook forwarding..."
echo "⚠️  Make sure to update STRIPE_WEBHOOK_SECRET in .env with the secret shown below!"
echo ""

# Start stripe listen in background
stripe listen --forward-to localhost:5000/api/billing/webhook &
STRIPE_PID=$!

# Wait for user to update .env
echo ""
read -p "Press Enter after updating .env with webhook secret..."

# Start dev server
echo ""
echo "🚀 Starting dev server..."
npm run dev

# Cleanup on exit
trap "kill $STRIPE_PID" EXIT
```

Make executable:
```bash
chmod +x scripts/dev-with-webhooks.sh
```

**Step 6: Update documentation**

File: `docs/STRIPE_CLI_SETUP.md`

Add section:
```markdown
## Webhook Forwarding

### Start Forwarding (Required for local testing)

Terminal 1 - Webhook Forwarding:
```bash
stripe listen --forward-to localhost:5000/api/billing/webhook
```

Copy the webhook secret (whsec_xxx) and update `.env`:
```env
STRIPE_WEBHOOK_SECRET=whsec_xxx
```

Terminal 2 - Dev Server:
```bash
npm run dev
```

### Helper Script (Alternative)

```bash
./scripts/dev-with-webhooks.sh
```

### Verify

After starting both:
1. Go to http://localhost:5000/billing
2. Start a checkout
3. Check Terminal 1 for webhook events
4. Check Terminal 2 for processing logs
```

**Step 7: Commit**

```bash
git add .env scripts/dev-with-webhooks.sh docs/STRIPE_CLI_SETUP.md
git commit -m "feat: add Stripe CLI webhook forwarding setup"
```

---

## Task 4: Test Webhook Flow - Trigger Event

**Files:**
- None (testing only)

**Prerequisites:**
- ✅ Terminal 1: `stripe listen` running
- ✅ Terminal 2: `npm run dev` running
- ✅ `.env` updated with new webhook secret
- ✅ Browser open to http://localhost:5000

**Step 1: Navigate to billing page**

Browser:
- Login to app (if not logged in)
- Navigate to: http://localhost:5000/billing

Expected: Billing page loads with current plan (should show "Free")

**Step 2: Start checkout for Pro Monthly**

Actions:
1. Find "Pro" plan card
2. Click "Monthly" toggle (if not already selected)
3. Click "Subscribe" or "Upgrade" button

Expected in Terminal 2 (dev server):
```
[Billing] ✅ Using customer: cus_xxxxx
[Billing] ✅ Created checkout session: cs_test_xxxxx
POST /api/billing/checkout 200 in XXXms
```

**Step 3: Complete checkout in Stripe**

Browser redirects to Stripe Checkout page.

Use test card:
- Card number: `4242 4242 4242 4242`
- Expiry: Any future date (e.g., 12/25)
- CVC: Any 3 digits (e.g., 123)
- ZIP: Any 5 digits (e.g., 12345)

Click "Subscribe"

**Step 4: Observe webhook forwarding**

Terminal 1 (stripe listen) should show:
```
2025-01-18 16:30:45   --> checkout.session.completed [evt_xxxxx]
2025-01-18 16:30:45  <--  [200] POST http://localhost:5000/api/billing/webhook [evt_xxxxx]
2025-01-18 16:30:46   --> customer.subscription.created [evt_xxxxx]
2025-01-18 16:30:46  <--  [200] POST http://localhost:5000/api/billing/webhook [evt_xxxxx]
```

**Step 5: Observe webhook processing**

Terminal 2 (dev server) should show:
```
[Billing] ✅ Verified webhook: checkout.session.completed
[Billing] 🔍 DIAGNOSTIC: checkout.session.completed webhook
[Billing] 🔍   - Session ID: cs_test_xxxxx
[Billing] 🔍   - User ID from metadata: [your-user-id]
[Billing] 🔍   - Customer ID: cus_xxxxx
[Billing] 🔍   - Tier from metadata: pro
[Billing] 🔍   - BillingInterval from metadata: monthly
[Billing] ✅ Checkout completed: cs_test_xxxxx for user: [user-id]
[Billing] 🎉 Upgrading user from free to pro
[Billing] ✅ Updated subscription with customer ID: cus_xxxxx

[Billing] ✅ Verified webhook: customer.subscription.created
[Billing] ✅ Syncing subscription: sub_xxxxx
[Billing]   - User ID: [user-id]
[Billing]   - Tier: pro (from metadata)
[Billing]   - Billing Interval: monthly (from metadata)
[Billing] ✅ Updated subscription for user: [user-id]
```

**Step 6: Verify in browser**

Browser should redirect back to billing page (http://localhost:5000/billing?success=true)

Expected:
- Toast notification: "Subscription activated"
- Current plan card shows: "Pro - Monthly"
- Status badge shows: "Active"

**Step 7: Verify in database (optional)**

Run query:
```bash
npx tsx -e "
import 'dotenv/config';
import { db } from './server/db';
import { subscriptions } from './shared/schema';
import { desc } from 'drizzle-orm';

const subs = await db.select().from(subscriptions).orderBy(desc(subscriptions.updatedAt)).limit(1);
console.log('Latest subscription:', subs[0]);
process.exit(0);
"
```

Expected output (contains):
```javascript
{
  tier: 'pro',
  status: 'active',
  billingInterval: 'monthly',
  stripeCustomerId: 'cus_xxxxx',
  stripeSubscriptionId: 'sub_xxxxx',
  // ...
}
```

**Step 8: Document test results**

Create file: `docs/STRIPE_WEBHOOK_TEST_RESULTS.md`

```markdown
# Stripe Webhook Test Results

## Test Date: [YYYY-MM-DD HH:MM]

### Test Case: Pro Monthly Subscription

**Status:** ✅ PASS

**Checkout Session:** cs_test_xxxxx
**Customer ID:** cus_xxxxx
**Subscription ID:** sub_xxxxx

**Webhooks Received:**
1. ✅ checkout.session.completed
2. ✅ customer.subscription.created

**Database State:**
- Tier: pro
- Status: active
- Billing Interval: monthly

**Frontend Display:**
- ✅ Plan shows "Pro - Monthly"
- ✅ Status badge shows "Active"
- ✅ Success toast displayed

**Notes:**
- Webhook forwarding working correctly
- Subscription sync using metadata (not price mapping)
- No errors in logs
```

**Step 9: Commit test documentation**

```bash
git add docs/STRIPE_WEBHOOK_TEST_RESULTS.md
git commit -m "docs: document successful webhook test"
```

---

## Task 5: Add Development Workflow Documentation

**Files:**
- Create: `docs/DEVELOPMENT.md` (or update if exists)
- Update: `README.md`

**Step 1: Create/Update development workflow docs**

File: `docs/DEVELOPMENT.md`

```markdown
# Development Workflow

## Local Development with Stripe Webhooks

### Prerequisites

1. Stripe CLI installed (see `docs/STRIPE_CLI_SETUP.md`)
2. Authenticated with Stripe account

### Daily Workflow

**Terminal 1 - Webhook Forwarding:**
```bash
stripe listen --forward-to localhost:5000/api/billing/webhook
```

**On first run or after webhook secret rotation:**
1. Copy the webhook secret (whsec_xxx) from Terminal 1
2. Update `.env`:
   ```env
   STRIPE_WEBHOOK_SECRET=whsec_xxx
   ```

**Terminal 2 - Dev Server:**
```bash
npm run dev
```

### Testing Subscription Flow

1. Navigate to http://localhost:5000/billing
2. Click "Subscribe" on any plan
3. Use test card: `4242 4242 4242 4242`
4. Complete checkout
5. Verify webhooks in Terminal 1
6. Verify logs in Terminal 2
7. Check frontend updates

### Troubleshooting

**Symptom:** Tier stays "free" after checkout

**Check:**
1. Is `stripe listen` running? (Terminal 1)
2. Is webhook secret in `.env` up to date?
3. Did dev server restart after updating `.env`?
4. Are webhooks reaching server? (Check Terminal 1 for [200] responses)
5. Are webhooks being processed? (Check Terminal 2 for [Billing] logs)

**Logs to expect:**
```
Terminal 1:
  --> checkout.session.completed [evt_xxx]
 <--  [200] POST http://localhost:5000/api/billing/webhook

Terminal 2:
[Billing] ✅ Verified webhook: checkout.session.completed
[Billing] 🔍 DIAGNOSTIC: checkout.session.completed webhook
[Billing] ✅ Syncing subscription: sub_xxx
[Billing]   - Tier: pro (from metadata)
```

### Without Stripe CLI (Alternative)

If you can't use Stripe CLI, you can manually sync subscriptions:

**Option 1:** Use Stripe Dashboard test mode + ngrok
**Option 2:** Add manual sync endpoint (see Task 6 - Optional)
```

**Step 2: Update main README**

File: `README.md`

Find the "Development" section and add:

```markdown
## Development

### Local Development with Stripe Webhooks

**Important:** Stripe webhooks don't reach localhost by default. You must use Stripe CLI:

**Terminal 1 - Start webhook forwarding:**
```bash
stripe listen --forward-to localhost:5000/api/billing/webhook
```

**Terminal 2 - Start dev server:**
```bash
npm run dev
```

For detailed setup: See `docs/STRIPE_CLI_SETUP.md`
For troubleshooting: See `docs/DEVELOPMENT.md`

### Testing Subscriptions

1. Navigate to `/billing`
2. Select a plan and click "Subscribe"
3. Use test card: `4242 4242 4242 4242`
4. Verify tier updates after checkout

**Troubleshooting:** If tier stays "free", check that Stripe CLI is forwarding webhooks (see Terminal 1 for webhook events).
```

**Step 3: Commit documentation**

```bash
git add docs/DEVELOPMENT.md README.md
git commit -m "docs: add Stripe webhook development workflow"
```

---

## Task 6 (Optional): Add Manual Sync Endpoint for Development

**Files:**
- Create: `server/features/billing/billing.sync-helper.ts`
- Modify: `server/features/billing/billing.routes.ts`
- Modify: `server/features/billing/billing.handlers.ts`

**Context:** For developers who can't use Stripe CLI, provide a manual sync endpoint that fetches subscription from Stripe and updates DB.

**Step 1: Write test for sync helper**

File: `server/features/billing/__tests__/billing.sync-helper.test.ts`

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { syncSubscriptionForUser } from '../billing.sync-helper';
import { storage } from '@server/shared/storage';
import Stripe from 'stripe';

vi.mock('@server/shared/storage');
vi.mock('stripe');

describe('syncSubscriptionForUser', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch subscription from Stripe and sync to DB', async () => {
    const userId = 'user-123';
    const mockSubscription = {
      id: 'sub_123',
      customer: 'cus_123',
      status: 'active',
      metadata: { userId, tier: 'pro', billingInterval: 'monthly' },
      items: { data: [{ price: { id: 'price_123' } }] },
      current_period_start: 1234567890,
      current_period_end: 1234567999,
      cancel_at_period_end: false,
    };

    // Mock storage to return user with subscription
    vi.mocked(storage.getSubscriptionByUserId).mockResolvedValue({
      id: 'sub-db-123',
      userId,
      stripeSubscriptionId: 'sub_123',
      tier: 'free',
      status: 'active',
    } as any);

    // Mock Stripe to return subscription
    const mockStripe = {
      subscriptions: {
        retrieve: vi.fn().mockResolvedValue(mockSubscription),
      },
    };

    const result = await syncSubscriptionForUser(userId, mockStripe as any);

    expect(result).toEqual({
      success: true,
      subscription: expect.objectContaining({
        tier: 'pro',
        status: 'active',
      }),
    });
    expect(storage.updateSubscription).toHaveBeenCalled();
  });

  it('should return error if no subscription found', async () => {
    const userId = 'user-no-sub';

    vi.mocked(storage.getSubscriptionByUserId).mockResolvedValue(null);

    const result = await syncSubscriptionForUser(userId, {} as any);

    expect(result).toEqual({
      success: false,
      error: 'No subscription found for user',
    });
  });
});
```

**Step 2: Run test to verify it fails**

```bash
npm test server/features/billing/__tests__/billing.sync-helper.test.ts
```

Expected: FAIL - `syncSubscriptionForUser` not defined

**Step 3: Implement sync helper**

File: `server/features/billing/billing.sync-helper.ts`

```typescript
/**
 * Manual subscription sync helper
 * Used for development when Stripe CLI is not available
 */

import type Stripe from 'stripe';
import { storage } from '@server/shared/storage';
import { billingService } from './billing.service';

export async function syncSubscriptionForUser(
  userId: string,
  stripe: Stripe
): Promise<{ success: boolean; subscription?: any; error?: string }> {
  try {
    // Get user's subscription from DB
    const dbSub = await storage.getSubscriptionByUserId(userId);

    if (!dbSub || !dbSub.stripeSubscriptionId) {
      return {
        success: false,
        error: 'No subscription found for user',
      };
    }

    // Fetch subscription from Stripe
    const stripeSubscription = await stripe.subscriptions.retrieve(
      dbSub.stripeSubscriptionId
    );

    // Sync using existing service method
    await billingService.syncSubscription(stripeSubscription);

    // Return updated subscription
    const updatedSub = await storage.getSubscriptionByUserId(userId);

    return {
      success: true,
      subscription: updatedSub,
    };
  } catch (error: any) {
    console.error('[Billing Sync Helper] Error:', error);
    return {
      success: false,
      error: error.message || 'Failed to sync subscription',
    };
  }
}
```

**Step 4: Run test to verify it passes**

```bash
npm test server/features/billing/__tests__/billing.sync-helper.test.ts
```

Expected: PASS

**Step 5: Add handler for manual sync endpoint**

File: `server/features/billing/billing.handlers.ts`

Add after the `handleWebhook` function:

```typescript
/**
 * Manual subscription sync (development only)
 * POST /api/billing/sync
 *
 * Fetches subscription from Stripe and syncs to database
 * Use this when Stripe CLI is not available for local testing
 */
export async function manualSyncSubscription(req: AuthRequest, res: Response) {
  if (!req.userId) {
    throw new UnauthorizedError();
  }

  // Only allow in development mode
  if (config.nodeEnv === 'production') {
    throw new ValidationError('Manual sync not available in production');
  }

  try {
    const stripe = require('stripe')(config.stripe?.secretKey);
    const { syncSubscriptionForUser } = await import('./billing.sync-helper');

    const result = await syncSubscriptionForUser(req.userId, stripe);

    if (!result.success) {
      return res.status(400).json({
        message: result.error || 'Sync failed',
      });
    }

    res.json({
      message: 'Subscription synced successfully',
      data: result.subscription,
    });
  } catch (error: any) {
    console.error('[Billing] Manual sync error:', error);
    throw new InternalServerError('Failed to sync subscription');
  }
}
```

**Step 6: Add route**

File: `server/features/billing/billing.routes.ts`

Add before the webhook route:

```typescript
/**
 * Manual subscription sync (development only)
 * POST /api/billing/sync
 */
billingRouter.post(
  '/sync',
  authenticate,
  asyncHandler(handlers.manualSyncSubscription)
);
```

**Step 7: Test manual sync endpoint**

Start server and test:

```bash
# In Terminal 1: Dev server running
npm run dev

# In Terminal 2: Test endpoint
curl -X POST http://localhost:5000/api/billing/sync \
  -H "Content-Type: application/json" \
  -H "Cookie: sessionId=YOUR_SESSION_COOKIE"
```

Expected:
```json
{
  "message": "Subscription synced successfully",
  "data": {
    "tier": "pro",
    "status": "active",
    ...
  }
}
```

**Step 8: Add frontend button (optional)**

File: `client/src/app/features/billing/components/CurrentPlan.tsx`

Add sync button in development mode:

```typescript
{import.meta.env.DEV && (
  <Button
    variant="outline"
    size="sm"
    onClick={async () => {
      try {
        const res = await fetch('/api/billing/sync', { method: 'POST' });
        const data = await res.json();
        if (res.ok) {
          toast({ title: 'Subscription synced', description: `Tier: ${data.data.tier}` });
          queryClient.invalidateQueries({ queryKey: ['subscription'] });
        } else {
          toast({ title: 'Sync failed', description: data.message, variant: 'destructive' });
        }
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to sync', variant: 'destructive' });
      }
    }}
  >
    🔄 Manual Sync (Dev)
  </Button>
)}
```

**Step 9: Document manual sync**

File: `docs/DEVELOPMENT.md`

Add section:

```markdown
### Manual Sync (Without Stripe CLI)

If you can't use Stripe CLI, use the manual sync endpoint:

**After completing checkout in Stripe:**

```bash
curl -X POST http://localhost:5000/api/billing/sync \
  -H "Cookie: sessionId=YOUR_SESSION" \
  --cookie-jar cookies.txt
```

Or click the "🔄 Manual Sync (Dev)" button in the billing page (development mode only).

**Note:** This only works if a subscription already exists in Stripe. You still need to complete checkout first.
```

**Step 10: Commit**

```bash
git add server/features/billing/billing.sync-helper.ts \
         server/features/billing/__tests__/billing.sync-helper.test.ts \
         server/features/billing/billing.handlers.ts \
         server/features/billing/billing.routes.ts \
         client/src/app/features/billing/components/CurrentPlan.tsx \
         docs/DEVELOPMENT.md

git commit -m "feat: add manual subscription sync for development"
```

---

## Verification Checklist

After completing all tasks, verify:

- [ ] Stripe CLI installed and authenticated
- [ ] `stripe listen` forwards webhooks to localhost:5000
- [ ] Webhook secret updated in `.env`
- [ ] Dev server shows webhook processing logs
- [ ] Test checkout updates tier from "free" to "pro"
- [ ] Frontend displays correct plan after checkout
- [ ] Documentation complete in docs/STRIPE_CLI_SETUP.md
- [ ] Development workflow documented in docs/DEVELOPMENT.md
- [ ] README.md updated with webhook setup instructions
- [ ] (Optional) Manual sync endpoint working for developers without CLI

---

## Rollback Plan

If issues occur:

1. **Revert webhook secret:**
   ```bash
   # In .env, restore original value
   STRIPE_WEBHOOK_SECRET=whsec_gR1QWsPub76PRCX4QyMpyCIkaWlCC5u8
   ```

2. **Stop webhook forwarding:**
   ```bash
   # In Terminal 1 (stripe listen)
   Press Ctrl+C
   ```

3. **Revert code changes:**
   ```bash
   git log --oneline  # Find commits from this plan
   git revert <commit-hash>
   ```

4. **Original state:** App will work without webhooks, but subscriptions won't sync locally (tier stays "free" until webhooks are re-enabled).

---

## Success Criteria

**Definition of Done:**

1. ✅ Developer can run `stripe listen` to forward webhooks
2. ✅ Checkout flow updates subscription tier locally
3. ✅ Logs show diagnostic information for debugging
4. ✅ Documentation explains setup for new developers
5. ✅ Tests pass (if optional Task 6 completed)
6. ✅ No breaking changes to production deployment

**Evidence:**

- Terminal 1 shows: `<-- [200] POST http://localhost:5000/api/billing/webhook`
- Terminal 2 shows: `[Billing] ✅ Syncing subscription: sub_xxx`
- Browser shows: Plan updated to "Pro - Monthly"
- Database query shows: `tier: 'pro'`
