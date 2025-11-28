import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { Request, Response } from 'express';

// Mock storage before importing handlers
vi.mock('@server/shared/storage', () => ({
  storage: {
    getUserByEmail: vi.fn(),
    createUser: vi.fn(),
    createVerificationToken: vi.fn(),
    getVerificationToken: vi.fn(),
    getUser: vi.fn(),
    updateUser: vi.fn(),
    deleteVerificationToken: vi.fn(),
    deleteVerificationTokensByUserId: vi.fn(),
  },
}));

// Mock email service
vi.mock('../../email/email.service', () => ({
  emailService: {
    sendEmailVerification: vi.fn(),
    sendWelcomeEmail: vi.fn(),
  },
}));

// Mock bcrypt
vi.mock('bcrypt', () => ({
  default: {
    hash: vi.fn().mockResolvedValue('hashedpassword123'),
  },
}));

describe('Email Verification Token Flow', () => {
  let storage: any;
  let emailService: any;
  let register: any;
  let verifyEmail: any;
  let req: Partial<Request>;
  let res: Partial<Response>;
  let jsonMock: any;
  let statusMock: any;

  beforeEach(async () => {
    vi.clearAllMocks();

    // Import mocked modules
    const storageModule = await import('@server/shared/storage');
    storage = storageModule.storage;

    const emailModule = await import('../../email/email.service');
    emailService = emailModule.emailService;

    // Import handlers after mocks are set up
    const handlersModule = await import('../auth.handlers');
    register = handlersModule.register;
    verifyEmail = handlersModule.verifyEmail;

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

  it('should send verification email with valid hex token, not username', async () => {
    const createdUser = {
      id: 'user-456',
      email: 'newuser@example.com',
      firstName: 'John',
      lastName: 'Doe',
      locale: 'en',
      emailVerified: false,
    };

    // Setup mocks
    storage.getUserByEmail.mockResolvedValue(null); // No existing user
    storage.createUser.mockResolvedValue(createdUser);
    storage.createVerificationToken.mockResolvedValue(undefined);

    req.body = {
      email: 'newuser@example.com',
      password: 'SecurePass123!',
      firstName: 'John',
      lastName: 'Doe',
    };

    await register(req as Request, res as Response);

    // Verify email service was called
    expect(emailService.sendEmailVerification).toHaveBeenCalledTimes(1);

    const [email, token, locale] = emailService.sendEmailVerification.mock.calls[0];

    // Email should be correct
    expect(email).toBe('newuser@example.com');

    // Token should be 64-character hex string, NOT username
    expect(token).toMatch(/^[a-f0-9]{64}$/);
    expect(token).not.toBe('John');
    expect(token).not.toBe('Doe');
    expect(token).not.toBe('newuser@example.com');

    // Locale should be user's locale
    expect(locale).toBe('en');

    // Verify response
    expect(statusMock).toHaveBeenCalledWith(201);
    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Registration successful'),
        userId: 'user-456',
      })
    );
  });

  it('should store verification token in database with correct format', async () => {
    const createdUser = {
      id: 'user-789',
      email: 'verify@example.com',
      firstName: 'Test',
      lastName: 'User',
      locale: 'en',
      emailVerified: false,
    };

    storage.getUserByEmail.mockResolvedValue(null);
    storage.createUser.mockResolvedValue(createdUser);
    storage.createVerificationToken.mockResolvedValue(undefined);

    req.body = {
      email: 'verify@example.com',
      password: 'SecurePass123!',
      firstName: 'Test',
      lastName: 'User',
    };

    await register(req as Request, res as Response);

    // Verify token was stored
    expect(storage.createVerificationToken).toHaveBeenCalledTimes(1);
    const [tokenData] = storage.createVerificationToken.mock.calls[0];

    expect(tokenData.userId).toBe('user-789');
    expect(tokenData.token).toMatch(/^[a-f0-9]{64}$/);
    expect(tokenData.token).not.toBe('Test');
    expect(tokenData.token).not.toBe('User');
    expect(tokenData.expiresAt).toBeInstanceOf(Date);

    // Token sent via email should match token stored in database
    const emailToken = emailService.sendEmailVerification.mock.calls[0][1];
    expect(emailToken).toBe(tokenData.token);
  });

  it('should generate unique tokens for different registrations', async () => {
    const user1 = {
      id: 'user-1',
      email: 'user1@example.com',
      firstName: 'Alice',
      lastName: 'Smith',
      locale: 'en',
      emailVerified: false,
    };

    const user2 = {
      id: 'user-2',
      email: 'user2@example.com',
      firstName: 'Bob',
      lastName: 'Jones',
      locale: 'en',
      emailVerified: false,
    };

    // First registration
    storage.getUserByEmail.mockResolvedValueOnce(null);
    storage.createUser.mockResolvedValueOnce(user1);
    storage.createVerificationToken.mockResolvedValueOnce(undefined);

    req.body = {
      email: 'user1@example.com',
      password: 'SecurePass123!',
      firstName: 'Alice',
      lastName: 'Smith',
    };

    await register(req as Request, res as Response);
    const token1 = emailService.sendEmailVerification.mock.calls[0][1];

    // Second registration
    storage.getUserByEmail.mockResolvedValueOnce(null);
    storage.createUser.mockResolvedValueOnce(user2);
    storage.createVerificationToken.mockResolvedValueOnce(undefined);

    req.body = {
      email: 'user2@example.com',
      password: 'SecurePass123!',
      firstName: 'Bob',
      lastName: 'Jones',
    };

    await register(req as Request, res as Response);
    const token2 = emailService.sendEmailVerification.mock.calls[1][1];

    // Tokens should be different
    expect(token1).not.toBe(token2);

    // Both should be valid hex strings
    expect(token1).toMatch(/^[a-f0-9]{64}$/);
    expect(token2).toMatch(/^[a-f0-9]{64}$/);
  });

  it('should not send verification email if user already exists', async () => {
    const existingUser = {
      id: 'existing-user',
      email: 'existing@example.com',
      firstName: 'Existing',
      lastName: 'User',
    };

    storage.getUserByEmail.mockResolvedValue(existingUser);

    req.body = {
      email: 'existing@example.com',
      password: 'SecurePass123!',
      firstName: 'New',
      lastName: 'User',
    };

    await register(req as Request, res as Response);

    // Should NOT send email
    expect(emailService.sendEmailVerification).not.toHaveBeenCalled();

    // Should NOT create token
    expect(storage.createVerificationToken).not.toHaveBeenCalled();

    // Should return appropriate response
    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        emailExists: true,
      })
    );
  });

  it('should set token expiration to 24 hours in the future', async () => {
    const createdUser = {
      id: 'user-expiry',
      email: 'expiry@example.com',
      firstName: 'Expiry',
      lastName: 'Test',
      locale: 'en',
      emailVerified: false,
    };

    storage.getUserByEmail.mockResolvedValue(null);
    storage.createUser.mockResolvedValue(createdUser);
    storage.createVerificationToken.mockResolvedValue(undefined);

    req.body = {
      email: 'expiry@example.com',
      password: 'SecurePass123!',
      firstName: 'Expiry',
      lastName: 'Test',
    };

    const beforeCall = Date.now();
    await register(req as Request, res as Response);
    const afterCall = Date.now();

    const [tokenData] = storage.createVerificationToken.mock.calls[0];
    const expiresAt = tokenData.expiresAt.getTime();

    // Should expire approximately 24 hours from now (with some tolerance)
    const expectedMinExpiry = beforeCall + 24 * 60 * 60 * 1000 - 1000;
    const expectedMaxExpiry = afterCall + 24 * 60 * 60 * 1000 + 1000;

    expect(expiresAt).toBeGreaterThanOrEqual(expectedMinExpiry);
    expect(expiresAt).toBeLessThanOrEqual(expectedMaxExpiry);
  });

  it('should verify email with token from verification email', async () => {
    // 1. Register user (generates token)
    const createdUser = {
      id: 'user-e2e',
      email: 'e2e@example.com',
      firstName: 'E2E',
      lastName: 'Test',
      locale: 'en',
      emailVerified: false,
    };

    storage.getUserByEmail.mockResolvedValue(null);
    storage.createUser.mockResolvedValue(createdUser);
    storage.createVerificationToken.mockResolvedValue(undefined);

    req.body = {
      email: 'e2e@example.com',
      password: 'SecurePass123!',
      firstName: 'E2E',
      lastName: 'Test',
    };

    await register(req as Request, res as Response);

    // 2. Extract token from mock sendEmailVerification call
    const [, tokenFromEmail] = emailService.sendEmailVerification.mock.calls[0];
    expect(tokenFromEmail).toMatch(/^[a-f0-9]{64}$/);

    // 3. Setup mocks for verifyEmail handler
    const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
    storage.getVerificationToken.mockResolvedValue({
      userId: 'user-e2e',
      token: tokenFromEmail,
      expiresAt: futureDate,
    });
    storage.getUser.mockResolvedValue(createdUser);
    storage.updateUser.mockResolvedValue(undefined);
    storage.deleteVerificationToken.mockResolvedValue(undefined);
    emailService.sendWelcomeEmail.mockResolvedValue(undefined);

    // Reset response mocks for the second call
    jsonMock.mockClear();
    statusMock.mockClear();

    // 4. Call verifyEmail handler with that token
    req.body = { token: tokenFromEmail };
    await verifyEmail(req as Request, res as Response);

    // 5. Verify the email verification succeeds
    expect(storage.getVerificationToken).toHaveBeenCalledWith(tokenFromEmail);
    expect(storage.getUser).toHaveBeenCalledWith('user-e2e');
    expect(storage.updateUser).toHaveBeenCalledWith('user-e2e', { emailVerified: true });
    expect(storage.deleteVerificationToken).toHaveBeenCalledWith(tokenFromEmail);
    expect(emailService.sendWelcomeEmail).toHaveBeenCalledWith({
      email: 'e2e@example.com',
      firstName: 'E2E',
      lastName: 'Test',
      locale: 'en',
    });
    expect(jsonMock).toHaveBeenCalledWith({
      message: 'Email verified successfully. You can now login.',
    });
  });
});
