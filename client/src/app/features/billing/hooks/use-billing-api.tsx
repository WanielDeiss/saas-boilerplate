import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/shared/lib/queryClient';
import { useToast } from '@/shared/hooks/use-toast';

interface CheckoutSessionResponse {
  sessionId: string;
  url: string;
}

interface PortalSessionResponse {
  url: string;
}

interface Invoice {
  id: string;
  amount: number;
  currency: string;
  status: string;
  created: Date;
  pdfUrl: string;
  hostedUrl: string;
}

/**
 * Get current subscription
 */
export function useSubscription() {
  return useQuery({
    queryKey: ['/api/billing/subscription'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/billing/subscription', undefined);
      if (!res.ok) {
        if (res.status === 404) {
          return null; // No subscription found
        }
        throw new Error('Failed to fetch subscription');
      }
      const data = await res.json();
      return data.data;
    },
    retry: false,
  });
}

/**
 * Create checkout session
 */
export function useCreateCheckoutSession() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (params: {
      priceId?: string;
      tier?: 'pro' | 'ultra';
      billingInterval?: 'monthly' | 'yearly';
      trialPeriodDays?: number;
      successUrl?: string;
      cancelUrl?: string;
    }) => {
      const res = await apiRequest('POST', '/api/billing/checkout', {
        priceId: params.priceId,
        tier: params.tier,
        billingInterval: params.billingInterval,
        successUrl: params.successUrl || `${window.location.origin}/billing?success=true`,
        cancelUrl: params.cancelUrl || `${window.location.origin}/billing?canceled=true`,
        trialPeriodDays: params.trialPeriodDays,
      });

      if (!res.ok) {
        const error = await res.json();

        // Special handling for duplicate subscription error
        if (error.error === 'ACTIVE_SUBSCRIPTION_EXISTS') {
          throw new Error(`You already have an active ${error.currentTier} subscription. Please upgrade or downgrade from your billing settings instead.`);
        }

        throw new Error(error.message || 'Failed to create checkout session');
      }

      const data = await res.json();
      return data.data as CheckoutSessionResponse;
    },
    onSuccess: (data) => {
      // Redirect to Stripe checkout
      window.location.href = data.url;
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create checkout session',
        variant: 'destructive',
      });
    },
  });
}

/**
 * Create customer portal session
 */
export function useCreatePortalSession() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async () => {
      const res = await apiRequest('GET', '/api/billing/portal', undefined);

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to create portal session');
      }

      const data = await res.json();
      return data.data as PortalSessionResponse;
    },
    onSuccess: (data) => {
      // Redirect to Stripe customer portal
      window.location.href = data.url;
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to open billing portal',
        variant: 'destructive',
      });
    },
  });
}

/**
 * Create subscription update portal session (for plan changes)
 */
export function useCreateSubscriptionUpdateSession() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async () => {
      const res = await apiRequest('GET', '/api/billing/portal/subscription-update', undefined);

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to create subscription update session');
      }

      const data = await res.json();
      return data.data as PortalSessionResponse;
    },
    onSuccess: (data) => {
      // Redirect to Stripe subscription update page
      window.location.href = data.url;
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to open plan change portal',
        variant: 'destructive',
      });
    },
  });
}

/**
 * Cancel subscription
 */
export function useCancelSubscription() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (cancelAtPeriodEnd: boolean = true) => {
      const res = await apiRequest('POST', '/api/billing/cancel', {
        cancelAtPeriodEnd,
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to cancel subscription');
      }

      return await res.json();
    },
    onSuccess: (_, cancelAtPeriodEnd) => {
      queryClient.invalidateQueries({ queryKey: ['/api/billing/subscription'] });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });

      toast({
        title: 'Success',
        description: cancelAtPeriodEnd
          ? 'Your subscription will be canceled at the end of the billing period'
          : 'Your subscription has been resumed',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update subscription',
        variant: 'destructive',
      });
    },
  });
}

/**
 * Get invoice history
 */
export function useInvoices() {
  return useQuery<Invoice[]>({
    queryKey: ['/api/billing/invoices'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/billing/invoices', undefined);

      if (!res.ok) {
        throw new Error('Failed to fetch invoices');
      }

      const data = await res.json();
      return data.data;
    },
  });
}

/**
 * Get pricing information from Stripe
 */
export function usePrices() {
  return useQuery({
    queryKey: ['/api/billing/prices'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/billing/prices', undefined);

      if (!res.ok) {
        throw new Error('Failed to fetch prices');
      }

      const data = await res.json();
      return data.data as {
        free: {
          price: number;
          description: string;
          features: string[];
          limits: { apiCalls: number; storage: number };
        };
        pro: {
          priceMonthly: number;
          priceYearly: number;
          priceIdMonthly: string | null;
          priceIdYearly: string | null;
          currency: string;
          description: string;
          features: string[];
          limits: { apiCalls: number; storage: number };
          savingsPercent?: number;
        };
        ultra: {
          priceMonthly: number;
          priceYearly: number;
          priceIdMonthly: string | null;
          priceIdYearly: string | null;
          currency: string;
          description: string;
          features: string[];
          limits: { apiCalls: number; storage: number };
        };
      };
    },
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });
}

/**
 * MVP: Simple subscription upgrade (Stripe handles proration)
 */
export function useUpgradeSubscription() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (params: {
      tier: 'pro' | 'ultra';
      billingInterval: 'monthly' | 'yearly';
    }) => {
      const res = await apiRequest('POST', '/api/billing/update-plan', params);

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to upgrade subscription');
      }

      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/billing/subscription'] });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });

      toast({
        title: 'Upgrade Successful',
        description: data.message || 'Your subscription has been upgraded. Stripe has applied proration automatically.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to upgrade subscription',
        variant: 'destructive',
      });
    },
  });
}
