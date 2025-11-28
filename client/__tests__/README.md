# Frontend Testing Guide

## Overview

This guide covers frontend testing for React components using **Vitest** and **React Testing Library**. The test infrastructure is configured for component testing with full support for React Query, user interactions, and API mocking.

**What's Covered:**
- React component rendering and behavior
- User interactions (clicks, form inputs, keyboard navigation)
- API hook mocking with React Query
- Loading states, error states, and conditional rendering
- Billing components (CurrentPlan, AvailablePlans, Invoice History)

**Testing Stack:**
- **Test Runner**: Vitest (fast, ESM-native test runner)
- **Component Testing**: React Testing Library (user-centric testing)
- **User Interactions**: @testing-library/user-event
- **API Mocking**: MSW (Mock Service Worker) for HTTP requests
- **State Management**: Pre-populated QueryClient for predictable tests

## Running Tests

```bash
# Run all frontend tests
npm run test:frontend

# Run in watch mode (auto-reruns on file changes)
npm run test:frontend -- --watch

# Run with UI (interactive browser-based test runner)
npm run test:frontend:ui

# Run with coverage report
npm run test:frontend:coverage

# Run specific test file
npm run test:frontend client/src/app/features/billing/Billing.test.tsx

# Run tests matching a pattern
npm run test:frontend -- --grep "CurrentPlan"

# Run a single test by name
npm run test:frontend -- -t "renders free plan badge"
```

## Coverage Results

Last updated: 2025-11-14

### Frontend Billing Tests Summary

**Total Tests:** 88 tests passing
- Mock factories: 23 tests
- CurrentPlan component: 21 tests
- AvailablePlans component: 23 tests
- Billing page: 21 tests

**Coverage (Billing Feature):**

| Component | Lines | Functions | Branches | Statements |
|-----------|-------|-----------|----------|------------|
| **Billing.tsx** | 100% | 100% | 100% | 100% |
| **AvailablePlans.tsx** | 88.67% | 90% | 84.81% | 83.92% |
| **CurrentPlan.tsx** | 58.33% | 36.36% | 75.3% | 56.41% |
| **billing-mocks.ts** | 100% | 100% | 100% | 100% |

**Coverage Notes:**
- ✅ **Billing Page** - 100% coverage across all metrics (21 tests)
- ✅ **AvailablePlans** - Excellent coverage >80% in all categories (23 tests)
- ⚠️ **CurrentPlan** - Lower function coverage due to untested event handlers (21 tests)
- ✅ **Mock Fixtures** - 100% coverage verifying all mock factories work correctly

**Untested Components:**
- `RevenueChart.tsx` - 0% coverage (no tests yet)
- `use-billing-api.tsx` - 0% coverage (integration-tested via components)
- `test-utils.ts` - 0% coverage (utility file)
- `handlers.ts` - 0% coverage (MSW mock handlers)

**Tested Components:**
- ✅ **CurrentPlan** (21 tests)
  - Basic rendering (tier badges, buttons, billing intervals)
  - Status indicators (trial, past due, canceled)
  - Scheduled plan changes
  - User interactions (cancel, resume, manage billing)
  - Loading and error states

- ✅ **AvailablePlans** (23 tests)
  - Plan display (all tiers, features, pricing)
  - Billing interval toggle (monthly/yearly)
  - Current plan indicator
  - Upgrade buttons and checkout flow
  - Proration preview modal
  - Edge cases (same plan, fallback pricing)

- ✅ **Billing Page** (21 tests)
  - Page layout and integration
  - Invoice history (loading, empty, data states)
  - Invoice rendering (dates, amounts, status badges)
  - View/PDF download buttons
  - Stripe redirect handling (success/canceled)
  - Help section

### Viewing Coverage Report

```bash
# Generate coverage report
npm run test:frontend:coverage

# View HTML report (interactive)
open coverage/index.html  # macOS
xdg-open coverage/index.html  # Linux
```

The HTML report provides detailed file-by-file coverage with line-by-line highlighting of tested/untested code.

## Test Structure

```
client/
├── __tests__/
│   └── README.md                      # This file
├── test-setup.ts                      # Global test setup (DOM mocks, cleanup)
├── test-utils.tsx                     # Custom render with React Query provider
└── src/app/features/billing/
    ├── __tests__/
    │   ├── fixtures/
    │   │   └── billing-mocks.ts       # Mock data factories and scenarios
    │   ├── mocks/
    │   │   └── handlers.ts            # MSW API handlers (HTTP mocking)
    │   └── test-utils.ts              # Billing-specific test utilities
    ├── Billing.test.tsx               # Page-level tests
    └── components/
        ├── CurrentPlan.test.tsx       # Component tests
        └── AvailablePlans.test.tsx    # Component tests
```

**Key Files:**
- **`test-setup.ts`** - Runs before all tests, sets up DOM mocks (matchMedia, IntersectionObserver)
- **`test-utils.tsx`** - Provides `renderWithProviders()` to wrap components in React Query provider
- **`fixtures/billing-mocks.ts`** - Mock data factories for subscriptions, invoices, plans
- **`mocks/handlers.ts`** - MSW handlers for mocking API endpoints
- **`__tests__/test-utils.ts`** - Billing-specific utilities like `renderBillingComponent()`

## Testing Patterns

### Pattern 1: Testing Component Rendering

Test that components render correctly with expected content.

```typescript
import { render, screen } from '@/test-utils';
import CurrentPlan from './CurrentPlan';
import { mockSubscriptionScenarios } from './__tests__/fixtures/billing-mocks';

test('renders free plan badge', () => {
  const { getByText } = render(<CurrentPlan />);
  expect(getByText(/free/i)).toBeInTheDocument();
});

test('displays pro plan details', () => {
  render(<CurrentPlan subscription={mockSubscriptionScenarios.activePro} />);

  expect(screen.getByText(/pro/i)).toBeInTheDocument();
  expect(screen.getByText(/\$29/i)).toBeInTheDocument();
});
```

**Key Points:**
- Use semantic queries (`getByText`, `getByRole`, `getByLabelText`)
- `screen` is a globally available query object
- Use regex flags like `/i` for case-insensitive matching

### Pattern 2: Testing User Interactions

Test user actions like clicks, form inputs, and keyboard navigation.

```typescript
import { render, screen } from '@/test-utils';
import userEvent from '@testing-library/user-event';
import AvailablePlans from './AvailablePlans';

test('clicking upgrade button triggers checkout', async () => {
  const user = userEvent.setup();
  const mockCheckout = vi.fn();

  render(<AvailablePlans onCheckout={mockCheckout} />);

  const upgradeButton = screen.getByRole('button', { name: /upgrade to pro/i });
  await user.click(upgradeButton);

  expect(mockCheckout).toHaveBeenCalledWith('pro', 'monthly');
});

test('typing in search input filters plans', async () => {
  const user = userEvent.setup();
  render(<PlanSelector />);

  const searchInput = screen.getByRole('textbox', { name: /search plans/i });
  await user.type(searchInput, 'enterprise');

  expect(screen.getByText(/enterprise plan/i)).toBeVisible();
  expect(screen.queryByText(/free plan/i)).not.toBeInTheDocument();
});
```

**Key Points:**
- Always use `userEvent.setup()` before interactions
- User interactions are async - use `await`
- Use `getByRole` for accessible queries
- Use `queryBy` for elements that might not exist

### Pattern 3: Mocking API Hooks

Mock React Query hooks to control component data without real API calls.

```typescript
import { vi } from 'vitest';
import * as billingHooks from '../hooks/use-billing-api';
import { mockSubscriptionScenarios } from './__tests__/fixtures/billing-mocks';

test('displays loading spinner while fetching subscription', () => {
  vi.spyOn(billingHooks, 'useSubscription').mockReturnValue({
    data: null,
    isLoading: true,
    error: null,
    refetch: vi.fn(),
  });

  render(<CurrentPlan />);
  expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
});

test('shows error message when subscription fetch fails', () => {
  vi.spyOn(billingHooks, 'useSubscription').mockReturnValue({
    data: null,
    isLoading: false,
    error: new Error('Network error'),
    refetch: vi.fn(),
  });

  render(<CurrentPlan />);
  expect(screen.getByText(/failed to load subscription/i)).toBeInTheDocument();
});
```

**Key Points:**
- Use `vi.spyOn()` to mock hook return values
- Mock the entire return object (data, isLoading, error, etc.)
- Restore mocks with `vi.restoreAllMocks()` in `afterEach()`

### Pattern 4: Using Mock Factories

Use mock data factories to create test data with sensible defaults.

```typescript
import {
  createMockSubscription,
  createMockInvoice,
  mockSubscriptionScenarios
} from './__tests__/fixtures/billing-mocks';

test('renders custom subscription data', () => {
  const customSub = createMockSubscription({
    tier: 'enterprise',
    status: 'active',
    billingInterval: 'yearly',
  });

  render(<CurrentPlan subscription={customSub} />);
  expect(screen.getByText(/enterprise/i)).toBeInTheDocument();
});

test('renders preset scenario for past due subscription', () => {
  render(<CurrentPlan subscription={mockSubscriptionScenarios.pastDue} />);
  expect(screen.getByText(/payment failed/i)).toBeInTheDocument();
});
```

**Available Mock Factories:**
- `createMockSubscription(overrides)` - Custom subscription data
- `createMockInvoice(overrides)` - Custom invoice data
- `mockSubscriptionScenarios` - Preset scenarios (free, activePro, pastDue, canceled, etc.)
- `mockInvoiceScenarios` - Preset invoice scenarios (paid, pending, failed, history)
- `mockPlans` - Plan pricing data (free, pro, enterprise)

### Pattern 5: Testing Loading and Error States

Test how components behave during async operations.

```typescript
import { renderBillingComponent } from './__tests__/test-utils';
import { mockSubscriptionScenarios } from './__tests__/fixtures/billing-mocks';

test('shows loading state initially', () => {
  // Component starts loading (no pre-populated data)
  render(<BillingPage />);
  expect(screen.getByText(/loading/i)).toBeInTheDocument();
});

test('shows error state when API fails', async () => {
  // Mock API to return error
  server.use(
    http.get('/api/billing/subscription', () => {
      return HttpResponse.json(
        { error: 'INTERNAL_SERVER_ERROR', message: 'Server error' },
        { status: 500 }
      );
    })
  );

  render(<BillingPage />);
  await waitFor(() => {
    expect(screen.getByText(/failed to load/i)).toBeInTheDocument();
  });
});

test('shows success state when data loads', () => {
  // Pre-populate QueryClient with data (skips loading)
  renderBillingComponent(<BillingPage />, {
    subscription: mockSubscriptionScenarios.activePro,
  });

  expect(screen.getByText(/pro plan/i)).toBeInTheDocument();
});
```

**Key Points:**
- Use `waitFor()` for async state changes
- Use `renderBillingComponent()` to skip loading states
- Use MSW `server.use()` to override API responses for error scenarios

### Pattern 6: Testing with Pre-populated QueryClient

Skip loading states by pre-populating the React Query cache.

```typescript
import { renderBillingComponent } from './__tests__/test-utils';
import { mockSubscriptionScenarios, mockInvoiceScenarios } from './__tests__/fixtures/billing-mocks';

test('renders billing page with active subscription', () => {
  renderBillingComponent(<BillingPage />, {
    subscription: mockSubscriptionScenarios.activePro,
    invoices: mockInvoiceScenarios.history,
  });

  // Component renders immediately with data (no loading state)
  expect(screen.getByText(/pro plan/i)).toBeInTheDocument();
  expect(screen.getByText(/invoice history/i)).toBeInTheDocument();
});

test('renders with multiple data sources', () => {
  renderBillingComponent(<BillingPage />, {
    subscription: mockSubscriptionScenarios.activePro,
    invoices: mockInvoiceScenarios.history,
    plans: mockPlans,
  });

  expect(screen.getByText(/current plan: pro/i)).toBeInTheDocument();
  expect(screen.getAllByRole('row')).toHaveLength(3); // 3 invoices
});
```

**Key Points:**
- `renderBillingComponent(ui, mockData)` pre-populates the cache
- Skips loading states for faster, more predictable tests
- Supports `subscription`, `invoices`, and `plans` data

### Pattern 7: Testing Conditional Rendering

Test components that render differently based on props or state.

```typescript
import { render, screen } from '@/test-utils';
import { mockSubscriptionScenarios } from './__tests__/fixtures/billing-mocks';

test('shows upgrade button for free tier', () => {
  render(<CurrentPlan subscription={mockSubscriptionScenarios.free} />);
  expect(screen.getByRole('button', { name: /upgrade/i })).toBeInTheDocument();
});

test('shows manage button for paid tier', () => {
  render(<CurrentPlan subscription={mockSubscriptionScenarios.activePro} />);
  expect(screen.getByRole('button', { name: /manage/i })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /upgrade/i })).not.toBeInTheDocument();
});

test('shows cancellation warning when scheduled for cancellation', () => {
  render(<CurrentPlan subscription={mockSubscriptionScenarios.canceledPro} />);
  expect(screen.getByText(/will cancel on/i)).toBeInTheDocument();
});

test('shows past due warning for failed payments', () => {
  render(<CurrentPlan subscription={mockSubscriptionScenarios.pastDue} />);
  expect(screen.getByRole('alert')).toHaveTextContent(/payment failed/i);
});
```

**Key Points:**
- Use preset scenarios for common subscription states
- Use `queryBy` to assert elements don't exist
- Use `getByRole('alert')` for accessibility warnings

## Best Practices

### 1. Use Semantic Queries (Accessibility First)

Prefer queries that match how users interact with your app:

```typescript
// Good - Accessible queries
screen.getByRole('button', { name: /submit/i })
screen.getByLabelText('Email address')
screen.getByText('Welcome back')
screen.getByPlaceholderText('Enter your email')

// Avoid - Implementation details
screen.getByTestId('submit-button')
screen.getByClassName('btn-primary')
```

**Query Priority:**
1. `getByRole` - Best for interactive elements
2. `getByLabelText` - Best for form fields
3. `getByText` - Best for non-interactive text
4. `getByPlaceholderText` - For inputs without labels
5. `getByTestId` - Last resort for hard-to-query elements

### 2. Test User Behavior, Not Implementation

Focus on what users see and do, not how the component works internally.

```typescript
// Good - Tests user behavior
test('user can upgrade to pro plan', async () => {
  const user = userEvent.setup();
  render(<BillingPage />);

  await user.click(screen.getByRole('button', { name: /upgrade to pro/i }));
  expect(screen.getByText(/subscription upgraded/i)).toBeInTheDocument();
});

// Avoid - Tests implementation details
test('clicking upgrade calls upgradeSubscription with correct args', async () => {
  const upgradeSpy = vi.fn();
  render(<BillingPage upgradeSubscription={upgradeSpy} />);

  fireEvent.click(screen.getByTestId('upgrade-button'));
  expect(upgradeSpy).toHaveBeenCalledWith('pro', 'monthly');
});
```

### 3. Mock External Dependencies, Not Internal Functions

Mock API hooks and external services, but avoid mocking component internals.

```typescript
// Good - Mock API hooks
vi.spyOn(billingHooks, 'useSubscription').mockReturnValue({
  data: mockSubscriptionScenarios.activePro,
  isLoading: false,
  error: null,
});

// Avoid - Mocking internal component functions
vi.spyOn(component, 'handleUpgradeClick').mockImplementation(() => {});
```

### 4. Use Fixtures for Consistent Test Data

Reuse mock data factories to ensure consistent, realistic test data.

```typescript
// Good - Use fixtures
import { mockSubscriptionScenarios, createMockInvoice } from './__tests__/fixtures/billing-mocks';

test('renders pro subscription', () => {
  render(<CurrentPlan subscription={mockSubscriptionScenarios.activePro} />);
});

// Avoid - Inline mock data (hard to maintain)
test('renders pro subscription', () => {
  const sub = {
    id: 'sub_123',
    tier: 'pro',
    status: 'active',
    // ... 15 more fields
  };
  render(<CurrentPlan subscription={sub} />);
});
```

### 5. Clean Up Automatically

Cleanup happens automatically after each test - no manual cleanup needed.

```typescript
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// ✅ Already configured in test-setup.ts
afterEach(() => {
  cleanup(); // Unmounts components after each test
});
```

### 6. Use `waitFor` for Async Assertions

When testing async behavior, use `waitFor` to wait for state changes.

```typescript
import { waitFor } from '@testing-library/react';

test('shows success message after upgrade', async () => {
  const user = userEvent.setup();
  render(<BillingPage />);

  await user.click(screen.getByRole('button', { name: /upgrade/i }));

  await waitFor(() => {
    expect(screen.getByText(/upgrade successful/i)).toBeInTheDocument();
  });
});
```

### 7. Test Edge Cases and Error States

Don't just test the happy path - test error states, edge cases, and loading states.

```typescript
test('handles empty invoice history', () => {
  renderBillingComponent(<InvoiceHistory />, { invoices: [] });
  expect(screen.getByText(/no invoices found/i)).toBeInTheDocument();
});

test('handles subscription fetch error', async () => {
  server.use(
    http.get('/api/billing/subscription', () => {
      return HttpResponse.json(
        { error: 'INTERNAL_SERVER_ERROR' },
        { status: 500 }
      );
    })
  );

  render(<BillingPage />);
  await waitFor(() => {
    expect(screen.getByText(/failed to load/i)).toBeInTheDocument();
  });
});
```

### 8. Use Descriptive Test Names

Write test names that describe the expected behavior, not the implementation.

```typescript
// Good - Describes user behavior
test('shows upgrade button for free tier users', () => {});
test('displays payment failure warning for past due subscriptions', () => {});

// Avoid - Describes implementation
test('renders UpgradeButton component when tier is free', () => {});
test('sets isPastDue to true when status is past_due', () => {});
```

## Available Mock Data

### Mock Factories

Located in `client/src/app/features/billing/__tests__/fixtures/billing-mocks.ts`:

```typescript
// Factory functions (create custom data)
createMockSubscription(overrides?: Partial<Subscription>)
createMockInvoice(overrides?: Partial<Invoice>)

// Example usage
const customSub = createMockSubscription({
  tier: 'enterprise',
  status: 'active',
  billingInterval: 'yearly',
});
```

### Preset Subscription Scenarios

Pre-configured subscriptions for common test cases:

```typescript
import { mockSubscriptionScenarios } from './__tests__/fixtures/billing-mocks';

mockSubscriptionScenarios.free              // Free tier user (no Stripe)
mockSubscriptionScenarios.activePro         // Active Pro (monthly)
mockSubscriptionScenarios.activeProYearly   // Active Pro (yearly)
mockSubscriptionScenarios.canceledPro       // Scheduled for cancellation
mockSubscriptionScenarios.pastDue           // Payment failed
mockSubscriptionScenarios.canceled          // Fully canceled
mockSubscriptionScenarios.trialing          // Trial period
mockSubscriptionScenarios.activeEnterprise  // Enterprise (monthly)
mockSubscriptionScenarios.scheduledDowngradeToFree  // Scheduled downgrade
mockSubscriptionScenarios.scheduledIntervalChange   // Changing billing interval
```

### Preset Invoice Scenarios

Pre-configured invoices for common test cases:

```typescript
import { mockInvoiceScenarios } from './__tests__/fixtures/billing-mocks';

mockInvoiceScenarios.paid      // Single paid invoice
mockInvoiceScenarios.pending   // Pending payment
mockInvoiceScenarios.failed    // Failed payment
mockInvoiceScenarios.history   // Array of 3 invoices
```

### Mock Plans

Pricing plan data:

```typescript
import { mockPlans } from './__tests__/fixtures/billing-mocks';

mockPlans.free        // Free plan ($0/month)
mockPlans.pro         // Pro plan ($29/month)
mockPlans.enterprise  // Enterprise plan ($99/month)
```

## Utilities

### Global Test Utilities

Located in `client/test-utils.tsx`:

#### `renderWithProviders(ui, options)`

Renders a component wrapped in React Query provider.

```typescript
import { render } from '@/test-utils';

const { getByText, queryClient } = render(<MyComponent />);

// With custom QueryClient
const customClient = new QueryClient({ /* custom config */ });
render(<MyComponent />, { queryClient: customClient });
```

**Returns:**
- All React Testing Library queries (`getByText`, `getByRole`, etc.)
- `queryClient` - The QueryClient instance used

### Billing-Specific Test Utilities

Located in `client/src/app/features/billing/__tests__/test-utils.ts`:

#### `createMockQueryClient(mockData)`

Creates a QueryClient with billing data pre-populated in the cache.

```typescript
import { createMockQueryClient } from './__tests__/test-utils';

const queryClient = createMockQueryClient({
  subscription: mockSubscriptionScenarios.activePro,
  invoices: mockInvoiceScenarios.history,
  plans: mockPlans,
});

// Use with renderWithProviders
render(<BillingPage />, { queryClient });
```

**Parameters:**
- `mockData.subscription` - Pre-populate subscription data
- `mockData.invoices` - Pre-populate invoice history
- `mockData.plans` - Pre-populate pricing plans

#### `renderBillingComponent(ui, mockData)`

Convenience wrapper that combines `createMockQueryClient` + `renderWithProviders`.

```typescript
import { renderBillingComponent } from './__tests__/test-utils';

// Skip loading states by pre-populating data
const { getByText } = renderBillingComponent(<BillingPage />, {
  subscription: mockSubscriptionScenarios.activePro,
  invoices: mockInvoiceScenarios.history,
});

expect(getByText(/pro plan/i)).toBeInTheDocument();
```

**When to use:**
- Testing components with data already loaded (skip loading state)
- Testing specific subscription scenarios
- Faster tests (no waiting for API mocks)

### MSW API Handlers

Located in `client/src/app/features/billing/__tests__/mocks/handlers.ts`:

Mock HTTP handlers for billing API endpoints:

```typescript
import { server } from '@/test-utils/server';
import { http, HttpResponse } from 'msw';
import { billingErrorHandlers } from './__tests__/mocks/handlers';

// Override subscription response for specific test
test('handles subscription not found', async () => {
  server.use(billingErrorHandlers.noSubscription);

  render(<BillingPage />);
  await waitFor(() => {
    expect(screen.getByText(/no subscription found/i)).toBeInTheDocument();
  });
});

// Custom one-off override
test('handles custom error scenario', async () => {
  server.use(
    http.get('/api/billing/subscription', () => {
      return HttpResponse.json(
        { error: 'CUSTOM_ERROR', message: 'Custom error message' },
        { status: 400 }
      );
    })
  );

  render(<BillingPage />);
  // ... assertions
});
```

**Available Error Handlers:**
- `billingErrorHandlers.noSubscription` - 404 subscription not found
- `billingErrorHandlers.activeSubscriptionExists` - 400 duplicate subscription
- `billingErrorHandlers.samePlan` - 400 already on this plan
- `billingErrorHandlers.unauthorized` - 401 authentication required
- `billingErrorHandlers.serverError` - 500 internal server error

## Debugging Tips

### 1. Use `screen.debug()`

Print the current DOM state to the console:

```typescript
test('debugging example', () => {
  render(<BillingPage />);

  screen.debug(); // Prints entire DOM
  screen.debug(screen.getByRole('button')); // Prints specific element
});
```

### 2. Use `logRoles()`

Find available roles for querying:

```typescript
import { logRoles } from '@testing-library/react';

test('find available roles', () => {
  const { container } = render(<BillingPage />);
  logRoles(container); // Prints all roles and accessible names
});
```

### 3. Use Vitest UI

Run tests in interactive UI mode:

```bash
npm run test:frontend:ui
```

Browse to `http://localhost:51204/__vitest__/` to see:
- Test results with interactive filtering
- Component render tree
- Console logs and errors
- Test execution timeline

### 4. Common Test Failures

**"Unable to find element"**
- Use `screen.debug()` to see what's actually rendered
- Check if element is hidden (use `queryBy` to verify it doesn't exist)
- Wait for async rendering with `await waitFor()`

**"Expected element to be in document"**
- Element might be rendered asynchronously (use `await waitFor()`)
- Element might be conditionally rendered (check component logic)

**"Type error: Cannot read property of undefined"**
- Mock data might be missing required fields
- Use factories like `createMockSubscription()` to get defaults

**"Query failed: multiple elements found"**
- Use `getAllBy` instead of `getBy` for multiple elements
- Add specific query options like `{ name: /specific text/i }`

## Resources

### Official Documentation

- [Vitest Documentation](https://vitest.dev) - Test runner and API reference
- [React Testing Library](https://testing-library.com/react) - Component testing philosophy and API
- [Testing Library Queries](https://testing-library.com/docs/queries/about) - Query types and when to use them
- [User Event](https://testing-library.com/docs/user-event/intro) - Simulating user interactions
- [MSW Documentation](https://mswjs.io) - Mocking HTTP requests

### Testing Guides

- [Common Mistakes with React Testing Library](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
- [Testing Implementation Details](https://kentcdodds.com/blog/testing-implementation-details)
- [Vitest UI Guide](https://vitest.dev/guide/ui.html)

### Project-Specific

- [Architecture Documentation](../../docs/ARCHITECTURE.md)
- [Design Patterns](../../docs/DESIGN_PATTERNS.md)
- [Contributing Guide](../../docs/CONTRIBUTING.md)

---

**Need help?** Check existing tests in `client/src/app/features/billing/__tests__/` for real-world examples.
