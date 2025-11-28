import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { Request, Response } from 'express';

// Mock storage before importing handlers
vi.mock('@server/shared/storage', () => ({
  storage: {
    getUserByEmail: vi.fn(),
    replacePasswordResetToken: vi.fn(),
    getPasswordResetToken: vi.fn(),
    getUser: vi.fn(),
    updateUser: vi.fn(),
    deletePasswordResetTokensByUserId: vi.fn(),
  },
}));

// Mock email service
vi.mock('../../email/email.service', () => ({
  emailService: {
    sendPasswordResetEmail: vi.fn(),
  },
}));

describe('Password Reset Token Flow', () => {
  let storage: any;
  let emailService: any;
  let requestPasswordReset: any;
  let resetPassword: any;
  let req: Partial<Request>;
  let res: Partial<Response>;
  let jsonMock: any;
  let statusMock: any;

  const testUser = {
    id: 'user-123',
    email: 'test@example.com',
    firstName: 'Max',
    lastName: 'Mustermann',
    locale: 'de',
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    // Import mocked modules
    const storageModule = await import('@server/shared/storage');
    storage = storageModule.storage;

    const emailModule = await import('../../email/email.service');
    emailService = emailModule.emailService;

    // Import handlers after mocks are set up
    const handlersModule = await import('../auth.handlers');
    requestPasswordReset = handlersModule.requestPasswordReset;
    resetPassword = handlersModule.resetPassword;

    // Setup mock response
    jsonMock = vi.fn();
    statusMock = vi.fn(() => ({ json: jsonMock }));

    res = {
      status: statusMock,
      json: jsonMock,
    };

    req = {
      body: {},
      session: {} as any,
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should send password reset email with valid hex token, not username', async () => {
    // Setup mocks
    storage.getUserByEmail.mockResolvedValue(testUser);
    storage.replacePasswordResetToken.mockResolvedValue(undefined);

    req.body = { email: 'test@example.com' };

    await requestPasswordReset(req as Request, res as Response);

    // Verify email service was called
    expect(emailService.sendPasswordResetEmail).toHaveBeenCalledTimes(1);

    const [email, token, locale] = emailService.sendPasswordResetEmail.mock.calls[0];

    // Email should be correct
    expect(email).toBe('test@example.com');

    // Token should be 64-character hex string, NOT username
    expect(token).toMatch(/^[a-f0-9]{64}$/);
    expect(token).not.toBe('Max');
    expect(token).not.toBe('Mustermann');
    expect(token).not.toBe('test@example.com');
    expect(token).not.toBe('User');

    // Locale should be user's locale
    expect(locale).toBe('de');

    // Verify response
    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('password reset link'),
      })
    );
  });

  it('should store token in database with correct format', async () => {
    storage.getUserByEmail.mockResolvedValue(testUser);
    storage.replacePasswordResetToken.mockResolvedValue(undefined);

    req.body = { email: 'test@example.com' };

    await requestPasswordReset(req as Request, res as Response);

    // Verify token was stored
    expect(storage.replacePasswordResetToken).toHaveBeenCalledTimes(1);
    const [userId, tokenData] = storage.replacePasswordResetToken.mock.calls[0];

    expect(userId).toBe('user-123');
    expect(tokenData.token).toMatch(/^[a-f0-9]{64}$/);
    expect(tokenData.token).not.toBe('Max');
    expect(tokenData.expiresAt).toBeInstanceOf(Date);

    // Token sent via email should match token stored in database
    const emailToken = emailService.sendPasswordResetEmail.mock.calls[0][1];
    expect(emailToken).toBe(tokenData.token);
  });

  it('should allow password reset with the token from email', async () => {
    const validToken = 'a'.repeat(64); // 64-char hex token
    const tokenData = {
      userId: 'user-123',
      token: validToken,
      expiresAt: new Date(Date.now() + 3600000), // 1 hour in future
    };

    storage.getPasswordResetToken.mockResolvedValue(tokenData);
    storage.getUser.mockResolvedValue(testUser);
    storage.updateUser.mockResolvedValue(undefined);
    storage.deletePasswordResetTokensByUserId.mockResolvedValue(undefined);

    req.body = {
      token: validToken,
      password: 'newSecurePassword123!',
    };

    await resetPassword(req as Request, res as Response);

    // Verify success response
    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('success'),
      })
    );

    // Verify password was updated
    expect(storage.updateUser).toHaveBeenCalledWith(
      'user-123',
      expect.objectContaining({
        password: expect.any(String),
      })
    );
  });

  it('should reject password reset with invalid token (username instead of hex)', async () => {
    // Token lookup returns null because "Max" is not a valid token
    storage.getPasswordResetToken.mockResolvedValue(null);

    req.body = {
      token: 'Max', // Username instead of actual token
      password: 'newPassword123!',
    };

    // Should throw NotFoundError
    await expect(resetPassword(req as Request, res as Response)).rejects.toThrow(
      'Invalid or expired reset token'
    );
  });

  it('should reject password reset with any non-hex string', async () => {
    storage.getPasswordResetToken.mockResolvedValue(null);

    req.body = {
      token: 'Mustermann', // Another non-token string
      password: 'newPassword123!',
    };

    await expect(resetPassword(req as Request, res as Response)).rejects.toThrow(
      'Invalid or expired reset token'
    );
  });

  it('should not reveal if user exists for non-existent email', async () => {
    storage.getUserByEmail.mockResolvedValue(null);

    req.body = { email: 'nonexistent@example.com' };

    await requestPasswordReset(req as Request, res as Response);

    // Should NOT send email
    expect(emailService.sendPasswordResetEmail).not.toHaveBeenCalled();

    // Should return same message (no information leak)
    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('password reset link'),
      })
    );
  });
});
