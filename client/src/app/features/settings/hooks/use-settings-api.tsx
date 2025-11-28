import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/shared/lib/queryClient';
import { useToast } from '@/shared/hooks/use-toast';

interface UpdateProfileData {
  firstName?: string;
  lastName?: string;
  locale?: 'en' | 'de';
}

interface UpdateProfileResponse {
  message: string;
  user: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    locale: 'en' | 'de';
    profileImageUrl: string | null;
  };
}

/**
 * Update user profile (firstName, lastName, locale)
 * PATCH /api/user/profile
 */
export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: UpdateProfileData) => {
      const res = await apiRequest('PATCH', '/api/user/profile', data);

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to update profile');
      }

      return (await res.json()) as UpdateProfileResponse;
    },
    onSuccess: (data) => {
      // Invalidate user query to refresh data
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      toast({
        title: 'Success',
        description: data.message,
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

/**
 * Delete user account
 * DELETE /api/user/account
 */
export function useDeleteAccount() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async () => {
      const res = await apiRequest('DELETE', '/api/user/account', undefined);

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to delete account');
      }

      return res.json();
    },
    onSuccess: () => {
      toast({
        title: 'Account Deleted',
        description: 'Your account has been permanently deleted.',
      });
      // Redirect to home page after deletion
      window.location.href = '/';
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

/**
 * Change user password
 * POST /api/user/change-password
 */
export function useChangePassword() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: ChangePasswordData) => {
      const res = await apiRequest('POST', '/api/user/change-password', data);

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to change password');
      }

      return res.json();
    },
    onSuccess: () => {
      toast({
        title: 'Success',
        description: 'Password changed successfully',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}
