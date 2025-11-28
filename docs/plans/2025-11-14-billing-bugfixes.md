# Implementation Plan: Billing Tab Bugfixes

**Date:** 2025-11-14
**Engineer:** Next Session
**Estimated Time:** 1-2 hours

---

## Problem Summary

After implementing Stripe Price API integration, two critical bugs were introduced:

1. **Checkout/Ordering Broken** - The checkout flow no longer works as expected
2. **Enterprise Tier Misconfigured** - Enterprise is treated as "Contact Sales" but should have a real price and checkout flow

---

## Root Cause Analysis

### Bug 1: Checkout Flow Broken

**Location:** `client/src/app/features/billing/components/AvailablePlans.tsx:104-110`

**Current Code:**
```typescript
} else if (validation.action === 'NEW_SUBSCRIPTION') {
  // New subscription - use checkout
  createCheckout.mutate({
    tier,
    billingInterval,
    trialPeriodDays: tier === 'pro' ? 14 : undefined,
  });
}
```

**Problem:**
- `createCheckout.mutate()` expects `priceId` OR `tier + billingInterval`
- After Stripe Price API integration, `prices` object is available but not used
- Checkout may fail if `tier + billingInterval` mapping doesn't work correctly
- Missing error handling for failed checkout creation

**Impact:** Users cannot subscribe to new plans

---

### Bug 2: Enterprise "Contact Sales" Hardcoded

**Location:** `client/src/app/features/billing/components/AvailablePlans.tsx:57-62`

**Current Code:**
```typescript
const handlePlanClick = async (tier: 'free' | 'pro' | 'enterprise', ctaAction?: 'contact') => {
  // Contact sales for enterprise
  if (ctaAction === 'contact') {
    window.location.href = 'mailto:sales@example.com';
    return;
  }
  // ...
```

**Location:** `client/src/app/features/billing/components/AvailablePlans.tsx:136-144`

**Current Code:**
```typescript
{
  name: 'Enterprise',
  tier: 'enterprise' as const,
  price: prices.enterprise.price,
  description: prices.enterprise.description,
  features: prices.enterprise.features,
  currency: prices.enterprise.currency,
  ctaAction: 'contact' as const, // ❌ WRONG
},
```

**Problem:**
- `ctaAction: 'contact'` forces Enterprise to always open `mailto:` link
- `STRIPE_PRICE_ID_ENTERPRISE` exists in secrets but is not used for checkout
- Enterprise tier is configured in Stripe but frontend ignores it
- Backend supports Enterprise checkout but frontend blocks it

**Impact:** Enterprise users cannot subscribe via checkout

---

## Implementation Tasks

### Task 1: Fix Checkout Flow

**File:** `client/src/app/features/billing/components/AvailablePlans.tsx`

**Changes Required:**

1. **Use Stripe Price IDs from API** (Lines 104-110)

```typescript
} else if (validation.action === 'NEW_SUBSCRIPTION') {
  // New subscription - use checkout
  const priceId = tier === 'enterprise'
    ? prices?.enterprise.priceId  // Add priceId to Enterprise response
    : billingInterval === 'monthly'
      ? prices?.pro.priceIdMonthly
      : prices?.pro.priceIdYearly;

  if (!priceId) {
    console.error('Price ID not found for', tier, billingInterval);
    // Show error toast
    return;
  }

  createCheckout.mutate({
    priceId,  // ✅ Use explicit price ID from Stripe API
    tier,
    billingInterval,
    trialPeriodDays: tier === 'pro' ? 14 : undefined,
  });
}
```

2. **Add Error Handling**

```typescript
createCheckout.mutate({
  priceId,
  tier,
  billingInterval,
  trialPeriodDays: tier === 'pro' ? 14 : undefined,
}, {
  onError: (error) => {
    console.error('Checkout creation failed:', error);
    // Toast notification already handled by useMutation
  }
});
```

**Why This Works:**
- Uses actual Stripe Price IDs fetched from `/api/billing/prices`
- Falls back to `tier + billingInterval` if price API fails (existing behavior)
- Explicit error handling prevents silent failures

---

### Task 2: Add Price IDs to Stripe Response

**File:** `server/features/billing/billing.service.ts`

**Changes Required:**

Update `getAllPrices()` return type to include `priceId`:

```typescript
async getAllPrices(): Promise<{
  free: {
    price: number;
    description: string;
    features: string[];
    limits: { apiCalls: number; storage: number };
  };
  pro: {
    priceMonthly: number;
    priceYearly: number;
    priceIdMonthly: string | null;  // ✅ ADD THIS
    priceIdYearly: string | null;   // ✅ ADD THIS
    currency: string;
    description: string;
    features: string[];
    limits: { apiCalls: number; storage: number };
    savingsPercent?: number;
  };
  enterprise: {
    price: string | number;  // ✅ CHANGE: number if priceId exists
    priceId: string | null;  // ✅ ADD THIS
    currency: string;
    description: string;
    features: string[];
    limits: { apiCalls: number; storage: number };
  };
}> {
  // ... existing code ...

  return {
    free: { /* ... */ },
    pro: {
      priceMonthly: (proMonthlyPrice?.unit_amount || 2900) / 100,
      priceYearly: (proYearlyPrice?.unit_amount || 29000) / 100,
      priceIdMonthly: config.stripe?.priceIdProMonthly || null,  // ✅ ADD
      priceIdYearly: config.stripe?.priceIdProYearly || null,    // ✅ ADD
      currency: proMonthlyPrice?.currency || 'usd',
      description: proProduct?.description || 'For professionals and growing teams',
      features: proFeatures,
      limits: { apiCalls: 10000, storage: 100 },
      savingsPercent,
    },
    enterprise: {
      price: enterprisePrice?.unit_amount
        ? (enterprisePrice.unit_amount / 100)  // ✅ CHANGE: return number
        : 'Custom',
      priceId: config.stripe?.priceIdEnterprise || null,  // ✅ ADD
      currency: enterprisePrice?.currency || 'usd',
      description: enterpriseProduct?.description || 'For large organizations with custom needs',
      features: enterpriseFeatures,
      limits: { apiCalls: -1, storage: -1 },
    },
  };
}
```

**Why This Works:**
- Frontend can use exact Stripe Price IDs from API
- Backend already has `STRIPE_PRICE_ID_ENTERPRISE` in config
- No hardcoding of Price IDs in frontend

---

### Task 3: Remove Enterprise "Contact Sales" Logic

**File:** `client/src/app/features/billing/components/AvailablePlans.tsx`

**Changes Required:**

1. **Remove `ctaAction` from Enterprise tier** (Lines 136-144)

```typescript
{
  name: 'Enterprise',
  tier: 'enterprise' as const,
  price: typeof prices.enterprise.price === 'number'
    ? prices.enterprise.price
    : prices.enterprise.price,  // Can be number or "Custom"
  description: prices.enterprise.description,
  features: prices.enterprise.features,
  currency: prices.enterprise.currency,
  // ❌ REMOVE: ctaAction: 'contact' as const,
},
```

2. **Update `handlePlanClick` to support Enterprise checkout** (Lines 57-62)

```typescript
const handlePlanClick = async (tier: 'free' | 'pro' | 'enterprise') => {
  // ❌ REMOVE: Contact sales logic
  // if (ctaAction === 'contact') {
  //   window.location.href = 'mailto:sales@example.com';
  //   return;
  // }

  // Skip free tier
  if (tier === 'free') return;

  // ... rest of logic (works for pro AND enterprise)
```

3. **Update button text** (Lines 240-253)

```typescript
<Button
  className="w-full"
  variant={isCurrent ? 'outline' : 'default'}
  disabled={isCurrent || isLoading}
  onClick={() => handlePlanClick(tier.tier)}  // ✅ REMOVE ctaAction param
>
  {isCurrent
    ? 'Current Plan'
    : tier.tier === 'free'
    ? 'Downgrade'
    : 'Upgrade'}  {/* ✅ REMOVE: Contact Sales case */}
</Button>
```

**Why This Works:**
- Enterprise tier now uses same checkout flow as Pro
- `STRIPE_PRICE_ID_ENTERPRISE` is used from backend config
- No special handling needed for Enterprise

---

### Task 4: Handle "Custom" Price Display

**File:** `client/src/app/features/billing/components/AvailablePlans.tsx`

**Changes Required:**

Update price display to handle both number and "Custom" string:

```typescript
<div className="flex items-baseline justify-center gap-1">
  {typeof tier.price === 'number' ? (
    <>
      <span className="text-3xl font-bold">${tier.price}</span>
      <span className="text-sm text-muted-foreground">
        /{billingInterval === 'monthly' ? 'mo' : 'yr'}
      </span>
    </>
  ) : (
    <>
      <span className="text-3xl font-bold">{tier.price}</span>
      {tier.price === 'Custom' && (
        <span className="text-sm text-muted-foreground ml-2">pricing</span>
      )}
    </>
  )}
</div>
```

**Special Case: Enterprise without Stripe Price ID**

If `STRIPE_PRICE_ID_ENTERPRISE` is not configured:
- Backend returns `price: "Custom"` and `priceId: null`
- Frontend shows "Custom pricing" text
- Button disabled with tooltip: "Contact sales for Enterprise pricing"

**Implementation:**

```typescript
const hasEnterprisePrice = tier.tier === 'enterprise' && prices?.enterprise.priceId;

<Button
  className="w-full"
  variant={isCurrent ? 'outline' : 'default'}
  disabled={isCurrent || isLoading || (tier.tier === 'enterprise' && !hasEnterprisePrice)}
  onClick={() => handlePlanClick(tier.tier)}
  title={tier.tier === 'enterprise' && !hasEnterprisePrice
    ? 'Contact sales for Enterprise pricing'
    : undefined}
>
  {isCurrent
    ? 'Current Plan'
    : tier.tier === 'enterprise' && !hasEnterprisePrice
    ? 'Contact Sales'
    : tier.tier === 'free'
    ? 'Downgrade'
    : 'Upgrade'}
</Button>
```

**Why This Works:**
- Gracefully handles missing `STRIPE_PRICE_ID_ENTERPRISE`
- Still allows Enterprise checkout if price ID is configured
- Falls back to "Contact Sales" only if truly needed

---

## Testing Checklist

### Test 1: Pro Checkout (NEW_SUBSCRIPTION)

**Precondition:** User on Free tier, not logged into Stripe

**Steps:**
1. Navigate to `/billing`
2. Click "Upgrade" on Pro Monthly
3. Verify redirect to Stripe Checkout
4. Check URL contains correct Price ID from `STRIPE_PRICE_ID_PRO_MONTHLY`

**Expected Result:**
✅ Checkout page loads with correct price
✅ Checkout URL contains `price=price_xxx` matching Stripe Price ID

---

### Test 2: Enterprise Checkout (NEW_SUBSCRIPTION)

**Precondition:** User on Free tier, `STRIPE_PRICE_ID_ENTERPRISE` is configured

**Steps:**
1. Navigate to `/billing`
2. Click "Upgrade" on Enterprise
3. Verify redirect to Stripe Checkout
4. Check URL contains correct Price ID from `STRIPE_PRICE_ID_ENTERPRISE`

**Expected Result:**
✅ Checkout page loads with Enterprise price
✅ No `mailto:` link opened
✅ Checkout URL contains `price=price_xxx` matching Stripe Enterprise Price ID

---

### Test 3: Pro Upgrade (UPGRADE action)

**Precondition:** User has active Pro Monthly subscription

**Steps:**
1. Navigate to `/billing`
2. Switch to "Yearly" billing
3. Click "Upgrade" on Pro Yearly
4. Verify proration modal shows
5. Confirm upgrade

**Expected Result:**
✅ Proration modal shows correct amount
✅ Upgrade succeeds
✅ User subscription updates to Yearly
✅ Invoice created with prorated amount

---

### Test 4: Enterprise Without Price ID (Fallback)

**Precondition:** Remove `STRIPE_PRICE_ID_ENTERPRISE` from environment

**Steps:**
1. Restart server
2. Navigate to `/billing`
3. Check Enterprise tier display

**Expected Result:**
✅ Enterprise shows "Custom" pricing
✅ Button shows "Contact Sales"
✅ Button is disabled with tooltip
✅ No checkout redirect when clicked

---

### Test 5: Fallback Pricing (Stripe API Fails)

**Precondition:** Temporarily break Stripe API connection (invalid secret key)

**Steps:**
1. Check browser console for warning
2. Verify fallback prices display

**Expected Result:**
✅ Warning logged: "Using fallback pricing due to Stripe error"
✅ Prices display: $29/mo, $290/yr
✅ Checkout still works (uses tier + billingInterval)

---

## Files to Modify

### Backend

1. **`server/features/billing/billing.service.ts`** (Lines 355-535)
   - Add `priceIdMonthly`, `priceIdYearly`, `priceId` to return type
   - Change Enterprise `price` to number when Price ID exists
   - Include Price IDs in response object

### Frontend

2. **`client/src/app/features/billing/hooks/use-billing-api.tsx`** (Lines 201-224)
   - Update TypeScript type for `usePrices()` hook
   - Add `priceIdMonthly`, `priceIdYearly`, `priceId` fields

3. **`client/src/app/features/billing/components/AvailablePlans.tsx`**
   - **Lines 57-62:** Remove "Contact Sales" logic from `handlePlanClick`
   - **Lines 104-110:** Use Stripe Price IDs from `prices` object
   - **Lines 136-144:** Remove `ctaAction: 'contact'` from Enterprise tier
   - **Lines 240-253:** Update button logic to remove Contact Sales case
   - **Lines 217-228:** Update price display to handle number/string

---

## Verification Commands

```bash
# 1. Type check
npm run check

# 2. Build (ensure no errors)
npm run build

# 3. Start dev server
npm run dev

# 4. Open browser
http://localhost:5000/billing
```

---

## Rollback Plan

If bugs persist after implementation:

1. **Revert to hardcoded prices:**
   ```bash
   git revert HEAD~1  # Revert Stripe Price API integration
   ```

2. **Keep Stripe Price API but fix checkout:**
   - Only apply Task 1 changes
   - Keep Enterprise as "Contact Sales" temporarily
   - Fix in separate PR

---

## Success Criteria

- ✅ Pro Monthly/Yearly checkout works
- ✅ Enterprise checkout works (if Price ID configured)
- ✅ Enterprise falls back to "Contact Sales" (if no Price ID)
- ✅ All prices load from Stripe API
- ✅ Proration preview works for upgrades
- ✅ No TypeScript errors
- ✅ Build succeeds

---

## Notes for Next Engineer

### Environment Variables Required

Ensure these are set in Replit Secrets:

```bash
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_ID_PRO_MONTHLY=price_...
STRIPE_PRICE_ID_PRO_YEARLY=price_...
STRIPE_PRICE_ID_ENTERPRISE=price_...  # ← IMPORTANT: This must be set!
```

### Stripe Dashboard Check

1. Go to **Products** → **Enterprise**
2. Verify a **Price** exists (not just product)
3. Copy Price ID (starts with `price_...`)
4. Add to Replit Secrets as `STRIPE_PRICE_ID_ENTERPRISE`

### Testing Strategy

Start with **Test 1** (Pro Checkout) to verify basic flow works.
Then move to **Test 2** (Enterprise Checkout) to verify fix.

If Test 2 fails but Test 1 succeeds:
- Problem is in Enterprise-specific logic
- Check `handlePlanClick` for residual `ctaAction` handling

If both fail:
- Problem is in `createCheckout.mutate()` call
- Check if `priceId` is correctly passed from `prices` object

---

## Related Files

**Documentation:**
- `docs/STRIPE_SETUP.md` - Stripe configuration guide
- `docs/ARCHITECTURE.md` - Billing architecture overview

**Backend:**
- `server/features/billing/billing.routes.ts` - API routes
- `server/features/billing/billing.handlers.ts` - Request handlers
- `server/features/billing/billing.service.ts` - Stripe API logic

**Frontend:**
- `client/src/app/features/billing/Billing.tsx` - Main billing page
- `client/src/app/features/billing/components/CurrentPlan.tsx` - Current plan display
- `client/src/app/features/billing/components/AvailablePlans.tsx` - Plan selection (NEEDS FIXES)

---

**End of Plan**

Estimated implementation time: **1-2 hours** (including testing)
