import { QueryClient } from '@tanstack/react-query';
import { renderWithProviders } from '@/test-utils';
import type { Subscription } from '@shared/schema';
import type { Invoice } from './fixtures/billing-mocks';

/**
 * Mock data that can be pre-populated in QueryClient cache
 */
interface MockBillingData {
  subscription?: Subscription | null;
  invoices?: Invoice[];
  plans?: any[];
}

/**
 * Create a QueryClient with mock billing data pre-populated in the cache
 *
 * This allows components to render with data already available, avoiding
 * loading states and making tests more predictable.
 *
 * @param mockData - Optional mock data to pre-populate in the cache
 * @returns QueryClient configured for testing with optional pre-populated data
 *
 * @example
 * ```ts
 * const queryClient = createMockQueryClient({
 *   subscription: mockSubscriptionScenarios.activePro,
 *   invoices: mockInvoiceScenarios.history,
 * });
 * ```
 */
export const createMockQueryClient = (mockData?: MockBillingData) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: Infinity, // Prevent refetching during tests
      },
      mutations: {
        retry: false,
      },
    },
  });

  // Pre-populate cache if mock data provided
  if (mockData?.subscription !== undefined) {
    queryClient.setQueryData(['/api/billing/subscription'], mockData.subscription);
  }
  if (mockData?.invoices !== undefined) {
    queryClient.setQueryData(['/api/billing/invoices'], mockData.invoices);
  }
  if (mockData?.plans !== undefined) {
    queryClient.setQueryData(['/api/billing/plans'], mockData.plans);
  }

  return queryClient;
};

/**
 * Render a billing component with mocked data pre-populated
 *
 * This is a convenience wrapper around renderWithProviders that creates
 * a QueryClient with pre-populated billing data.
 *
 * @param ui - React component to render
 * @param mockData - Optional mock data to pre-populate in the cache
 * @returns Render result with queryClient included
 *
 * @example
 * ```ts
 * const { getByText } = renderBillingComponent(
 *   <BillingPage />,
 *   { subscription: mockSubscriptionScenarios.activePro }
 * );
 * ```
 */
export const renderBillingComponent = (
  ui: React.ReactElement,
  mockData?: MockBillingData
) => {
  const queryClient = createMockQueryClient(mockData);
  return renderWithProviders(ui, { queryClient });
};
