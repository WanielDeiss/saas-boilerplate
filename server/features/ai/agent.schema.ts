import { z } from 'zod';

export const chat = z.object({
  message: z.string().min(1, 'Message is required').max(10000, 'Message too long'),
  conversationId: z.string().optional(),
});

/**
 * Schema for session ID parameter validation
 */
export const sessionIdParams = z.object({
  sessionId: z.string().min(1, 'Session ID is required'),
});

export type ChatInput = z.infer<typeof chat>;
export type SessionIdParams = z.infer<typeof sessionIdParams>;
