import { Response } from 'express';
import { storage } from '../../shared/storage';
import { NotFoundError, ValidationError, ConflictError } from '../../shared/lib/errors';
import type { ListUsersQuery, CreateUserBody, UpdateUserBody, ListSubscriptionsQuery } from './admin.schema';
import type { AuthRequest } from '../auth/auth.types';
import bcrypt from 'bcryptjs';
import { db } from '../../db';
import { users } from '@shared/schema';
import { eq } from 'drizzle-orm';

/**
 * Get dashboard statistics
 * GET /api/admin/stats
 */
export async function getStats(req: AuthRequest, res: Response) {
  const stats = await storage.getAdminStats();
  res.json(stats);
}

/**
 * List all users with pagination and filtering
 * GET /api/admin/users
 */
export async function listUsers(req: AuthRequest, res: Response) {
  const query = req.query as unknown as ListUsersQuery;

  const result = await storage.listUsersAdmin({
    page: query.page,
    limit: query.limit,
    search: query.search,
    role: query.role,
    sortBy: query.sortBy,
    sortOrder: query.sortOrder,
  });

  res.json(result);
}

/**
 * Get a single user by ID
 * GET /api/admin/users/:id
 */
export async function getUser(req: AuthRequest, res: Response) {
  const { id } = req.params;

  const user = await storage.getUserWithSubscription(id);

  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Remove password from response
  const { password, ...sanitizedUser } = user;

  res.json(sanitizedUser);
}

/**
 * Create a new user (admin operation)
 * POST /api/admin/users
 */
export async function createUser(req: AuthRequest, res: Response) {
  const data = req.body as CreateUserBody;

  // Check if email already exists
  const existingUser = await storage.getUserByEmail(data.email);
  if (existingUser) {
    throw new ConflictError('A user with this email already exists');
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(data.password, 10);

  // Create user with hashed password - use db.insert directly to include role/emailVerified
  const [newUser] = await db.insert(users).values({
    email: data.email,
    password: hashedPassword,
    firstName: data.firstName,
    lastName: data.lastName,
    role: data.role,
    emailVerified: data.emailVerified,
  }).returning();

  // Remove password from response
  const { password, ...sanitizedUser } = newUser;

  res.status(201).json(sanitizedUser);
}

/**
 * Update a user
 * PATCH /api/admin/users/:id
 */
export async function updateUser(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const updates = req.body as UpdateUserBody;

  // Check if user exists
  const existingUser = await storage.getUser(id);
  if (!existingUser) {
    throw new NotFoundError('User not found');
  }

  // Update user - use db.update directly to support role/emailVerified
  const [updatedUser] = await db.update(users)
    .set({
      ...updates,
      updatedAt: new Date(),
    })
    .where(eq(users.id, id))
    .returning();

  if (!updatedUser) {
    throw new NotFoundError('User not found');
  }

  // Remove password from response
  const { password, ...sanitizedUser } = updatedUser;

  res.json(sanitizedUser);
}

/**
 * Delete a user
 * DELETE /api/admin/users/:id
 */
export async function deleteUser(req: AuthRequest, res: Response) {
  const { id } = req.params;

  // Prevent self-deletion
  if (id === req.userId) {
    throw new ValidationError('Cannot delete your own account');
  }

  // Check if user exists
  const existingUser = await storage.getUser(id);
  if (!existingUser) {
    throw new NotFoundError('User not found');
  }

  await storage.deleteUser(id);

  res.json({ message: 'User deleted successfully' });
}

/**
 * List all subscriptions with pagination and filtering
 * GET /api/admin/subscriptions
 */
export async function listSubscriptions(req: AuthRequest, res: Response) {
  const query = req.query as unknown as ListSubscriptionsQuery;

  const result = await storage.listSubscriptionsAdmin({
    page: query.page,
    limit: query.limit,
    tier: query.tier,
    status: query.status,
    sortBy: query.sortBy,
    sortOrder: query.sortOrder,
  });

  res.json(result);
}

/**
 * Get usage analytics
 * GET /api/admin/usage
 */
export async function getUsageAnalytics(req: AuthRequest, res: Response) {
  const analytics = await storage.getUsageAnalytics();
  res.json(analytics);
}
