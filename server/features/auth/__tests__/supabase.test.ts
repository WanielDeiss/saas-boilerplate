import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { Request, Response } from 'express';

// Mock storage before importing provider
vi.mock('../../../shared/storage', () => ({
  storage: {
    upsertOAuthUser: vi.fn(),
    getUserWithSubscription: vi.fn(),
  },
}));

// Mock Supabase client
vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    auth: {
      signInWithOAuth: vi.fn(),
      exchangeCodeForSession: vi.fn(),
    },
  })),
}));

describe('SupabaseAuthProvider', () => {
  let SupabaseAuthProvider: any;
  let provider: any;
  let mockSupabase: any;

  beforeEach(async () => {
    // Set environment variables
    process.env.SUPABASE_URL = 'https://test.supabase.co';
    process.env.SUPABASE_ANON_KEY = 'test-key';
    process.env.BASE_URL = 'http://localhost:5000';

    // Clear module cache to reload with mocks
    vi.resetModules();

    // Import after mocks are set up
    const supabaseModule = await import('@supabase/supabase-js');
    mockSupabase = (supabaseModule.createClient as any)();

    const providerModule = await import('../providers/supabase');
    SupabaseAuthProvider = providerModule.SupabaseAuthProvider;
    provider = new SupabaseAuthProvider();
  });

  afterEach(() => {
    vi.clearAllMocks();
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_ANON_KEY;
    delete process.env.BASE_URL;
  });

  describe('metadata', () => {
    it('should have correct provider metadata', () => {
      expect(provider.metadata).toEqual({
        name: 'Supabase OAuth',
        type: 'oauth',
        requiresPassword: false,
      });
    });
  });

  describe('getUserId', () => {
    it('should return userId from session', () => {
      const mockReq = {
        session: { userId: 'user-123' },
      };
      expect(provider.getUserId(mockReq)).toBe('user-123');
    });

    it('should return undefined if no session', () => {
      const mockReq = {};
      expect(provider.getUserId(mockReq)).toBeUndefined();
    });

    it('should return undefined if no userId in session', () => {
      const mockReq = { session: {} };
      expect(provider.getUserId(mockReq)).toBeUndefined();
    });
  });

  describe('requireAuth', () => {
    it('should call next if authenticated', () => {
      const mockReq = { session: { userId: 'user-123' } } as unknown as Request;
      const mockRes = {} as Response;
      const mockNext = vi.fn();

      const middleware = provider.requireAuth();
      middleware(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it('should throw UnauthorizedError if not authenticated', () => {
      const mockReq = { session: {} } as unknown as Request;
      const mockRes = {} as Response;
      const mockNext = vi.fn();

      const middleware = provider.requireAuth();

      expect(() => middleware(mockReq, mockRes, mockNext)).toThrow(
        'Authentication required'
      );
    });
  });

  describe('constructor', () => {
    it('should throw error if SUPABASE_URL is missing', async () => {
      delete process.env.SUPABASE_URL;
      vi.resetModules();

      const module = await import('../providers/supabase');
      expect(() => new module.SupabaseAuthProvider()).toThrow(
        'Missing Supabase configuration'
      );
    });

    it('should throw error if SUPABASE_ANON_KEY is missing', async () => {
      delete process.env.SUPABASE_ANON_KEY;
      vi.resetModules();

      const module = await import('../providers/supabase');
      expect(() => new module.SupabaseAuthProvider()).toThrow(
        'Missing Supabase configuration'
      );
    });
  });
});
