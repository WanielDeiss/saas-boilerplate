import { Router } from 'express';
import { authenticate } from '../../shared/middleware/auth';
import { validate, validateParams } from '../../shared/middleware/validate';
import { asyncHandler } from '../../shared/middleware/async-handler';
import * as handlers from './agent.handlers';
import * as schemas from './agent.schema';

export const agentRouter = Router();

// Chat endpoint
agentRouter.post('/chat', authenticate, validate(schemas.chat), asyncHandler(handlers.chat));

// Session management
agentRouter.get('/sessions', authenticate, asyncHandler(handlers.getSessions));
agentRouter.get(
  '/sessions/:sessionId',
  authenticate,
  validateParams(schemas.sessionIdParams),
  asyncHandler(handlers.getSession)
);
agentRouter.delete(
  '/sessions/:sessionId',
  authenticate,
  validateParams(schemas.sessionIdParams),
  asyncHandler(handlers.deleteSession)
);
