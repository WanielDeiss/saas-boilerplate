/**
 * Invitation Handlers
 * Business logic for invitation operations
 */

import type { Request, Response } from 'express';
import { storage } from '@server/shared/storage';
import { emailService } from '../email/email.service';
import type { CreateInvitationBody, AcceptInvitationBody } from './invitation.schema';
import { ConflictError, NotFoundError, ValidationError, UnauthorizedError } from '@server/shared/lib/errors';
import * as crypto from 'crypto';
import bcrypt from 'bcryptjs';

/**
 * Generate secure random token for invitation
 */
function generateInvitationToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Calculate expiration date (7 days from now)
 */
function getExpirationDate(): Date {
  const expiry = new Date();
  expiry.setDate(expiry.getDate() + 7);
  return expiry;
}

/**
 * Create Invitation (Admin only)
 * POST /api/admin/invitations
 */
export async function createInvitation(req: Request, res: Response): Promise<void> {
  const { email, role } = req.body as CreateInvitationBody;
  const adminId = (req as any).userId; // From authenticate middleware

  // Check if user already exists
  const existingUser = await storage.getUserByEmail(email);
  if (existingUser) {
    throw new ConflictError(`User with email ${email} already exists`);
  }

  // Check if there's already a pending invitation for this email
  const existingInvitation = await storage.getInvitationByEmail(email);
  if (existingInvitation) {
    throw new ConflictError(`An invitation for ${email} is already pending`);
  }

  // Generate token and create invitation
  const token = generateInvitationToken();
  const expiresAt = getExpirationDate();

  const invitation = await storage.createInvitation({
    email,
    token,
    role,
    status: 'pending',
    expiresAt,
    createdBy: adminId,
    userId: null,
  });

  // Get admin info for email
  const admin = await storage.getUser(adminId);
  const inviterName = admin?.firstName || admin?.email || 'Administrator';

  // Send invitation email
  await emailService.sendInvitationEmail(email, inviterName, token);

  res.status(201).json({
    id: invitation.id,
    email: invitation.email,
    role: invitation.role,
    status: invitation.status,
    expiresAt: invitation.expiresAt,
    createdAt: invitation.createdAt,
  });
}

/**
 * Verify Invitation Token (Public)
 * GET /api/invitations/verify/:token
 */
export async function verifyInvitationToken(req: Request, res: Response): Promise<void> {
  const { token } = req.params;

  const invitation = await storage.getInvitationByToken(token);

  if (!invitation) {
    res.json({
      valid: false,
      reason: 'Invalid invitation token',
    });
    return;
  }

  // Check if already accepted
  if (invitation.status === 'accepted') {
    res.json({
      valid: false,
      reason: 'This invitation has already been accepted',
    });
    return;
  }

  // Check if expired
  if (invitation.status === 'expired' || new Date() > new Date(invitation.expiresAt)) {
    // Update status to expired if not already
    if (invitation.status !== 'expired') {
      await storage.updateInvitationStatus(invitation.id, 'expired');
    }
    res.json({
      valid: false,
      reason: 'This invitation has expired',
    });
    return;
  }

  // Invitation is valid
  res.json({
    valid: true,
    email: invitation.email,
    role: invitation.role,
  });
}

/**
 * Accept Invitation (Public)
 * POST /api/invitations/accept
 */
export async function acceptInvitation(req: Request, res: Response): Promise<void> {
  const { token, password, firstName, lastName } = req.body as AcceptInvitationBody;

  const invitation = await storage.getInvitationByToken(token);

  if (!invitation) {
    throw new NotFoundError('Invalid invitation token');
  }

  // Check if already accepted
  if (invitation.status === 'accepted') {
    throw new ConflictError('This invitation has already been accepted');
  }

  // Check if expired
  if (invitation.status === 'expired' || new Date() > new Date(invitation.expiresAt)) {
    // Update status to expired if not already
    if (invitation.status !== 'expired') {
      await storage.updateInvitationStatus(invitation.id, 'expired');
    }
    throw new UnauthorizedError('This invitation has expired');
  }

  // Check if user already exists (race condition protection)
  const existingUser = await storage.getUserByEmail(invitation.email);
  if (existingUser) {
    throw new ConflictError('A user with this email already exists');
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create user
  const user = await storage.createUser({
    email: invitation.email,
    password: hashedPassword,
    firstName,
    lastName,
    role: invitation.role,
    emailVerified: true, // Auto-verify for invited users
    locale: 'en',
  });

  // Update invitation status
  await storage.updateInvitationStatus(invitation.id, 'accepted', user.id);

  // Send welcome email
  await emailService.sendWelcomeEmail({
    email: user.email!,
    firstName: user.firstName!,
    lastName: user.lastName,
    locale: user.locale,
  });

  // Create session (auto-login)
  // Note: This creates a minimal user object compatible with Passport session
  // When email/password auth provider is implemented, this will be handled there
  await new Promise<void>((resolve, reject) => {
    req.login({ claims: { sub: user.id } }, (err) => {
      if (err) {
        console.error('Session creation error:', err);
        reject(err);
      } else {
        resolve();
      }
    });
  });

  // Return user data (without password)
  const { password: _, ...userWithoutPassword } = user;
  res.status(201).json({
    user: userWithoutPassword,
    message: 'Account created successfully',
  });
}

/**
 * List Invitations (Admin only)
 * GET /api/admin/invitations
 */
export async function listInvitations(req: Request, res: Response): Promise<void> {
  const adminId = (req as any).userId;

  // Get all pending invitations (could be filtered by createdBy if needed)
  const invitations = await storage.listPendingInvitations();

  res.json({
    invitations: invitations.map(inv => ({
      id: inv.id,
      email: inv.email,
      role: inv.role,
      status: inv.status,
      expiresAt: inv.expiresAt,
      createdBy: inv.createdBy,
      createdAt: inv.createdAt,
    })),
  });
}

/**
 * Delete Invitation (Admin only)
 * DELETE /api/admin/invitations/:id
 */
export async function deleteInvitation(req: Request, res: Response): Promise<void> {
  const { id } = req.params;

  const invitation = await storage.getInvitationById(id);
  if (!invitation) {
    throw new NotFoundError('Invitation not found');
  }

  await storage.deleteInvitation(id);

  res.json({ message: 'Invitation deleted successfully' });
}
