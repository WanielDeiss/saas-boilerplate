import { Response } from 'express';
import { supportChatService } from './support.service';
import { storage } from '../../shared/storage';
import { ValidationError } from '../../shared/lib/errors';
import type { AuthRequest } from '../auth/auth.types';
import type { UserContext } from './support.types';

/**
 * Handle support chat message
 * POST /api/support/chat
 */
export async function chat(req: AuthRequest, res: Response) {
  const { message, conversationHistory = [] } = req.body;

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    throw new ValidationError('Message is required');
  }

  if (message.length > 2000) {
    throw new ValidationError('Message too long (max 2000 characters)');
  }

  // Get user context
  const user = await storage.getUserWithSubscription(req.userId!);

  if (!user) {
    throw new ValidationError('User not found');
  }

  const userContext: UserContext = {
    name: user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'User',
    email: user.email || 'unknown@example.com',
    tier: user.subscription?.tier || 'free',
    joinDate: user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown',
  };

  const response = await supportChatService.chat(message, userContext, conversationHistory);

  res.json({
    message: response.message,
    timestamp: response.timestamp,
  });
}

/**
 * Check if support chat is available
 * GET /api/support/status
 */
export function status(req: AuthRequest, res: Response) {
  res.json({
    available: supportChatService.isAvailable(),
    model: 'gpt-4o-mini',
  });
}
