import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response } from 'express';
import * as handlers from '../user.handlers';
import { storage } from '../../../shared/storage';
import bcrypt from 'bcryptjs';
import type { AuthRequest } from '../../auth/auth.types';

// Mock storage
vi.mock('../../../shared/storage', () => ({
  storage: {
    getUser: vi.fn(),
    updateUser: vi.fn(),
  },
}));

// Mock bcrypt
vi.mock('bcryptjs', () => ({
  default: {
    compare: vi.fn(),
    hash: vi.fn(),
  },
}));

describe('changePassword handler', () => {
  let mockReq: Partial<AuthRequest>;
  let mockRes: Partial<Response>;

  beforeEach(() => {
    vi.clearAllMocks();

    mockReq = {
      userId: 'user-123',
      body: {
        currentPassword: 'oldpassword123',
        newPassword: 'newpassword123',
      },
    };

    mockRes = {
      json: vi.fn(),
    };
  });

  it('should change password successfully', async () => {
    const mockUser = {
      id: 'user-123',
      email: 'test@example.com',
      password: 'hashed_old_password',
    };

    vi.mocked(storage.getUser).mockResolvedValueOnce(mockUser as any);
    vi.mocked(bcrypt.compare).mockResolvedValueOnce(true as never);
    vi.mocked(bcrypt.hash).mockResolvedValueOnce('hashed_new_password' as never);
    vi.mocked(storage.updateUser).mockResolvedValueOnce(mockUser as any);

    await handlers.changePassword(mockReq as AuthRequest, mockRes as Response);

    expect(storage.getUser).toHaveBeenCalledWith('user-123');
    expect(bcrypt.compare).toHaveBeenCalledWith('oldpassword123', 'hashed_old_password');
    expect(bcrypt.hash).toHaveBeenCalledWith('newpassword123', 12);
    expect(storage.updateUser).toHaveBeenCalledWith('user-123', {
      password: 'hashed_new_password',
    });
    expect(mockRes.json).toHaveBeenCalledWith({
      message: 'Password changed successfully',
    });
  });

  it('should reject wrong current password', async () => {
    const mockUser = {
      id: 'user-123',
      email: 'test@example.com',
      password: 'hashed_old_password',
    };

    vi.mocked(storage.getUser).mockResolvedValueOnce(mockUser as any);
    vi.mocked(bcrypt.compare).mockResolvedValueOnce(false as never);

    await expect(
      handlers.changePassword(mockReq as AuthRequest, mockRes as Response)
    ).rejects.toThrow('Current password is incorrect');
  });

  it('should reject OAuth users without password', async () => {
    const mockUser = {
      id: 'user-123',
      email: 'test@example.com',
      password: null, // OAuth user
    };

    vi.mocked(storage.getUser).mockResolvedValueOnce(mockUser as any);

    await expect(
      handlers.changePassword(mockReq as AuthRequest, mockRes as Response)
    ).rejects.toThrow('Password change not available for OAuth users');
  });

  it('should reject same password', async () => {
    mockReq.body = {
      currentPassword: 'samepassword123',
      newPassword: 'samepassword123',
    };

    const mockUser = {
      id: 'user-123',
      email: 'test@example.com',
      password: 'hashed_password',
    };

    vi.mocked(storage.getUser).mockResolvedValueOnce(mockUser as any);
    vi.mocked(bcrypt.compare).mockResolvedValueOnce(true as never);

    await expect(
      handlers.changePassword(mockReq as AuthRequest, mockRes as Response)
    ).rejects.toThrow('New password must be different from current password');
  });

  it('should reject unauthenticated requests', async () => {
    mockReq.userId = undefined;

    await expect(
      handlers.changePassword(mockReq as AuthRequest, mockRes as Response)
    ).rejects.toThrow();
  });
});
