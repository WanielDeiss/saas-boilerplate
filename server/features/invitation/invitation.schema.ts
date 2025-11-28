/**
 * Invitation Validation Schemas
 * Zod schemas for invitation API endpoints
 */

import { z } from 'zod';

/**
 * Create Invitation Schema (Admin only)
 * POST /api/admin/invitations
 */
export const createInvitationSchema = z.object({
  email: z.string().email('Invalid email address'),
  role: z.enum(['user', 'admin']).default('user'),
});

/**
 * Verify Invitation Token Schema (Public)
 * GET /api/invitations/verify/:token
 */
export const verifyInvitationSchema = z.object({
  token: z.string().min(1, 'Token is required'),
});

/**
 * Invitation ID parameter validation
 * DELETE /api/admin/invitations/:id
 */
export const invitationIdParams = z.object({
  id: z.string().uuid('Invalid invitation ID format'),
});

/**
 * Accept Invitation Schema (Public)
 * POST /api/invitations/accept
 */
export const acceptInvitationSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().min(1, 'First name is required').max(255),
  lastName: z.string().min(1, 'Last name is required').max(255),
});

// Type exports
export type CreateInvitationBody = z.infer<typeof createInvitationSchema>;
export type VerifyInvitationParams = z.infer<typeof verifyInvitationSchema>;
export type AcceptInvitationBody = z.infer<typeof acceptInvitationSchema>;
export type InvitationIdParams = z.infer<typeof invitationIdParams>;
