import { Router } from 'express';
import * as handlers from './health.handlers';

export const healthRouter = Router();

// Full health check with database connectivity
healthRouter.get('/health', handlers.healthCheck);

// Simple ping (no database check)
healthRouter.get('/ping', handlers.ping);
