import { useQuery } from '@tanstack/react-query';

/**
 * Checkout Session Status Response
 */
interface CheckoutSessionStatus {
  status: 'pending' | 'processing' | 'complete';
  message: string;
  subscription?: {
    tier: string;
    status: string;
    billingInterval: string | null;
  };
}

/**
 * Hook to poll checkout session status with intelligent polling
 *
 * Polling strategy:
 * - Poll every 2 seconds while status is 'pending' or 'processing'
 * - Stop polling when status is 'complete'
 * - Single source of truth: Stripe checkout session
 * - Backend validates webhook has synced subscription
 *
 * Benefits over client-side polling:
 * - No race conditions
 * - Stops immediately when complete (no unnecessary requests)
 * - Backend validates against Stripe (reliable)
 * - Works even if webhook is delayed
 *
 * Usage:
 * ```tsx
 * const { data, isLoading } = useCheckoutSession(sessionId);
 *
 * if (data?.status === 'complete') {
 *   // Subscription synced!
 * }
 * ```
 */
export function useCheckoutSession(sessionId: string | null) {
  return useQuery<CheckoutSessionStatus>({
    queryKey: ['checkout-session', sessionId],
    queryFn: async () => {
      if (!sessionId) {
        throw new Error('No session ID provided');
      }

      const response = await fetch(`/api/billing/checkout-session/${sessionId}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch checkout session status');
      }

      const result = await response.json();
      return result;
    },
    enabled: !!sessionId,
    refetchInterval: (query) => {
      // Intelligent polling: Only poll if not complete
      if (!query.state.data) return 2000; // Initial state: poll every 2s
      if (query.state.data.status === 'pending' || query.state.data.status === 'processing') {
        return 2000; // Keep polling every 2s
      }
      return false; // Stop polling when complete
    },
    refetchOnWindowFocus: false,
    staleTime: 0, // Always fresh
  });
}
