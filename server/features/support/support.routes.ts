import { Router } from 'express';
import { authenticate } from '../../shared/middleware/auth';
import { validate } from '../../shared/middleware/validate';
import { asyncHandler } from '../../shared/middleware/async-handler';
import * as handlers from './support.handlers';
import * as schemas from './support.schema';

export const supportRouter = Router();

/**
 * POST /api/support/chat
 * Send message to support chatbot
 * Requires authentication
 */
supportRouter.post(
  '/chat',
  authenticate,
  validate(schemas.chat),
  asyncHandler(handlers.chat)
);

/**
 * GET /api/support/status
 * Check if support chat is available
 * Requires authentication
 */
supportRouter.get('/status', authenticate, handlers.status);
