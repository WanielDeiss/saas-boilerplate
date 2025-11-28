// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useUpdateProfile, useDeleteAccount, useChangePassword } from '../hooks/use-settings-api';
import * as queryClient from '@/shared/lib/queryClient';

// Mock apiRequest
vi.mock('@/shared/lib/queryClient', () => ({
  apiRequest: vi.fn(),
}));

// Mock useToast
const mockToast = vi.fn();
vi.mock('@/shared/hooks/use-toast', () => ({
  useToast: () => ({ toast: mockToast }),
}));

const createWrapper = () => {
  const testQueryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={testQueryClient}>
      {children}
    </QueryClientProvider>
  );
};

describe('useUpdateProfile', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should update profile successfully', async () => {
    const mockResponse = {
      ok: true,
      json: async () => ({
        message: 'Profile updated successfully',
        user: { id: '1', firstName: 'John', lastName: 'Doe', locale: 'en' },
      }),
    };
    vi.mocked(queryClient.apiRequest).mockResolvedValueOnce(mockResponse as Response);

    const { result } = renderHook(() => useUpdateProfile(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ firstName: 'John', lastName: 'Doe' });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(queryClient.apiRequest).toHaveBeenCalledWith('PATCH', '/api/user/profile', {
      firstName: 'John',
      lastName: 'Doe',
    });
    expect(mockToast).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Success',
      })
    );
  });

  it('should handle update profile error', async () => {
    const mockResponse = {
      ok: false,
      json: async () => ({ message: 'Validation error' }),
    };
    vi.mocked(queryClient.apiRequest).mockResolvedValueOnce(mockResponse as Response);

    const { result } = renderHook(() => useUpdateProfile(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ firstName: '' });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(mockToast).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Error',
        variant: 'destructive',
      })
    );
  });
});

describe('useDeleteAccount', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock window.location
    Object.defineProperty(window, 'location', {
      value: { href: '' },
      writable: true,
    });
  });

  it('should delete account and redirect', async () => {
    const mockResponse = {
      ok: true,
      json: async () => ({ message: 'Account deleted successfully' }),
    };
    vi.mocked(queryClient.apiRequest).mockResolvedValueOnce(mockResponse as Response);

    const { result } = renderHook(() => useDeleteAccount(), {
      wrapper: createWrapper(),
    });

    result.current.mutate();

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(queryClient.apiRequest).toHaveBeenCalledWith('DELETE', '/api/user/account', undefined);
    expect(window.location.href).toBe('/');
  });
});

describe('useChangePassword', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should change password successfully', async () => {
    const mockResponse = {
      ok: true,
      json: async () => ({ message: 'Password changed successfully' }),
    };
    vi.mocked(queryClient.apiRequest).mockResolvedValueOnce(mockResponse as Response);

    const { result } = renderHook(() => useChangePassword(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      currentPassword: 'oldpass123',
      newPassword: 'newpass123',
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(queryClient.apiRequest).toHaveBeenCalledWith('POST', '/api/user/change-password', {
      currentPassword: 'oldpass123',
      newPassword: 'newpass123',
    });
    expect(mockToast).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Success',
        description: 'Password changed successfully',
      })
    );
  });

  it('should handle wrong current password error', async () => {
    const mockResponse = {
      ok: false,
      json: async () => ({ message: 'Current password is incorrect' }),
    };
    vi.mocked(queryClient.apiRequest).mockResolvedValueOnce(mockResponse as Response);

    const { result } = renderHook(() => useChangePassword(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      currentPassword: 'wrongpass',
      newPassword: 'newpass123',
    });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(mockToast).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Error',
        description: 'Current password is incorrect',
        variant: 'destructive',
      })
    );
  });
});
