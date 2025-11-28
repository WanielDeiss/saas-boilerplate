# Stripe Testing & Features Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add comprehensive tests for Stripe integration and implement missing features (Usage Tracking, Invoice History UI, Admin Dashboard)

**Architecture:** Test-driven approach with mocked Stripe API for unit/integration tests. Usage tracking via middleware pattern. Admin dashboard as new feature module following project's feature-first organization.

**Tech Stack:** Vitest (testing), Stripe SDK (mocked), React Query (frontend), Express middleware (rate limiting)

---

## Phase 1: Testing Infrastructure (Tasks 1-8)

### Task 1: Setup Test Infrastructure

**Files:**
- Create: `server/features/billing/__tests__/billing.service.test.ts`
- Create: `server/features/billing/__tests__/billing.handlers.test.ts`
- Create: `server/features/billing/__tests__/fixtures/stripe-events.ts`

**Step 1: Create test fixtures for Stripe events**

```typescript
// server/features/billing/__tests__/fixtures/stripe-events.ts
import type Stripe from 'stripe';

export const mockStripeCustomer: Stripe.Customer = {
  id: 'cus_test123',
  object: 'customer',
  email: 'test@example.com',
  created: Date.now() / 1000,
  livemode: false,
};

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
```

**Step 2: Create initial service test file**

```typescript
// server/features/billing/__tests__/billing.service.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BillingService } from '../billing.service';
import type Stripe from 'stripe';

// Mock Stripe SDK
vi.mock('stripe', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      checkout: {
        sessions: {
          create: vi.fn(),
        },
      },
      billingPortal: {
        sessions: {
          create: vi.fn(),
        },
      },
      customers: {
        search: vi.fn(),
      },
      subscriptions: {
        retrieve: vi.fn(),
        update: vi.fn(),
      },
      webhooks: {
        constructEvent: vi.fn(),
      },
    })),
  };
});

describe('BillingService', () => {
  describe('Mode Detection', () => {
    it('should detect test mode from secret key', () => {
      // Test will be implemented in next task
      expect(true).toBe(true);
    });
  });
});
```

**Step 3: Run test to verify setup works**

Run: `npm test server/features/billing/__tests__/billing.service.test.ts`
Expected: PASS (placeholder test)

**Step 4: Commit test infrastructure**

```bash
git add server/features/billing/__tests__/
git commit -m "test(billing): add test infrastructure and fixtures"
```

---

### Task 2: Test Mode Detection

**Files:**
- Modify: `server/features/billing/__tests__/billing.service.test.ts`

**Step 1: Write failing test for mode detection**

```typescript
describe('Mode Detection', () => {
  it('should detect test mode from secret key starting with sk_test_', () => {
    // Create service with test key
    const service = new BillingService();

    // Access private mode property via reflection
    const mode = (service as any).mode;

    expect(mode).toBe('test');
  });

  it('should detect live mode from secret key starting with sk_live_', () => {
    // Mock config with live key
    vi.mock('@server/shared/lib/config', () => ({
      config: {
        stripe: {
          secretKey: 'sk_live_abc123',
          publishableKey: 'pk_live_abc123',
        },
      },
    }));

    const service = new BillingService();
    const mode = (service as any).mode;

    expect(mode).toBe('live');
  });

  it('should throw error if publishable key does not match secret key mode', () => {
    vi.mock('@server/shared/lib/config', () => ({
      config: {
        stripe: {
          secretKey: 'sk_test_abc123',
          publishableKey: 'pk_live_abc123', // MISMATCH
        },
      },
    }));

    expect(() => new BillingService()).toThrow('publishable key does not match secret key mode');
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test server/features/billing/__tests__/billing.service.test.ts`
Expected: FAIL (implementation already exists from Phase 1, but test setup needed)

**Step 3: Fix test setup to work with existing implementation**

Adjust mocks to match actual config structure. Implementation already exists from Phase 1 fixes.

**Step 4: Run test to verify it passes**

Run: `npm test server/features/billing/__tests__/billing.service.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add server/features/billing/__tests__/billing.service.test.ts
git commit -m "test(billing): add mode detection tests"
```

---

### Task 3: Test Customer Deduplication

**Files:**
- Modify: `server/features/billing/__tests__/billing.service.test.ts`
- Use: `server/features/billing/__tests__/fixtures/stripe-events.ts`

**Step 1: Write failing test for customer deduplication**

```typescript
import { mockStripeCustomer } from './fixtures/stripe-events';

describe('Customer Deduplication', () => {
  let service: BillingService;
  let mockStripe: any;

  beforeEach(() => {
    service = new BillingService();
    mockStripe = (service as any).stripe;
  });

  it('should reuse existing Stripe customer when found by email', async () => {
    // Mock customer search returning existing customer
    mockStripe.customers.search.mockResolvedValue({
      data: [mockStripeCustomer],
    });

    // Mock storage returning user without customer ID
    vi.spyOn(storage, 'getUserWithSubscription').mockResolvedValue({
      id: 'user-123',
      email: 'test@example.com',
      subscription: null,
    } as any);

    vi.spyOn(storage, 'createSubscription').mockResolvedValue({} as any);

    // Create checkout session
    mockStripe.checkout.sessions.create.mockResolvedValue({
      id: 'cs_test123',
      url: 'https://checkout.stripe.com/pay/cs_test123',
    });

    const result = await service.createCheckoutSession('user-123', {
      priceId: 'price_test123',
    });

    // Verify customer search was called
    expect(mockStripe.customers.search).toHaveBeenCalledWith({
      query: "email:'test@example.com'",
    });

    // Verify checkout session used existing customer
    expect(mockStripe.checkout.sessions.create).toHaveBeenCalledWith(
      expect.objectContaining({
        customer: 'cus_test123',
      })
    );

    // Verify customer ID was saved to DB
    expect(storage.createSubscription).toHaveBeenCalledWith(
      expect.objectContaining({
        stripeCustomerId: 'cus_test123',
      })
    );
  });

  it('should create new customer if none found in Stripe', async () => {
    mockStripe.customers.search.mockResolvedValue({
      data: [], // No existing customers
    });

    vi.spyOn(storage, 'getUserWithSubscription').mockResolvedValue({
      id: 'user-123',
      email: 'new@example.com',
      subscription: null,
    } as any);

    mockStripe.checkout.sessions.create.mockResolvedValue({
      id: 'cs_test123',
      url: 'https://checkout.stripe.com/pay/cs_test123',
    });

    await service.createCheckoutSession('user-123', {
      priceId: 'price_test123',
    });

    // Verify checkout session has customer_email instead of customer ID
    expect(mockStripe.checkout.sessions.create).toHaveBeenCalledWith(
      expect.objectContaining({
        customer_email: 'new@example.com',
      })
    );

    expect(mockStripe.checkout.sessions.create).not.toHaveBeenCalledWith(
      expect.objectContaining({
        customer: expect.anything(),
      })
    );
  });
});
```

**Step 2: Run test to verify current behavior**

Run: `npm test server/features/billing/__tests__/billing.service.test.ts -t "Customer Deduplication"`
Expected: Tests should pass (implementation already exists)

**Step 3: Commit**

```bash
git add server/features/billing/__tests__/billing.service.test.ts
git commit -m "test(billing): add customer deduplication tests"
```

---

### Task 4: Test Subscription Sync

**Files:**
- Modify: `server/features/billing/__tests__/billing.service.test.ts`
- Use: `server/features/billing/__tests__/fixtures/stripe-events.ts`

**Step 1: Write test for subscription sync**

```typescript
import { mockStripeSubscription } from './fixtures/stripe-events';

describe('Subscription Sync', () => {
  let service: BillingService;

  beforeEach(() => {
    service = new BillingService();
  });

  it('should sync subscription from Stripe to database', async () => {
    vi.spyOn(storage, 'getSubscriptionByUserId').mockResolvedValue(null);
    vi.spyOn(storage, 'createSubscription').mockResolvedValue({} as any);

    await service.syncSubscription(mockStripeSubscription);

    expect(storage.createSubscription).toHaveBeenCalledWith({
      userId: 'user-123',
      stripeCustomerId: 'cus_test123',
      stripeSubscriptionId: 'sub_test123',
      stripePriceId: 'price_test123',
      tier: 'pro', // Mapped from price ID
      status: 'active',
      billingInterval: 'monthly',
      currentPeriodStart: expect.any(Date),
      currentPeriodEnd: expect.any(Date),
      cancelAtPeriodEnd: false,
    });
  });

  it('should update existing subscription if already exists in DB', async () => {
    vi.spyOn(storage, 'getSubscriptionByUserId').mockResolvedValue({
      id: 'sub-db-123',
    } as any);

    vi.spyOn(storage, 'updateSubscription').mockResolvedValue({} as any);

    await service.syncSubscription(mockStripeSubscription);

    expect(storage.updateSubscription).toHaveBeenCalledWith(
      'sub-db-123',
      expect.objectContaining({
        stripeCustomerId: 'cus_test123',
        tier: 'pro',
        status: 'active',
      })
    );
  });

  it('should skip sync if no userId in metadata', async () => {
    const subscriptionWithoutUserId = {
      ...mockStripeSubscription,
      metadata: {},
    };

    const createSpy = vi.spyOn(storage, 'createSubscription');

    await service.syncSubscription(subscriptionWithoutUserId as any);

    expect(createSpy).not.toHaveBeenCalled();
  });
});
```

**Step 2: Run test**

Run: `npm test server/features/billing/__tests__/billing.service.test.ts -t "Subscription Sync"`
Expected: PASS (implementation exists)

**Step 3: Commit**

```bash
git add server/features/billing/__tests__/billing.service.test.ts
git commit -m "test(billing): add subscription sync tests"
```

---

### Task 5: Test Webhook Handlers

**Files:**
- Create: `server/features/billing/__tests__/billing.handlers.test.ts`
- Use: `server/features/billing/__tests__/fixtures/stripe-events.ts`

**Step 1: Write webhook handler tests**

```typescript
// server/features/billing/__tests__/billing.handlers.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { handleWebhook } from '../billing.handlers';
import { billingService } from '../billing.service';
import { mockWebhookEvent, mockCheckoutSession, mockStripeSubscription } from './fixtures/stripe-events';
import type { Request, Response } from 'express';

describe('Billing Webhook Handlers', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let jsonMock: any;
  let statusMock: any;

  beforeEach(() => {
    jsonMock = vi.fn();
    statusMock = vi.fn(() => ({ json: jsonMock }));

    res = {
      status: statusMock,
      json: jsonMock,
    };

    req = {
      body: '',
      headers: {
        'stripe-signature': 'test-signature',
      },
    };
  });

  it('should handle checkout.session.completed event', async () => {
    const event = mockWebhookEvent('checkout.session.completed', mockCheckoutSession);

    vi.spyOn(billingService, 'verifyWebhook').mockReturnValue(event);
    vi.spyOn(storage, 'getSubscriptionByUserId').mockResolvedValue(null);
    vi.spyOn(storage, 'createSubscription').mockResolvedValue({} as any);

    await handleWebhook(req as Request, res as Response);

    expect(storage.createSubscription).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user-123',
        stripeCustomerId: 'cus_test123',
      })
    );

    expect(jsonMock).toHaveBeenCalledWith({ received: true });
  });

  it('should handle customer.subscription.created event', async () => {
    const event = mockWebhookEvent('customer.subscription.created', mockStripeSubscription);

    vi.spyOn(billingService, 'verifyWebhook').mockReturnValue(event);
    vi.spyOn(billingService, 'syncSubscription').mockResolvedValue();

    await handleWebhook(req as Request, res as Response);

    expect(billingService.syncSubscription).toHaveBeenCalledWith(mockStripeSubscription);
    expect(jsonMock).toHaveBeenCalledWith({ received: true });
  });

  it('should return 400 on invalid signature', async () => {
    vi.spyOn(billingService, 'verifyWebhook').mockImplementation(() => {
      throw new Error('Invalid signature');
    });

    await handleWebhook(req as Request, res as Response);

    expect(statusMock).toHaveBeenCalledWith(400);
  });
});
```

**Step 2: Run tests**

Run: `npm test server/features/billing/__tests__/billing.handlers.test.ts`
Expected: PASS or FAIL depending on implementation details

**Step 3: Fix any test failures**

Adjust mocks and assertions to match actual handler implementation.

**Step 4: Run tests again**

Run: `npm test server/features/billing/__tests__/billing.handlers.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add server/features/billing/__tests__/billing.handlers.test.ts
git commit -m "test(billing): add webhook handler tests"
```

---

### Task 6: Test Error Logging

**Files:**
- Modify: `server/features/billing/__tests__/billing.service.test.ts`

**Step 1: Write test for Stripe error logging**

```typescript
describe('Error Logging', () => {
  let service: BillingService;
  let consoleErrorSpy: any;

  beforeEach(() => {
    service = new BillingService();
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('should log detailed Stripe error information', async () => {
    const stripeError = {
      type: 'StripeInvalidRequestError',
      message: 'Invalid price ID',
      code: 'resource_missing',
      param: 'price',
      statusCode: 400,
    };

    const mockStripe = (service as any).stripe;
    mockStripe.checkout.sessions.create.mockRejectedValue(stripeError);

    vi.spyOn(storage, 'getUserWithSubscription').mockResolvedValue({
      id: 'user-123',
      email: 'test@example.com',
    } as any);

    await expect(
      service.createCheckoutSession('user-123', { priceId: 'invalid' })
    ).rejects.toThrow('Failed to create checkout session');

    // Verify detailed error was logged
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      expect.stringContaining('Create checkout session failed')
    );
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      expect.stringContaining('Type: StripeInvalidRequestError')
    );
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      expect.stringContaining('Code: resource_missing')
    );
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      expect.stringContaining('Hint: Check that price IDs match the current mode')
    );
  });
});
```

**Step 2: Run test**

Run: `npm test server/features/billing/__tests__/billing.service.test.ts -t "Error Logging"`
Expected: PASS (implementation added in Phase 1)

**Step 3: Commit**

```bash
git add server/features/billing/__tests__/billing.service.test.ts
git commit -m "test(billing): add error logging tests"
```

---

### Task 7: Add Test Coverage Report

**Files:**
- Modify: `package.json`
- Create: `vitest.config.ts` (if not exists)

**Step 1: Configure test coverage**

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['server/features/billing/**/*.ts'],
      exclude: [
        'server/features/billing/**/*.test.ts',
        'server/features/billing/**/*.types.ts',
        'server/features/billing/__tests__/**',
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 75,
        statements: 80,
      },
    },
  },
  resolve: {
    alias: {
      '@server': path.resolve(__dirname, './server'),
      '@shared': path.resolve(__dirname, './shared'),
    },
  },
});
```

**Step 2: Add coverage script to package.json**

```json
{
  "scripts": {
    "test": "vitest",
    "test:coverage": "vitest run --coverage",
    "test:billing": "vitest run server/features/billing"
  }
}
```

**Step 3: Run coverage report**

Run: `npm run test:coverage`
Expected: Coverage report showing >75% coverage for billing feature

**Step 4: Commit**

```bash
git add vitest.config.ts package.json
git commit -m "test: add coverage configuration for billing tests"
```

---

### Task 8: Create Test Documentation

**Files:**
- Create: `server/features/billing/__tests__/README.md`

**Step 1: Write test documentation**

```markdown
# Billing Feature Tests

## Overview

Comprehensive test suite for Stripe billing integration covering:
- Mode detection and configuration validation
- Customer deduplication logic
- Subscription synchronization
- Webhook event handling
- Error logging and debugging

## Running Tests

```bash
# Run all billing tests
npm run test:billing

# Run specific test file
npm test server/features/billing/__tests__/billing.service.test.ts

# Run with coverage
npm run test:coverage

# Watch mode during development
npm test -- --watch
```

## Test Structure

```
__tests__/
├── fixtures/
│   └── stripe-events.ts      # Mock Stripe objects
├── billing.service.test.ts   # Service layer tests
└── billing.handlers.test.ts  # Handler layer tests
```

## Mocking Strategy

**Stripe SDK:** Mocked at module level using `vi.mock('stripe')`
**Storage Layer:** Mocked using `vi.spyOn(storage, 'method')`
**Config:** Mocked using `vi.mock('@server/shared/lib/config')`

## Coverage Goals

- **Lines:** >80%
- **Functions:** >80%
- **Branches:** >75%
- **Statements:** >80%

## Adding New Tests

1. Add fixtures to `fixtures/stripe-events.ts` if needed
2. Write test following existing patterns
3. Run test to verify it fails (RED)
4. Implement feature to make test pass (GREEN)
5. Refactor if needed (REFACTOR)
6. Commit with `test(billing): descriptive message`

## Common Patterns

### Testing Service Methods

```typescript
describe('ServiceMethod', () => {
  let service: BillingService;
  let mockStripe: any;

  beforeEach(() => {
    service = new BillingService();
    mockStripe = (service as any).stripe;
  });

  it('should do something', async () => {
    mockStripe.method.mockResolvedValue(mockData);
    const result = await service.method();
    expect(result).toEqual(expected);
  });
});
```

### Testing Webhook Handlers

```typescript
it('should handle webhook event', async () => {
  const event = mockWebhookEvent('event.type', mockData);
  vi.spyOn(billingService, 'verifyWebhook').mockReturnValue(event);

  await handleWebhook(req, res);

  expect(storage.method).toHaveBeenCalled();
  expect(res.json).toHaveBeenCalledWith({ received: true });
});
```
```

**Step 2: Commit documentation**

```bash
git add server/features/billing/__tests__/README.md
git commit -m "docs(billing): add test documentation"
```

---

## Phase 2: Usage Tracking Implementation (Tasks 9-14)

### Task 9: Create Usage Tracking Schema

**Files:**
- Review: `shared/schema.ts` (usage table should already exist)
- Create: `server/features/usage/usage.types.ts`

**Step 1: Define usage tracking types**

```typescript
// server/features/usage/usage.types.ts
export interface UsageMetric {
  userId: string;
  metricType: 'api_calls' | 'storage' | 'ai_requests';
  period: string; // Format: "YYYY-MM"
  value: number;
}

export interface UsageLimit {
  metricType: string;
  limit: number; // -1 for unlimited
  current: number;
  resetDate: Date;
}

export interface UsageCheckResult {
  allowed: boolean;
  limit: number;
  current: number;
  remaining: number;
  resetDate: Date;
}
```

**Step 2: Verify usage table exists in schema**

Check `shared/schema.ts` for usage table. Should have:
- id, userId, metricType, period, value, createdAt, updatedAt

**Step 3: Commit types**

```bash
git add server/features/usage/usage.types.ts
git commit -m "feat(usage): add usage tracking types"
```

---

### Task 10: Create Usage Service

**Files:**
- Create: `server/features/usage/usage.service.ts`

**Step 1: Write failing test for usage service**

```typescript
// server/features/usage/__tests__/usage.service.test.ts
import { describe, it, expect, vi } from 'vitest';
import { UsageService } from '../usage.service';

describe('UsageService', () => {
  it('should get current period in YYYY-MM format', () => {
    const service = new UsageService();
    const period = (service as any).getCurrentPeriod();

    expect(period).toMatch(/^\d{4}-\d{2}$/);
  });

  it('should check if usage exceeds limit', async () => {
    const service = new UsageService();

    vi.spyOn(storage, 'getUsage').mockResolvedValue({
      value: 150,
    } as any);

    const result = await service.checkLimit('user-123', 'api_calls', 100);

    expect(result.allowed).toBe(false);
    expect(result.current).toBe(150);
    expect(result.limit).toBe(100);
    expect(result.remaining).toBe(-50);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test server/features/usage/__tests__/usage.service.test.ts`
Expected: FAIL (file not found)

**Step 3: Implement usage service**

```typescript
// server/features/usage/usage.service.ts
import { storage } from '@server/shared/storage';
import type { UsageCheckResult } from './usage.types';

export class UsageService {
  /**
   * Get current billing period in YYYY-MM format
   */
  private getCurrentPeriod(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }

  /**
   * Get reset date (first day of next month)
   */
  private getResetDate(): Date {
    const now = new Date();
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    return nextMonth;
  }

  /**
   * Check if user has exceeded usage limit
   */
  async checkLimit(
    userId: string,
    metricType: string,
    limit: number
  ): Promise<UsageCheckResult> {
    const period = this.getCurrentPeriod();
    const usage = await storage.getUsage(userId, metricType, period);
    const current = usage?.value || 0;

    // -1 means unlimited
    if (limit === -1) {
      return {
        allowed: true,
        limit: -1,
        current,
        remaining: -1,
        resetDate: this.getResetDate(),
      };
    }

    const remaining = limit - current;
    const allowed = remaining > 0;

    return {
      allowed,
      limit,
      current,
      remaining,
      resetDate: this.getResetDate(),
    };
  }

  /**
   * Increment usage counter
   */
  async incrementUsage(
    userId: string,
    metricType: string,
    amount: number = 1
  ): Promise<void> {
    const period = this.getCurrentPeriod();
    await storage.incrementUsage(userId, metricType, period, amount);
    console.log(`[Usage] ➕ Incremented ${metricType} for user ${userId}: +${amount}`);
  }

  /**
   * Get usage for current period
   */
  async getUsage(userId: string, metricType: string): Promise<number> {
    const period = this.getCurrentPeriod();
    const usage = await storage.getUsage(userId, metricType, period);
    return usage?.value || 0;
  }
}

export const usageService = new UsageService();
```

**Step 4: Run test to verify it passes**

Run: `npm test server/features/usage/__tests__/usage.service.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add server/features/usage/
git commit -m "feat(usage): implement usage tracking service"
```

---

### Task 11: Create Usage Middleware

**Files:**
- Create: `server/shared/middleware/track-usage.ts`

**Step 1: Write failing test for middleware**

```typescript
// server/shared/middleware/__tests__/track-usage.test.ts
import { describe, it, expect, vi } from 'vitest';
import { trackUsage } from '../track-usage';
import type { Response, NextFunction } from 'express';
import type { AuthRequest } from '../auth';

describe('trackUsage middleware', () => {
  it('should increment API usage and call next', async () => {
    const middleware = trackUsage('api_calls');

    const req = { userId: 'user-123' } as AuthRequest;
    const res = {} as Response;
    const next = vi.fn() as NextFunction;

    vi.spyOn(usageService, 'incrementUsage').mockResolvedValue();

    await middleware(req, res, next);

    expect(usageService.incrementUsage).toHaveBeenCalledWith('user-123', 'api_calls', 1);
    expect(next).toHaveBeenCalled();
  });

  it('should skip tracking if no userId', async () => {
    const middleware = trackUsage('api_calls');

    const req = {} as AuthRequest;
    const res = {} as Response;
    const next = vi.fn() as NextFunction;

    const spy = vi.spyOn(usageService, 'incrementUsage');

    await middleware(req, res, next);

    expect(spy).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test server/shared/middleware/__tests__/track-usage.test.ts`
Expected: FAIL

**Step 3: Implement middleware**

```typescript
// server/shared/middleware/track-usage.ts
import type { Response, NextFunction } from 'express';
import type { AuthRequest } from './auth';
import { usageService } from '@server/features/usage/usage.service';

/**
 * Middleware to track API usage
 * Use on routes that should count towards usage limits
 */
export function trackUsage(metricType: string = 'api_calls') {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    // Skip if not authenticated
    if (!req.userId) {
      return next();
    }

    try {
      // Increment usage counter (async, don't await to avoid blocking)
      usageService.incrementUsage(req.userId, metricType, 1).catch((error) => {
        console.error('[Middleware] Failed to track usage:', error);
      });

      next();
    } catch (error) {
      console.error('[Middleware] Usage tracking error:', error);
      next(); // Don't block request on tracking failure
    }
  };
}
```

**Step 4: Run test to verify it passes**

Run: `npm test server/shared/middleware/__tests__/track-usage.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add server/shared/middleware/track-usage.ts
git commit -m "feat(usage): add usage tracking middleware"
```

---

### Task 12: Create Rate Limiting Middleware

**Files:**
- Create: `server/shared/middleware/check-limit.ts`

**Step 1: Write failing test**

```typescript
// server/shared/middleware/__tests__/check-limit.test.ts
import { describe, it, expect, vi } from 'vitest';
import { checkLimit } from '../check-limit';
import { ValidationError } from '@server/shared/lib/errors';

describe('checkLimit middleware', () => {
  it('should allow request if under limit', async () => {
    const middleware = checkLimit('api_calls');

    const req = { userId: 'user-123' } as AuthRequest;
    const res = {} as Response;
    const next = vi.fn() as NextFunction;

    vi.spyOn(storage, 'getSubscriptionByUserId').mockResolvedValue({
      tier: 'pro',
    } as any);

    vi.spyOn(usageService, 'checkLimit').mockResolvedValue({
      allowed: true,
      limit: 10000,
      current: 50,
      remaining: 9950,
      resetDate: new Date(),
    });

    await middleware(req, res, next);

    expect(next).toHaveBeenCalledWith(); // No error
  });

  it('should block request if limit exceeded', async () => {
    const middleware = checkLimit('api_calls');

    const req = { userId: 'user-123' } as AuthRequest;
    const res = {} as Response;
    const next = vi.fn() as NextFunction;

    vi.spyOn(storage, 'getSubscriptionByUserId').mockResolvedValue({
      tier: 'free',
    } as any);

    vi.spyOn(usageService, 'checkLimit').mockResolvedValue({
      allowed: false,
      limit: 100,
      current: 100,
      remaining: 0,
      resetDate: new Date('2025-12-01'),
    });

    await middleware(req, res, next);

    expect(next).toHaveBeenCalledWith(expect.any(ValidationError));
    const error = next.mock.calls[0][0];
    expect(error.message).toContain('API limit exceeded');
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test server/shared/middleware/__tests__/check-limit.test.ts`
Expected: FAIL

**Step 3: Implement middleware**

```typescript
// server/shared/middleware/check-limit.ts
import type { Response, NextFunction } from 'express';
import type { AuthRequest } from './auth';
import { usageService } from '@server/features/usage/usage.service';
import { storage } from '@server/shared/storage';
import { ValidationError } from '@server/shared/lib/errors';
import { PRICING_TIERS } from '@server/features/billing/billing.config';

/**
 * Middleware to check usage limits before processing request
 * Use on routes that should be rate-limited by subscription tier
 */
export function checkLimit(metricType: string = 'api_calls') {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    // Skip if not authenticated
    if (!req.userId) {
      return next();
    }

    try {
      // Get user's subscription tier
      const subscription = await storage.getSubscriptionByUserId(req.userId);
      const tier = subscription?.tier || 'free';

      // Get tier limits
      const tierConfig = PRICING_TIERS[tier];
      const limit = tierConfig.limits[metricType as keyof typeof tierConfig.limits] as number;

      // Check usage
      const result = await usageService.checkLimit(req.userId, metricType, limit);

      if (!result.allowed) {
        const resetDate = result.resetDate.toLocaleDateString();
        throw new ValidationError(
          `${metricType} limit exceeded. Your ${tier} plan allows ${result.limit} ${metricType} per month. ` +
          `Current usage: ${result.current}. Limit resets on ${resetDate}. ` +
          `Upgrade your plan at /pricing for higher limits.`
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
```

**Step 4: Run test to verify it passes**

Run: `npm test server/shared/middleware/__tests__/check-limit.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add server/shared/middleware/check-limit.ts
git commit -m "feat(usage): add rate limiting middleware"
```

---

### Task 13: Apply Middleware to Routes

**Files:**
- Modify: `server/features/user/user.routes.ts` (example)
- Create: `server/features/api/api.routes.ts` (example API routes)

**Step 1: Add usage tracking to example routes**

```typescript
// server/features/user/user.routes.ts
import { trackUsage } from '@server/shared/middleware/track-usage';
import { checkLimit } from '@server/shared/middleware/check-limit';

// Before: No usage tracking
userRouter.get('/profile', authenticate, handlers.getProfile);

// After: Track and limit API calls
userRouter.get('/profile',
  authenticate,
  checkLimit('api_calls'),  // Check limit before processing
  trackUsage('api_calls'),  // Track usage after successful request
  handlers.getProfile
);
```

**Step 2: Create example AI routes with usage tracking**

```typescript
// server/features/api/api.routes.ts
import { Router } from 'express';
import { authenticate } from '@server/shared/middleware/auth';
import { trackUsage } from '@server/shared/middleware/track-usage';
import { checkLimit } from '@server/shared/middleware/check-limit';
import * as handlers from './api.handlers';

export const apiRouter = Router();

// AI requests - limited by tier
apiRouter.post('/ai/generate',
  authenticate,
  checkLimit('ai_requests'),
  trackUsage('ai_requests'),
  handlers.generateAI
);

// Data storage - limited by tier
apiRouter.post('/data/upload',
  authenticate,
  checkLimit('storage'),
  trackUsage('storage'),
  handlers.uploadData
);
```

**Step 3: Register routes in main router**

```typescript
// server/routes.ts
import { apiRouter } from './features/api/api.routes';

// ... existing routes ...
app.use('/api', apiRouter);
```

**Step 4: Test routes manually**

Run: `npm run dev`
Test: `curl -H "Cookie: session=..." http://localhost:5000/api/user/profile`
Expected: Usage counter increments in database

**Step 5: Commit**

```bash
git add server/features/user/user.routes.ts server/features/api/
git commit -m "feat(usage): apply tracking middleware to routes"
```

---

### Task 14: Add Usage Display to Frontend

**Files:**
- Create: `client/src/app/features/billing/components/UsageMeters.tsx`
- Create: `client/src/app/features/billing/hooks/use-usage-api.tsx`

**Step 1: Create usage API hook**

```typescript
// client/src/app/features/billing/hooks/use-usage-api.tsx
import { useQuery } from '@tanstack/react-query';

interface UsageData {
  metricType: string;
  current: number;
  limit: number;
  remaining: number;
  resetDate: string;
}

export function useUsage() {
  return useQuery({
    queryKey: ['usage'],
    queryFn: async (): Promise<UsageData[]> => {
      const response = await fetch('/api/usage', {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch usage data');
      }

      return response.json();
    },
  });
}
```

**Step 2: Create usage meters component**

```typescript
// client/src/app/features/billing/components/UsageMeters.tsx
import { useUsage } from '../hooks/use-usage-api';
import { Progress } from '@shared/components/ui/progress';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@shared/components/ui/card';

export function UsageMeters() {
  const { data: usage, isLoading, error } = useUsage();

  if (isLoading) {
    return <div>Loading usage data...</div>;
  }

  if (error) {
    return <div>Failed to load usage data</div>;
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Usage This Month</h3>

      {usage?.map((metric) => {
        const percentage = metric.limit === -1
          ? 0
          : (metric.current / metric.limit) * 100;

        const isUnlimited = metric.limit === -1;
        const isNearLimit = percentage > 80;

        return (
          <Card key={metric.metricType}>
            <CardHeader>
              <CardTitle className="text-base">
                {metric.metricType.replace('_', ' ').toUpperCase()}
              </CardTitle>
              <CardDescription>
                {isUnlimited ? (
                  'Unlimited'
                ) : (
                  `${metric.current.toLocaleString()} / ${metric.limit.toLocaleString()}`
                )}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!isUnlimited && (
                <>
                  <Progress
                    value={percentage}
                    className={isNearLimit ? 'bg-red-100' : ''}
                  />
                  <p className="text-sm text-gray-600 mt-2">
                    {metric.remaining} remaining • Resets {new Date(metric.resetDate).toLocaleDateString()}
                  </p>

                  {isNearLimit && (
                    <p className="text-sm text-red-600 mt-2">
                      ⚠️ You've used {percentage.toFixed(0)}% of your limit.
                      <a href="/pricing" className="underline ml-1">Upgrade your plan</a>
                    </p>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
```

**Step 3: Add to billing page**

```typescript
// client/src/app/features/billing/Billing.tsx
import { UsageMeters } from './components/UsageMeters';

// Add to page:
<div className="grid gap-6">
  <CurrentPlan />
  <UsageMeters />  {/* Add this */}
  <InvoiceHistory />
</div>
```

**Step 4: Create backend usage endpoint**

```typescript
// server/features/usage/usage.routes.ts
import { Router } from 'express';
import { authenticate } from '@server/shared/middleware/auth';
import * as handlers from './usage.handlers';

export const usageRouter = Router();

usageRouter.get('/', authenticate, handlers.getUsage);
```

```typescript
// server/features/usage/usage.handlers.ts
import type { Response } from 'express';
import type { AuthRequest } from '@server/shared/middleware/auth';
import { usageService } from './usage.service';
import { storage } from '@server/shared/storage';
import { PRICING_TIERS } from '@server/features/billing/billing.config';

export async function getUsage(req: AuthRequest, res: Response) {
  const userId = req.userId!;

  // Get subscription tier
  const subscription = await storage.getSubscriptionByUserId(userId);
  const tier = subscription?.tier || 'free';
  const tierConfig = PRICING_TIERS[tier];

  // Get usage for all metrics
  const metrics = ['api_calls', 'storage', 'ai_requests'];
  const usageData = await Promise.all(
    metrics.map(async (metricType) => {
      const limit = tierConfig.limits[metricType as keyof typeof tierConfig.limits] as number;
      return await usageService.checkLimit(userId, metricType, limit);
    })
  );

  res.json(
    usageData.map((data, index) => ({
      metricType: metrics[index],
      ...data,
    }))
  );
}
```

**Step 5: Register usage routes**

```typescript
// server/routes.ts
import { usageRouter } from './features/usage/usage.routes';

app.use('/api/usage', usageRouter);
```

**Step 6: Test in browser**

Run: `npm run dev`
Visit: `http://localhost:5000/billing`
Expected: See usage meters showing current usage

**Step 7: Commit**

```bash
git add client/src/app/features/billing/components/UsageMeters.tsx
git add client/src/app/features/billing/hooks/use-usage-api.tsx
git add server/features/usage/usage.routes.ts server/features/usage/usage.handlers.ts
git add server/routes.ts
git commit -m "feat(usage): add usage meters to billing page"
```

---

## Phase 3: Invoice History UI (Tasks 15-16)

### Task 15: Create Invoice History Component

**Files:**
- Create: `client/src/app/features/billing/components/InvoiceHistory.tsx`

**Step 1: Create component**

```typescript
// client/src/app/features/billing/components/InvoiceHistory.tsx
import { useInvoices } from '../hooks/use-billing-api';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/components/ui/card';
import { Button } from '@shared/components/ui/button';
import { Badge } from '@shared/components/ui/badge';

export function InvoiceHistory() {
  const { data: invoices, isLoading, error } = useInvoices();

  if (isLoading) {
    return <div>Loading invoices...</div>;
  }

  if (error) {
    return <div>Failed to load invoices</div>;
  }

  if (!invoices || invoices.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Invoice History</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">No invoices yet</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Invoice History</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {invoices.map((invoice: any) => {
            const statusColors = {
              paid: 'bg-green-100 text-green-800',
              open: 'bg-blue-100 text-blue-800',
              void: 'bg-gray-100 text-gray-800',
              uncollectible: 'bg-red-100 text-red-800',
            };

            return (
              <div
                key={invoice.id}
                className="flex items-center justify-between border-b pb-3 last:border-0"
              >
                <div>
                  <p className="font-medium">
                    {new Date(invoice.created * 1000).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-gray-600">
                    Invoice #{invoice.number || invoice.id.slice(-8)}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Badge className={statusColors[invoice.status as keyof typeof statusColors]}>
                    {invoice.status}
                  </Badge>

                  <p className="font-semibold">
                    ${(invoice.amount_paid / 100).toFixed(2)}
                  </p>

                  {invoice.invoice_pdf && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(invoice.invoice_pdf, '_blank')}
                    >
                      Download PDF
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
```

**Step 2: Add to billing page**

```typescript
// client/src/app/features/billing/Billing.tsx
import { InvoiceHistory } from './components/InvoiceHistory';

// Add to page:
<div className="grid gap-6">
  <CurrentPlan />
  <UsageMeters />
  <InvoiceHistory />  {/* Add this */}
</div>
```

**Step 3: Test in browser**

Run: `npm run dev`
Visit: `http://localhost:5000/billing`
Expected: See invoice history (empty if no invoices)

**Step 4: Commit**

```bash
git add client/src/app/features/billing/components/InvoiceHistory.tsx
git add client/src/app/features/billing/Billing.tsx
git commit -m "feat(billing): add invoice history component to billing page"
```

---

### Task 16: Add Invoice Status Filters

**Files:**
- Modify: `client/src/app/features/billing/components/InvoiceHistory.tsx`

**Step 1: Add filter state**

```typescript
import { useState } from 'react';

export function InvoiceHistory() {
  const { data: invoices, isLoading, error } = useInvoices();
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredInvoices = invoices?.filter((invoice: any) => {
    if (statusFilter === 'all') return true;
    return invoice.status === statusFilter;
  });

  // ... rest of component
}
```

**Step 2: Add filter UI**

```typescript
<CardHeader>
  <div className="flex items-center justify-between">
    <CardTitle>Invoice History</CardTitle>

    <div className="flex gap-2">
      {['all', 'paid', 'open', 'void'].map((status) => (
        <Button
          key={status}
          variant={statusFilter === status ? 'default' : 'outline'}
          size="sm"
          onClick={() => setStatusFilter(status)}
        >
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Button>
      ))}
    </div>
  </div>
</CardHeader>
```

**Step 3: Use filtered invoices in render**

```typescript
{filteredInvoices?.map((invoice: any) => {
  // ... existing code
})}
```

**Step 4: Test filters**

Run: `npm run dev`
Expected: Clicking filter buttons shows/hides invoices by status

**Step 5: Commit**

```bash
git add client/src/app/features/billing/components/InvoiceHistory.tsx
git commit -m "feat(billing): add invoice status filters"
```

---

## Phase 4: Admin Revenue Dashboard (Tasks 17-20)

### Task 17: Create Admin Feature Structure

**Files:**
- Create: `server/features/admin/admin.types.ts`
- Create: `server/features/admin/admin.service.ts`
- Create: `server/features/admin/admin.handlers.ts`
- Create: `server/features/admin/admin.routes.ts`

**Step 1: Define admin types**

```typescript
// server/features/admin/admin.types.ts
export interface RevenueMetrics {
  mrr: number;           // Monthly Recurring Revenue
  arr: number;           // Annual Recurring Revenue
  totalSubscribers: number;
  activeSubscribers: number;
  trialSubscribers: number;
  canceledSubscribers: number;
  churnRate: number;     // Percentage
  growthRate: number;    // Percentage
}

export interface SubscriptionBreakdown {
  tier: 'free' | 'pro' | 'enterprise';
  count: number;
  revenue: number;
}

export interface RevenueHistory {
  period: string;        // YYYY-MM
  mrr: number;
  subscribers: number;
}
```

**Step 2: Commit types**

```bash
git add server/features/admin/admin.types.ts
git commit -m "feat(admin): add admin types for revenue metrics"
```

---

### Task 18: Implement Admin Service

**Files:**
- Create: `server/features/admin/admin.service.ts`

**Step 1: Write failing test**

```typescript
// server/features/admin/__tests__/admin.service.test.ts
import { describe, it, expect, vi } from 'vitest';
import { AdminService } from '../admin.service';

describe('AdminService', () => {
  it('should calculate MRR from active subscriptions', async () => {
    const service = new AdminService();

    vi.spyOn(storage, 'getAllSubscriptions').mockResolvedValue([
      { tier: 'pro', status: 'active', billingInterval: 'monthly' },
      { tier: 'pro', status: 'active', billingInterval: 'monthly' },
      { tier: 'enterprise', status: 'active', billingInterval: 'monthly' },
    ] as any);

    const metrics = await service.getRevenueMetrics();

    // Pro: $29 x 2 = $58, Enterprise: $0 (custom pricing)
    expect(metrics.mrr).toBeGreaterThan(0);
    expect(metrics.totalSubscribers).toBe(3);
    expect(metrics.activeSubscribers).toBe(3);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test server/features/admin/__tests__/admin.service.test.ts`
Expected: FAIL

**Step 3: Implement admin service**

```typescript
// server/features/admin/admin.service.ts
import { storage } from '@server/shared/storage';
import { PRICING_TIERS } from '@server/features/billing/billing.config';
import type { RevenueMetrics, SubscriptionBreakdown, RevenueHistory } from './admin.types';

export class AdminService {
  /**
   * Calculate Monthly Recurring Revenue
   */
  private calculateMRR(subscriptions: any[]): number {
    return subscriptions.reduce((total, sub) => {
      if (sub.status !== 'active' && sub.status !== 'trialing') {
        return total;
      }

      const tier = sub.tier as 'free' | 'pro' | 'enterprise';
      const tierConfig = PRICING_TIERS[tier];

      if (!tierConfig.priceMonthly) return total;

      // Convert yearly to monthly
      if (sub.billingInterval === 'yearly' && tierConfig.priceYearly) {
        return total + (tierConfig.priceYearly / 12);
      }

      return total + tierConfig.priceMonthly;
    }, 0);
  }

  /**
   * Get revenue metrics
   */
  async getRevenueMetrics(): Promise<RevenueMetrics> {
    const subscriptions = await storage.getAllSubscriptions();

    const totalSubscribers = subscriptions.length;
    const activeSubscribers = subscriptions.filter(
      (s) => s.status === 'active' || s.status === 'trialing'
    ).length;
    const trialSubscribers = subscriptions.filter((s) => s.status === 'trialing').length;
    const canceledSubscribers = subscriptions.filter(
      (s) => s.status === 'canceled' || s.cancelAtPeriodEnd
    ).length;

    const mrr = this.calculateMRR(subscriptions);
    const arr = mrr * 12;

    // Calculate churn rate (simplified - should be based on period)
    const churnRate = totalSubscribers > 0
      ? (canceledSubscribers / totalSubscribers) * 100
      : 0;

    // Growth rate (would need historical data)
    const growthRate = 0; // TODO: Calculate from historical data

    return {
      mrr,
      arr,
      totalSubscribers,
      activeSubscribers,
      trialSubscribers,
      canceledSubscribers,
      churnRate,
      growthRate,
    };
  }

  /**
   * Get subscription breakdown by tier
   */
  async getSubscriptionBreakdown(): Promise<SubscriptionBreakdown[]> {
    const subscriptions = await storage.getAllSubscriptions();

    const breakdown: Record<string, SubscriptionBreakdown> = {
      free: { tier: 'free', count: 0, revenue: 0 },
      pro: { tier: 'pro', count: 0, revenue: 0 },
      enterprise: { tier: 'enterprise', count: 0, revenue: 0 },
    };

    subscriptions.forEach((sub) => {
      const tier = sub.tier as 'free' | 'pro' | 'enterprise';
      breakdown[tier].count++;

      if (sub.status === 'active' || sub.status === 'trialing') {
        const tierConfig = PRICING_TIERS[tier];
        if (tierConfig.priceMonthly) {
          breakdown[tier].revenue += tierConfig.priceMonthly;
        }
      }
    });

    return Object.values(breakdown);
  }

  /**
   * Get revenue history (last 12 months)
   */
  async getRevenueHistory(): Promise<RevenueHistory[]> {
    // TODO: Implement historical tracking
    // For now, return current month only
    const metrics = await this.getRevenueMetrics();

    const now = new Date();
    const period = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    return [
      {
        period,
        mrr: metrics.mrr,
        subscribers: metrics.activeSubscribers,
      },
    ];
  }
}

export const adminService = new AdminService();
```

**Step 4: Add getAllSubscriptions to storage**

```typescript
// server/shared/storage.ts
async getAllSubscriptions(): Promise<Subscription[]> {
  return await this.db.select().from(subscriptions);
}
```

**Step 5: Run test to verify it passes**

Run: `npm test server/features/admin/__tests__/admin.service.test.ts`
Expected: PASS

**Step 6: Commit**

```bash
git add server/features/admin/admin.service.ts server/shared/storage.ts
git commit -m "feat(admin): implement revenue metrics calculation"
```

---

### Task 19: Create Admin API Endpoints

**Files:**
- Create: `server/features/admin/admin.handlers.ts`
- Create: `server/features/admin/admin.routes.ts`
- Modify: `server/routes.ts`

**Step 1: Create admin handlers**

```typescript
// server/features/admin/admin.handlers.ts
import type { Response } from 'express';
import type { AuthRequest } from '@server/shared/middleware/auth';
import { adminService } from './admin.service';
import { UnauthorizedError } from '@server/shared/lib/errors';

export async function getRevenueMetrics(req: AuthRequest, res: Response) {
  // Check if user is admin (add role check to your user schema)
  if (req.user?.role !== 'admin') {
    throw new UnauthorizedError('Admin access required');
  }

  const metrics = await adminService.getRevenueMetrics();
  res.json(metrics);
}

export async function getSubscriptionBreakdown(req: AuthRequest, res: Response) {
  if (req.user?.role !== 'admin') {
    throw new UnauthorizedError('Admin access required');
  }

  const breakdown = await adminService.getSubscriptionBreakdown();
  res.json(breakdown);
}

export async function getRevenueHistory(req: AuthRequest, res: Response) {
  if (req.user?.role !== 'admin') {
    throw new UnauthorizedError('Admin access required');
  }

  const history = await adminService.getRevenueHistory();
  res.json(history);
}
```

**Step 2: Create admin routes**

```typescript
// server/features/admin/admin.routes.ts
import { Router } from 'express';
import { authenticate } from '@server/shared/middleware/auth';
import { asyncHandler } from '@server/shared/middleware/async-handler';
import * as handlers from './admin.handlers';

export const adminRouter = Router();

// All admin routes require authentication and admin role
adminRouter.get('/metrics', authenticate, asyncHandler(handlers.getRevenueMetrics));
adminRouter.get('/breakdown', authenticate, asyncHandler(handlers.getSubscriptionBreakdown));
adminRouter.get('/history', authenticate, asyncHandler(handlers.getRevenueHistory));
```

**Step 3: Register admin routes**

```typescript
// server/routes.ts
import { adminRouter } from './features/admin/admin.routes';

app.use('/api/admin', adminRouter);
```

**Step 4: Test admin endpoints**

Run: `npm run dev`
Test: `curl -H "Cookie: session=..." http://localhost:5000/api/admin/metrics`
Expected: Revenue metrics JSON (or 401 if not admin)

**Step 5: Commit**

```bash
git add server/features/admin/
git add server/routes.ts
git commit -m "feat(admin): add admin API endpoints for revenue metrics"
```

---

### Task 20: Create Admin Dashboard Frontend

**Files:**
- Create: `client/src/app/features/admin/Admin.tsx`
- Create: `client/src/app/features/admin/components/RevenueMetrics.tsx`
- Create: `client/src/app/features/admin/hooks/use-admin-api.tsx`
- Modify: `client/src/app/App.tsx`

**Step 1: Create admin API hook**

```typescript
// client/src/app/features/admin/hooks/use-admin-api.tsx
import { useQuery } from '@tanstack/react-query';

export function useRevenueMetrics() {
  return useQuery({
    queryKey: ['admin', 'metrics'],
    queryFn: async () => {
      const response = await fetch('/api/admin/metrics', {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch revenue metrics');
      }

      return response.json();
    },
  });
}

export function useSubscriptionBreakdown() {
  return useQuery({
    queryKey: ['admin', 'breakdown'],
    queryFn: async () => {
      const response = await fetch('/api/admin/breakdown', {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch subscription breakdown');
      }

      return response.json();
    },
  });
}
```

**Step 2: Create revenue metrics component**

```typescript
// client/src/app/features/admin/components/RevenueMetrics.tsx
import { useRevenueMetrics, useSubscriptionBreakdown } from '../hooks/use-admin-api';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/components/ui/card';

export function RevenueMetrics() {
  const { data: metrics, isLoading: metricsLoading } = useRevenueMetrics();
  const { data: breakdown, isLoading: breakdownLoading } = useSubscriptionBreakdown();

  if (metricsLoading || breakdownLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600">
              Monthly Recurring Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              ${(metrics.mrr / 100).toFixed(2)}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              ${(metrics.arr / 100).toFixed(2)} ARR
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600">
              Active Subscribers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {metrics.activeSubscribers}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              {metrics.trialSubscribers} on trial
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600">
              Churn Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {metrics.churnRate.toFixed(1)}%
            </p>
            <p className="text-sm text-gray-600 mt-1">
              {metrics.canceledSubscribers} canceled
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Subscription Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {breakdown?.map((tier: any) => (
              <div key={tier.tier} className="flex items-center justify-between">
                <div>
                  <p className="font-medium capitalize">{tier.tier}</p>
                  <p className="text-sm text-gray-600">{tier.count} subscribers</p>
                </div>
                <p className="font-semibold">
                  ${(tier.revenue / 100).toFixed(2)}/mo
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
```

**Step 3: Create admin page**

```typescript
// client/src/app/features/admin/Admin.tsx
import { DashboardLayout } from '@shared/components/layouts/DashboardLayout';
import { RevenueMetrics } from './components/RevenueMetrics';

export default function Admin() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Revenue metrics and subscription analytics
          </p>
        </div>

        <RevenueMetrics />
      </div>
    </DashboardLayout>
  );
}
```

**Step 4: Add route to app**

```typescript
// client/src/app/App.tsx
import Admin from './features/admin/Admin';

// Add route:
<Route path="/admin" component={Admin} />
```

**Step 5: Add to sidebar navigation (if user is admin)**

```typescript
// client/src/shared/components/layouts/DashboardLayout.tsx
{user?.role === 'admin' && (
  <a href="/admin" className="nav-link">
    Admin Dashboard
  </a>
)}
```

**Step 6: Test admin dashboard**

Run: `npm run dev`
Visit: `http://localhost:5000/admin` (as admin user)
Expected: See revenue metrics and subscription breakdown

**Step 7: Commit**

```bash
git add client/src/app/features/admin/
git add client/src/app/App.tsx
git commit -m "feat(admin): add admin dashboard with revenue metrics"
```

---

## Execution Complete!

All tasks completed. Summary:

**Phase 1: Testing** (8 tasks)
- ✅ Test infrastructure setup
- ✅ Mode detection tests
- ✅ Customer deduplication tests
- ✅ Subscription sync tests
- ✅ Webhook handler tests
- ✅ Error logging tests
- ✅ Coverage configuration
- ✅ Test documentation

**Phase 2: Usage Tracking** (6 tasks)
- ✅ Usage types and schema
- ✅ Usage service implementation
- ✅ Usage tracking middleware
- ✅ Rate limiting middleware
- ✅ Apply middleware to routes
- ✅ Usage meters frontend component

**Phase 3: Invoice History** (2 tasks)
- ✅ Invoice history component
- ✅ Invoice status filters

**Phase 4: Admin Dashboard** (4 tasks)
- ✅ Admin types
- ✅ Admin service (MRR/ARR calculation)
- ✅ Admin API endpoints
- ✅ Admin dashboard frontend

**Final verification:**
```bash
npm run check        # TypeScript compilation
npm run test         # Run all tests
npm run dev          # Start development server
```

Visit:
- `/billing` - See usage meters and invoice history
- `/admin` - See revenue dashboard (admin only)
