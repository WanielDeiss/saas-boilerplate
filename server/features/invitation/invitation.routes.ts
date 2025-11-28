/**
 * Invitation Routes
 * API endpoints for invitation operations
 */

import { Router } from 'express';
import * as handlers from './invitation.handlers';
import { validate, validateParams } from '@server/shared/middleware/validate';
import { asyncHandler } from '@server/shared/middleware/async-handler';
import { authenticate, requireAdmin } from '@server/shared/middleware/auth';
import * as schemas from './invitation.schema';

export const invitationRouter = Router();

/**
 * Public Routes (no authentication required)
 */

// GET /api/invitations/verify/:token - Verify invitation token
invitationRouter.get(
  '/verify/:token',
  validateParams(schemas.verifyInvitationSchema),
  asyncHandler(handlers.verifyInvitationToken)
);

// POST /api/invitations/accept - Accept invitation and create account
invitationRouter.post(
  '/accept',
  validate(schemas.acceptInvitationSchema),
  asyncHandler(handlers.acceptInvitation)
);

/**
 * Admin Routes (authentication + admin role required)
 */

// POST /api/admin/invitations - Create new invitation
invitationRouter.post(
  '/admin',
  authenticate,
  requireAdmin,
  validate(schemas.createInvitationSchema),
  asyncHandler(handlers.createInvitation)
);

// GET /api/admin/invitations - List all pending invitations
invitationRouter.get(
  '/admin',
  authenticate,
  requireAdmin,
  asyncHandler(handlers.listInvitations)
);

// DELETE /api/admin/invitations/:id - Delete invitation
invitationRouter.delete(
  '/admin/:id',
  authenticate,
  requireAdmin,
  validateParams(schemas.invitationIdParams),
  asyncHandler(handlers.deleteInvitation)
);
