import { z } from 'zod';

/**
 * Schema for listing users with pagination and filtering
 */
export const listUsersQuery = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  search: z.string().optional(),
  role: z.enum(['user', 'admin']).optional(),
  sortBy: z.enum(['createdAt', 'email', 'firstName', 'lastName']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

/**
 * Schema for creating a new user (admin operations)
 */
export const createUserBody = z.object({
  firstName: z.string().min(1).max(255),
  lastName: z.string().min(1).max(255),
  email: z.string().email(),
  password: z.string().min(8).max(255),
  role: z.enum(['user', 'admin']).default('user'),
  emailVerified: z.boolean().default(false),
});

/**
 * Schema for updating a user (admin operations)
 */
export const updateUserBody = z.object({
  firstName: z.string().min(1).max(255).optional(),
  lastName: z.string().min(1).max(255).optional(),
  email: z.string().email().optional(),
  role: z.enum(['user', 'admin']).optional(),
  emailVerified: z.boolean().optional(),
});

/**
 * Schema for listing subscriptions
 */
export const listSubscriptionsQuery = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  tier: z.enum(['free', 'pro', 'ultra']).optional(),
  status: z.enum(['active', 'canceled', 'past_due', 'unpaid', 'trialing']).optional(),
  sortBy: z.enum(['createdAt', 'tier', 'status']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

/**
 * Schema for date range queries
 */
export const dateRangeQuery = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});

/**
 * Schema for user ID parameter validation
 */
export const userIdParams = z.object({
  id: z.string().uuid('Invalid user ID format'),
});

export type ListUsersQuery = z.infer<typeof listUsersQuery>;
export type CreateUserBody = z.infer<typeof createUserBody>;
export type UpdateUserBody = z.infer<typeof updateUserBody>;
export type ListSubscriptionsQuery = z.infer<typeof listSubscriptionsQuery>;
export type DateRangeQuery = z.infer<typeof dateRangeQuery>;
export type UserIdParams = z.infer<typeof userIdParams>;
