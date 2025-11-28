# Billing Feature Tests

## Overview

Comprehensive test suite for Stripe billing integration covering:

- **Mode Detection and Configuration Validation** - Ensures Stripe runs in correct mode (test/live) and validates key consistency
- **Customer Deduplication Logic** - Prevents duplicate Stripe customers by searching existing customers before checkout
- **Subscription Synchronization** - Syncs Stripe subscription data to local database with proper tier mapping
- **Webhook Event Handling** - Processes Stripe webhook events (checkout.session.completed, subscription lifecycle events)
- **Error Logging and Debugging** - Validates detailed error logging with hints for common Stripe API issues
- **Checkout Session Creation** - Tests checkout flow with smart plan validation and upgrade/downgrade logic
- **Billing Portal Session Management** - Tests customer portal access for subscription management
- **Invoice Retrieval** - Tests invoice history fetching from Stripe API

**Test Coverage:** 21 tests across 2 test files
- `billing.service.test.ts` - 18 tests covering service layer logic
- `billing.handlers.test.ts` - 3 tests covering HTTP request/response handling

## Running Tests

```bash
# Run all billing tests
npm run test:billing

# Run all tests in watch mode (for development)
npm test

# Run specific test file
npm test server/features/billing/__tests__/billing.service.test.ts

# Run specific test suite
npm test -- -t "Mode Detection"

# Run with coverage report
npm run test:coverage

# Run tests in CI mode (no watch, exit after completion)
npm test -- --run
```

**Coverage Output:**
- Text report in terminal
- HTML report in `coverage/` directory
- JSON report in `coverage/coverage-final.json`

## Test Structure

```
__tests__/
├── fixtures/
│   └── stripe-events.ts         # Mock Stripe objects (Customer, Subscription, Checkout Session, Events)
├── billing.service.test.ts      # Service layer tests (18 tests)
│   ├── Mode Detection           # Test/Live mode validation
│   ├── Customer Deduplication   # Existing customer search and reuse
│   ├── Subscription Sync        # Stripe → Database sync logic
│   ├── Checkout Session         # Checkout flow with plan validation
│   ├── Billing Portal           # Customer portal session creation
│   ├── Invoice Retrieval        # Invoice history fetching
│   └── Error Logging            # Detailed error information logging
└── billing.handlers.test.ts     # Handler layer tests (3 tests)
    └── Webhook Handlers          # Webhook event processing
```

## Mocking Strategy

### 1. Stripe SDK Mocking
The Stripe SDK is mocked at the module level using `vi.mock('stripe')` to avoid making real API calls during tests.

```typescript
vi.mock('stripe', () => {
  const StripeMock = vi.fn(function(this: any) {
    this.checkout = {
      sessions: { create: vi.fn() },
    };
    this.billingPortal = {
      sessions: { create: vi.fn() },
    };
    this.customers = {
      search: vi.fn(),
    };
    // ... other Stripe API methods
  });

  return { default: StripeMock };
});
```

**Why this approach:**
- No external API calls during tests (fast, reliable, no API keys needed)
- Full control over Stripe API responses
- Can simulate error scenarios easily

### 2. Storage Layer Mocking
The database storage layer is mocked using `vi.spyOn(storage, 'methodName')` to test business logic independently of database operations.

```typescript
vi.spyOn(storage, 'getUserWithSubscription').mockResolvedValue({
  id: 'user-123',
  email: 'test@example.com',
  subscription: null,
} as any);
```

**Why this approach:**
- Tests don't require a running database
- Each test can set up its own data state
- Fast test execution

### 3. Config Module Mocking
The config module is mocked using `vi.doMock()` and `vi.resetModules()` to test different configuration scenarios (test mode vs live mode, missing keys, etc.).

```typescript
// Initial mock (default for all tests)
vi.mock('@server/shared/lib/config', () => ({
  config: {
    stripe: {
      secretKey: 'sk_test_default',
      publishableKey: 'pk_test_default',
    },
  },
}));

// Per-test override
beforeEach(() => {
  vi.resetModules(); // Clear module cache
});

it('should detect live mode', async () => {
  vi.doMock('@server/shared/lib/config', () => ({
    config: {
      stripe: {
        secretKey: 'sk_live_abc123', // Override for this test
        publishableKey: 'pk_live_abc123',
      },
    },
  }));

  const { BillingService } = await import('../billing.service');
  const service = new BillingService();
  // Test assertions...
});
```

**Why this approach:**
- Allows testing different configuration scenarios in the same file
- Validates mode detection logic (test vs live)
- Simulates misconfiguration errors

### 4. Console Mocking
Console methods are mocked using `vi.spyOn(console, 'log')` to verify logging behavior without cluttering test output.

```typescript
let consoleLogSpy: any;

beforeEach(() => {
  consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  consoleLogSpy.mockRestore();
});

it('should log error details', () => {
  // Test code...
  expect(consoleLogSpy).toHaveBeenCalledWith(
    expect.stringContaining('Stripe error:')
  );
});
```

## Coverage Goals

The test suite aims for the following coverage thresholds (enforced in `vitest.config.ts`):

| Metric     | Threshold | Purpose |
|------------|-----------|---------|
| **Lines**      | 80%       | Most code lines are executed during tests |
| **Functions**  | 80%       | Most functions have test coverage |
| **Branches**   | 75%       | Most conditional paths (if/else, switch) are tested |
| **Statements** | 80%       | Most statements are executed during tests |

**Current Status:** All tests passing (21/21) ✅

To view coverage report:
```bash
npm run test:coverage
open coverage/index.html  # View detailed HTML report
```

## Adding New Tests

Follow the **Test-Driven Development (TDD)** approach when adding features to the billing system:

### Step 1: Write Failing Test (RED)

```typescript
describe('NewFeature', () => {
  it('should do something specific', async () => {
    // Arrange: Set up mocks and test data
    vi.spyOn(storage, 'getUser').mockResolvedValue({
      id: 'user-123',
      email: 'test@example.com',
    } as any);

    const mockStripe = (service as any).stripe;
    mockStripe.someMethod.mockResolvedValue({ id: 'result' });

    // Act: Call the method being tested
    const result = await service.newMethod('user-123');

    // Assert: Verify behavior
    expect(result).toEqual({ id: 'result' });
    expect(mockStripe.someMethod).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 'user-123' })
    );
  });
});
```

### Step 2: Run Test to Verify Failure
```bash
npm test -- -t "should do something specific"
```
Expected: Test fails because implementation doesn't exist yet

### Step 3: Implement Feature (GREEN)
Write minimal code in `billing.service.ts` or `billing.handlers.ts` to make the test pass.

### Step 4: Run Test to Verify Success
```bash
npm test -- -t "should do something specific"
```
Expected: Test passes

### Step 5: Refactor if Needed (REFACTOR)
Clean up code while keeping tests green.

### Step 6: Commit
```bash
git add server/features/billing/__tests__/
git add server/features/billing/billing.service.ts
git commit -m "test(billing): add test for new feature"
```

## Common Test Patterns

### Pattern 1: Testing Service Methods with Stripe API Calls

```typescript
describe('ServiceMethod', () => {
  let service: BillingService;
  let mockStripe: any;

  beforeEach(() => {
    vi.resetModules();
    service = new BillingService();
    mockStripe = (service as any).stripe; // Access private stripe instance
  });

  it('should call Stripe API and return result', async () => {
    // Mock Stripe API response
    mockStripe.checkout.sessions.create.mockResolvedValue({
      id: 'cs_test123',
      url: 'https://checkout.stripe.com/pay/cs_test123',
    });

    // Mock storage
    vi.spyOn(storage, 'getUserWithSubscription').mockResolvedValue({
      id: 'user-123',
      email: 'test@example.com',
      subscription: null,
    } as any);

    // Call service method
    const result = await service.createCheckoutSession('user-123', {
      priceId: 'price_test123',
    });

    // Verify Stripe was called correctly
    expect(mockStripe.checkout.sessions.create).toHaveBeenCalledWith(
      expect.objectContaining({
        line_items: [{ price: 'price_test123', quantity: 1 }],
        mode: 'subscription',
      })
    );

    // Verify result
    expect(result).toHaveProperty('url');
  });
});
```

### Pattern 2: Testing Webhook Handlers

```typescript
import { mockWebhookEvent, mockCheckoutSession } from './fixtures/stripe-events';

describe('Webhook Handlers', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let jsonMock: any;
  let statusMock: any;

  beforeEach(() => {
    // Create mock Express request/response objects
    jsonMock = vi.fn();
    statusMock = vi.fn(() => ({ json: jsonMock }));

    res = {
      status: statusMock,
      json: jsonMock,
    };

    req = {
      body: '',
      headers: { 'stripe-signature': 'test-signature' },
    };
  });

  it('should handle checkout.session.completed event', async () => {
    // Create mock webhook event
    const event = mockWebhookEvent('checkout.session.completed', mockCheckoutSession);

    // Mock webhook verification
    vi.spyOn(billingService, 'verifyWebhook').mockReturnValue(event);

    // Mock storage
    vi.spyOn(storage, 'getSubscriptionByUserId').mockResolvedValue(null);
    vi.spyOn(storage, 'createSubscription').mockResolvedValue({} as any);

    // Call webhook handler
    await handleWebhook(req as Request, res as Response);

    // Verify subscription was created
    expect(storage.createSubscription).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user-123',
        stripeCustomerId: 'cus_test123',
      })
    );

    // Verify response
    expect(jsonMock).toHaveBeenCalledWith({ received: true });
  });
});
```

### Pattern 3: Testing Error Scenarios

```typescript
describe('Error Handling', () => {
  let consoleErrorSpy: any;

  beforeEach(() => {
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('should log detailed Stripe error information', async () => {
    // Create Stripe error object
    const stripeError = {
      type: 'StripeInvalidRequestError',
      message: 'Invalid price ID',
      code: 'resource_missing',
      param: 'price',
      statusCode: 400,
    };

    // Mock Stripe API to throw error
    const mockStripe = (service as any).stripe;
    mockStripe.checkout.sessions.create.mockRejectedValue(stripeError);

    // Mock storage
    vi.spyOn(storage, 'getUserWithSubscription').mockResolvedValue({
      id: 'user-123',
      email: 'test@example.com',
    } as any);

    // Call service method and expect error
    await expect(
      service.createCheckoutSession('user-123', { priceId: 'invalid' })
    ).rejects.toThrow('Failed to create checkout session');

    // Verify detailed error was logged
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

### Pattern 4: Testing Config-Dependent Behavior

```typescript
describe('Mode-Dependent Behavior', () => {
  beforeEach(() => {
    vi.resetModules(); // IMPORTANT: Clear module cache
  });

  it('should behave differently in live mode', async () => {
    // Override config for this test
    vi.doMock('@server/shared/lib/config', () => ({
      config: {
        stripe: {
          secretKey: 'sk_live_abc123',
          publishableKey: 'pk_live_abc123',
        },
      },
    }));

    // Re-import to get new config
    const { BillingService } = await import('../billing.service');
    const service = new BillingService();

    // Access private mode property
    const mode = (service as any).mode;
    expect(mode).toBe('live');
  });
});
```

### Pattern 5: Testing Database Synchronization

```typescript
import { mockStripeSubscription } from './fixtures/stripe-events';

describe('Subscription Sync', () => {
  it('should sync Stripe subscription to database', async () => {
    // Mock storage - no existing subscription
    vi.spyOn(storage, 'getSubscriptionByUserId').mockResolvedValue(null);
    vi.spyOn(storage, 'createSubscription').mockResolvedValue({} as any);

    // Call sync method
    await service.syncSubscription(mockStripeSubscription);

    // Verify subscription was created with correct data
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

  it('should update existing subscription if already exists', async () => {
    // Mock storage - subscription exists
    vi.spyOn(storage, 'getSubscriptionByUserId').mockResolvedValue({
      id: 'sub-db-123',
    } as any);
    vi.spyOn(storage, 'updateSubscription').mockResolvedValue({} as any);

    // Call sync method
    await service.syncSubscription(mockStripeSubscription);

    // Verify subscription was updated (not created)
    expect(storage.updateSubscription).toHaveBeenCalledWith(
      'sub-db-123',
      expect.objectContaining({
        tier: 'pro',
        status: 'active',
      })
    );
    expect(storage.createSubscription).not.toHaveBeenCalled();
  });
});
```

## Test Fixtures

Located in `fixtures/stripe-events.ts`, these provide reusable mock Stripe objects:

- `mockStripeCustomer` - Stripe Customer object
- `mockStripeSubscription` - Stripe Subscription object with active status
- `mockCheckoutSession` - Stripe Checkout Session object
- `mockWebhookEvent(type, data)` - Factory function for creating webhook events

**Usage:**
```typescript
import { mockStripeCustomer, mockWebhookEvent } from './fixtures/stripe-events';

const event = mockWebhookEvent('customer.subscription.created', mockStripeCustomer);
```

## Troubleshooting

### Tests Fail After Adding New Service Method

**Problem:** New service method uses Stripe API but mock doesn't exist
**Solution:** Add mock method to Stripe SDK mock at top of test file

```typescript
vi.mock('stripe', () => {
  const StripeMock = vi.fn(function(this: any) {
    // Add your new method here
    this.newResource = {
      newMethod: vi.fn(),
    };
  });
  return { default: StripeMock };
});
```

### Module Cache Issues

**Problem:** Config changes in one test affect other tests
**Solution:** Call `vi.resetModules()` in `beforeEach()`

```typescript
beforeEach(() => {
  vi.resetModules(); // Clear module cache
});
```

### Coverage Not Meeting Thresholds

**Problem:** Coverage report shows uncovered code
**Solution:** Check which branches/lines are missing and add tests

```bash
npm run test:coverage
open coverage/index.html  # View detailed coverage report
```

### Mock Not Being Called

**Problem:** `expect(mockStripe.method).toHaveBeenCalled()` fails
**Solution:** Verify mock is set up before service instantiation

```typescript
// ❌ Wrong - service created before mock setup
const service = new BillingService();
mockStripe.method.mockResolvedValue({ data: 'value' });

// ✅ Correct - mock setup before service creation
mockStripe.method.mockResolvedValue({ data: 'value' });
const service = new BillingService();
```

## Best Practices

1. **One Assertion Per Test** - Each test should verify one specific behavior
2. **Clear Test Names** - Use descriptive test names: `should [action] when [condition]`
3. **Arrange-Act-Assert** - Structure tests with clear setup, execution, and verification sections
4. **Mock at the Boundaries** - Mock external services (Stripe, database), test business logic
5. **Use Fixtures** - Reuse common test data from `fixtures/stripe-events.ts`
6. **Clean Up** - Always restore spies and clear mocks in `afterEach()`
7. **Test Error Cases** - Don't just test happy paths, test error scenarios too
8. **Avoid Test Interdependence** - Each test should run independently
9. **Follow TDD** - Write tests first, implement second, refactor third

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [Stripe API Testing Guide](https://stripe.com/docs/testing)
- [Stripe Test Cards](https://stripe.com/docs/testing#cards)
- [Project Architecture](../../../docs/ARCHITECTURE.md)
- [Design Patterns](../../../docs/DESIGN_PATTERNS.md)
