import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/shared/lib/queryClient';

// Types
export interface AdminStats {
  totalUsers: number;
  totalSubscriptions: number;
  activeSubscriptions: number;
  totalRevenue: number;
  usersThisMonth: number;
  subscriptionsThisMonth: number;
}

export interface User {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  role: 'user' | 'admin';
  emailVerified: boolean;
  createdAt: string;
  subscription: Subscription | null;
}

export interface Subscription {
  id: string;
  userId: string;
  tier: 'free' | 'pro' | 'ultra';
  status: 'active' | 'canceled' | 'past_due' | 'unpaid' | 'trialing';
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
  user?: User;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UsageAnalytics {
  totalUsage: number;
  usageByMetric: { metric: string; total: number }[];
  topUsers: { userId: string; userName: string; total: number }[];
}

// Admin Stats Hook
export function useAdminStats() {
  return useQuery<AdminStats>({
    queryKey: ['/api/admin/stats'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/admin/stats', undefined);
      return res.json();
    },
  });
}

// List Users Hook
export function useListUsers(params: {
  page: number;
  limit: number;
  search?: string;
  role?: 'user' | 'admin';
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}) {
  const queryString = new URLSearchParams(
    Object.entries(params)
      .filter(([_, v]) => v !== undefined)
      .map(([k, v]) => [k, String(v)])
  ).toString();

  return useQuery<PaginatedResult<User>>({
    queryKey: ['/api/admin/users', params],
    queryFn: async () => {
      const res = await apiRequest('GET', `/api/admin/users?${queryString}`, undefined);
      return res.json();
    },
    placeholderData: (previousData) => previousData, // Keep old data visible while fetching new data
    staleTime: 30 * 1000, // Cache for 30 seconds
  });
}

// Get Single User Hook
export function useGetUser(id: string) {
  return useQuery<User>({
    queryKey: ['/api/admin/users', id],
    queryFn: async () => {
      const res = await apiRequest('GET', `/api/admin/users/${id}`, undefined);
      return res.json();
    },
    enabled: !!id,
  });
}

// Create User Hook
export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
      role: 'user' | 'admin';
      emailVerified: boolean;
    }) => {
      const res = await apiRequest('POST', '/api/admin/users', data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
    },
  });
}

// Update User Hook
export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<User> }) => {
      const res = await apiRequest('PATCH', `/api/admin/users/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
    },
  });
}

// Delete User Hook
export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest('DELETE', `/api/admin/users/${id}`, undefined);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
    },
  });
}

// List Subscriptions Hook
export function useListSubscriptions(params: {
  page: number;
  limit: number;
  tier?: 'free' | 'pro' | 'ultra';
  status?: 'active' | 'canceled' | 'past_due' | 'unpaid' | 'trialing';
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}) {
  const queryString = new URLSearchParams(
    Object.entries(params)
      .filter(([_, v]) => v !== undefined)
      .map(([k, v]) => [k, String(v)])
  ).toString();

  return useQuery<PaginatedResult<Subscription>>({
    queryKey: ['/api/admin/subscriptions', params],
    queryFn: async () => {
      const res = await apiRequest('GET', `/api/admin/subscriptions?${queryString}`, undefined);
      return res.json();
    },
    placeholderData: (previousData) => previousData, // Keep old data visible while fetching new data
    staleTime: 30 * 1000, // Cache for 30 seconds
  });
}

// Usage Analytics Hook
export function useUsageAnalytics() {
  return useQuery<UsageAnalytics>({
    queryKey: ['/api/admin/usage'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/admin/usage', undefined);
      return res.json();
    },
  });
}

// Create Invitation Hook
export function useCreateInvitation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { email: string; role: 'user' | 'admin' }) => {
      const res = await apiRequest('POST', '/api/invitations/admin', data);
      return res.json();
    },
    onSuccess: () => {
      // Invalidate users list to show pending invitations if needed
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
    },
  });
}
