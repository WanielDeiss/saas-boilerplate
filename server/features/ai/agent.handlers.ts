import { Response } from 'express';
import { agentService } from './agent.service';
import { NotFoundError, UnauthorizedError } from '../../shared/lib/errors';
import type { AuthRequest } from '../auth/auth.types';

/**
 * Send chat message
 * POST /api/ai/chat
 */
export async function chat(req: AuthRequest, res: Response) {
  const { message, conversationId } = req.body;

  // Validation is handled by Zod middleware - no need for manual validation here

  const result = await agentService.chat(req.userId!, message, conversationId);

  res.json({
    message: result.response,
    conversationId: result.conversationId,
  });
}

/**
 * Get user's conversation sessions
 * GET /api/ai/sessions
 */
export async function getSessions(req: AuthRequest, res: Response) {
  const sessions = await agentService.getSessions(req.userId!);
  res.json({ sessions });
}

/**
 * Get session messages
 * GET /api/ai/sessions/:sessionId
 */
export async function getSession(req: AuthRequest, res: Response) {
  const { sessionId } = req.params;

  try {
    const messages = await agentService.getSessionMessages(req.userId!, sessionId);
    const session = await agentService.getSessions(req.userId!);
    const currentSession = session.find((s) => s.id === sessionId);

    if (!currentSession) {
      throw new NotFoundError('Session not found');
    }

    res.json({ session: currentSession, messages });
  } catch (error) {
    if (error instanceof NotFoundError || error instanceof UnauthorizedError) {
      throw error;
    }
    // Check if it's an authorization error from the service
    if (error instanceof Error && error.message.includes('unauthorized')) {
      throw new UnauthorizedError('Not authorized to access this session');
    }
    throw new NotFoundError('Session not found');
  }
}

/**
 * Delete session
 * DELETE /api/ai/sessions/:sessionId
 */
export async function deleteSession(req: AuthRequest, res: Response) {
  const { sessionId } = req.params;

  try {
    await agentService.deleteSession(req.userId!, sessionId);
    res.json({ message: 'Session deleted' });
  } catch (error) {
    if (error instanceof NotFoundError || error instanceof UnauthorizedError) {
      throw error;
    }
    // Check if it's an authorization error from the service
    if (error instanceof Error && error.message.includes('unauthorized')) {
      throw new UnauthorizedError('Not authorized to delete this session');
    }
    throw new NotFoundError('Session not found');
  }
}
