# AI Agent Dashboard Backend - Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build the backend infrastructure for the AI Agent Dashboard with multi-provider support (OpenAI, Anthropic, Google), session management, and token usage tracking.

**Architecture:**
- Multi-provider support using OpenAI SDK (compatible with multiple providers)
- Database tables for sessions, messages, and token usage
- Streaming responses for real-time chat experience
- Cost calculation based on token usage
- Session persistence and history

**Tech Stack:** OpenAI SDK, Express.js, PostgreSQL/Drizzle ORM, Server-Sent Events

---

## Task 1: Add Agent Database Tables

**Files:**
- Modify: `shared/schema.ts`

**Step 1: Add agent sessions table**

Add after the existing tables:

```typescript
// Agent Sessions table
export const agentSessions = pgTable("agent_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title").notNull().default("New Chat"),
  provider: varchar("provider").notNull().default("openai"), // openai, anthropic, google
  model: varchar("model").notNull().default("gpt-4o-mini"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Agent Messages table
export const agentMessages = pgTable("agent_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id")
    .notNull()
    .references(() => agentSessions.id, { onDelete: "cascade" }),
  role: varchar("role").notNull(), // user, assistant, system
  content: text("content").notNull(),
  tokenCount: integer("token_count"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Token Usage table (per message/session)
export const tokenUsage = pgTable("token_usage", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  sessionId: varchar("session_id")
    .references(() => agentSessions.id, { onDelete: "cascade" }),
  provider: varchar("provider").notNull(),
  model: varchar("model").notNull(),
  inputTokens: integer("input_tokens").notNull().default(0),
  outputTokens: integer("output_tokens").notNull().default(0),
  cost: real("cost").notNull().default(0), // Cost in USD
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
```

**Step 2: Add relations**

```typescript
// Agent relations
export const agentSessionsRelations = relations(agentSessions, ({ one, many }) => ({
  user: one(users, {
    fields: [agentSessions.userId],
    references: [users.id],
  }),
  messages: many(agentMessages),
  tokenUsage: many(tokenUsage),
}));

export const agentMessagesRelations = relations(agentMessages, ({ one }) => ({
  session: one(agentSessions, {
    fields: [agentMessages.sessionId],
    references: [agentSessions.id],
  }),
}));

export const tokenUsageRelations = relations(tokenUsage, ({ one }) => ({
  user: one(users, {
    fields: [tokenUsage.userId],
    references: [users.id],
  }),
  session: one(agentSessions, {
    fields: [tokenUsage.sessionId],
    references: [agentSessions.id],
  }),
}));
```

**Step 3: Add Zod schemas**

```typescript
// Agent schemas
export const insertAgentSessionSchema = createInsertSchema(agentSessions);
export const selectAgentSessionSchema = createSelectSchema(agentSessions);
export const insertAgentMessageSchema = createInsertSchema(agentMessages);
export const selectAgentMessageSchema = createSelectSchema(agentMessages);
export const insertTokenUsageSchema = createInsertSchema(tokenUsage);
export const selectTokenUsageSchema = createSelectSchema(tokenUsage);

// Types
export type AgentSession = z.infer<typeof selectAgentSessionSchema>;
export type InsertAgentSession = z.infer<typeof insertAgentSessionSchema>;
export type AgentMessage = z.infer<typeof selectAgentMessageSchema>;
export type InsertAgentMessage = z.infer<typeof insertAgentMessageSchema>;
export type TokenUsage = z.infer<typeof selectTokenUsageSchema>;
export type InsertTokenUsage = z.infer<typeof insertTokenUsageSchema>;
```

**Step 4: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 5: Push schema to database**

```bash
npm run db:push
```

Expected: Tables created successfully

**Step 6: Commit**

```bash
git add shared/schema.ts
git commit -m "feat(ai): add database tables for agent sessions and token usage"
```

---

## Task 2: Add Agent Storage Methods

**Files:**
- Modify: `server/shared/storage.ts`

**Step 1: Add imports**

Add to imports at top:

```typescript
import {
  agentSessions,
  agentMessages,
  tokenUsage,
  type AgentSession,
  type InsertAgentSession,
  type AgentMessage,
  type InsertAgentMessage,
  type TokenUsage,
  type InsertTokenUsage,
} from '../../shared/schema';
```

**Step 2: Add interface methods**

Add to `IStorage` interface:

```typescript
// Agent Session methods
createAgentSession(data: InsertAgentSession): Promise<AgentSession>;
getAgentSession(id: string): Promise<AgentSession | null>;
getUserAgentSessions(userId: string): Promise<AgentSession[]>;
updateAgentSession(id: string, data: Partial<AgentSession>): Promise<AgentSession | null>;
deleteAgentSession(id: string): Promise<boolean>;

// Agent Message methods
addAgentMessage(data: InsertAgentMessage): Promise<AgentMessage>;
getSessionMessages(sessionId: string): Promise<AgentMessage[]>;

// Token Usage methods
recordTokenUsage(data: InsertTokenUsage): Promise<TokenUsage>;
getUserTokenUsage(userId: string, period?: string): Promise<TokenUsage[]>;
getSessionTokenUsage(sessionId: string): Promise<TokenUsage[]>;
```

**Step 3: Implement session methods**

Add to `DatabaseStorage` class:

```typescript
async createAgentSession(data: InsertAgentSession): Promise<AgentSession> {
  const [session] = await db.insert(agentSessions).values(data).returning();
  return session;
}

async getAgentSession(id: string): Promise<AgentSession | null> {
  const [session] = await db
    .select()
    .from(agentSessions)
    .where(eq(agentSessions.id, id))
    .limit(1);
  return session || null;
}

async getUserAgentSessions(userId: string): Promise<AgentSession[]> {
  return db
    .select()
    .from(agentSessions)
    .where(eq(agentSessions.userId, userId))
    .orderBy(desc(agentSessions.updatedAt));
}

async updateAgentSession(
  id: string,
  data: Partial<AgentSession>
): Promise<AgentSession | null> {
  const [updated] = await db
    .update(agentSessions)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(agentSessions.id, id))
    .returning();
  return updated || null;
}

async deleteAgentSession(id: string): Promise<boolean> {
  const result = await db.delete(agentSessions).where(eq(agentSessions.id, id));
  return result.rowCount > 0;
}
```

**Step 4: Implement message methods**

```typescript
async addAgentMessage(data: InsertAgentMessage): Promise<AgentMessage> {
  const [message] = await db.insert(agentMessages).values(data).returning();
  return message;
}

async getSessionMessages(sessionId: string): Promise<AgentMessage[]> {
  return db
    .select()
    .from(agentMessages)
    .where(eq(agentMessages.sessionId, sessionId))
    .orderBy(agentMessages.createdAt);
}
```

**Step 5: Implement token usage methods**

```typescript
async recordTokenUsage(data: InsertTokenUsage): Promise<TokenUsage> {
  const [usage] = await db.insert(tokenUsage).values(data).returning();
  return usage;
}

async getUserTokenUsage(userId: string, period?: string): Promise<TokenUsage[]> {
  if (period) {
    // Filter by period (e.g., "2025-11" for November 2025)
    const startDate = new Date(`${period}-01`);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 1);

    return db
      .select()
      .from(tokenUsage)
      .where(
        and(
          eq(tokenUsage.userId, userId),
          gte(tokenUsage.createdAt, startDate),
          lt(tokenUsage.createdAt, endDate)
        )
      )
      .orderBy(desc(tokenUsage.createdAt));
  }

  return db
    .select()
    .from(tokenUsage)
    .where(eq(tokenUsage.userId, userId))
    .orderBy(desc(tokenUsage.createdAt));
}

async getSessionTokenUsage(sessionId: string): Promise<TokenUsage[]> {
  return db
    .select()
    .from(tokenUsage)
    .where(eq(tokenUsage.sessionId, sessionId))
    .orderBy(tokenUsage.createdAt);
}
```

**Step 6: Add missing imports**

Add `gte`, `lt` to drizzle-orm imports:

```typescript
import { eq, and, desc, gte, lt } from 'drizzle-orm';
```

**Step 7: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 8: Commit**

```bash
git add server/shared/storage.ts
git commit -m "feat(ai): add storage methods for agent sessions and token usage"
```

---

## Task 3: Create Agent Types

**Files:**
- Create: `server/features/ai/agent.types.ts`

**Step 1: Define types**

```typescript
export type Provider = 'openai' | 'anthropic' | 'google';

export interface ProviderConfig {
  name: string;
  models: string[];
  apiKeyEnvVar: string;
}

export const PROVIDER_CONFIGS: Record<Provider, ProviderConfig> = {
  openai: {
    name: 'OpenAI',
    models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-3.5-turbo'],
    apiKeyEnvVar: 'OPENAI_API_KEY',
  },
  anthropic: {
    name: 'Anthropic',
    models: ['claude-3-5-sonnet-20241022', 'claude-3-haiku-20240307'],
    apiKeyEnvVar: 'ANTHROPIC_API_KEY',
  },
  google: {
    name: 'Google',
    models: ['gemini-pro', 'gemini-flash'],
    apiKeyEnvVar: 'GOOGLE_AI_API_KEY',
  },
};

// Cost per 1M tokens (in USD) - approximate
export const TOKEN_COSTS: Record<string, { input: number; output: number }> = {
  'gpt-4o': { input: 5.0, output: 15.0 },
  'gpt-4o-mini': { input: 0.15, output: 0.6 },
  'gpt-4-turbo': { input: 10.0, output: 30.0 },
  'gpt-3.5-turbo': { input: 0.5, output: 1.5 },
  'claude-3-5-sonnet-20241022': { input: 3.0, output: 15.0 },
  'claude-3-haiku-20240307': { input: 0.25, output: 1.25 },
  'gemini-pro': { input: 0.5, output: 1.5 },
  'gemini-flash': { input: 0.075, output: 0.3 },
};

export interface AgentChatRequest {
  sessionId?: string; // If not provided, creates new session
  message: string;
  provider?: Provider;
  model?: string;
  systemPrompt?: string;
}

export interface AgentChatResponse {
  sessionId: string;
  message: string;
  tokenUsage: {
    inputTokens: number;
    outputTokens: number;
    cost: number;
  };
}
```

**Step 2: Commit**

```bash
git add server/features/ai/agent.types.ts
git commit -m "feat(ai): add agent types and provider configurations"
```

---

## Task 4: Create Agent Service

**Files:**
- Create: `server/features/ai/agent.service.ts`

**Step 1: Create the service**

```typescript
import OpenAI from 'openai';
import { storage } from '../../shared/storage';
import { PROVIDER_CONFIGS, TOKEN_COSTS, type Provider } from './agent.types';
import type { AgentSession, AgentMessage } from '../../../shared/schema';

/**
 * Agent Service
 * Handles multi-provider AI chat with session management
 */
class AgentService {
  private clients: Map<Provider, OpenAI> = new Map();

  /**
   * Initialize provider clients
   */
  initialize(): void {
    // OpenAI
    if (process.env.OPENAI_API_KEY) {
      this.clients.set('openai', new OpenAI({ apiKey: process.env.OPENAI_API_KEY }));
      console.log('[AgentService] OpenAI client initialized');
    }

    // Anthropic (uses OpenAI-compatible API)
    if (process.env.ANTHROPIC_API_KEY) {
      this.clients.set(
        'anthropic',
        new OpenAI({
          apiKey: process.env.ANTHROPIC_API_KEY,
          baseURL: 'https://api.anthropic.com/v1',
        })
      );
      console.log('[AgentService] Anthropic client initialized');
    }

    // Google AI (uses OpenAI-compatible API via AI Studio)
    if (process.env.GOOGLE_AI_API_KEY) {
      this.clients.set(
        'google',
        new OpenAI({
          apiKey: process.env.GOOGLE_AI_API_KEY,
          baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai',
        })
      );
      console.log('[AgentService] Google AI client initialized');
    }

    console.log(`[AgentService] ${this.clients.size} provider(s) available`);
  }

  /**
   * Get available providers
   */
  getAvailableProviders(): Provider[] {
    return Array.from(this.clients.keys());
  }

  /**
   * Check if provider is available
   */
  isProviderAvailable(provider: Provider): boolean {
    return this.clients.has(provider);
  }

  /**
   * Get models for a provider
   */
  getProviderModels(provider: Provider): string[] {
    if (!this.isProviderAvailable(provider)) {
      return [];
    }
    return PROVIDER_CONFIGS[provider].models;
  }

  /**
   * Create a new chat session
   */
  async createSession(
    userId: string,
    provider: Provider = 'openai',
    model: string = 'gpt-4o-mini'
  ): Promise<AgentSession> {
    return storage.createAgentSession({
      userId,
      provider,
      model,
      title: 'New Chat',
    });
  }

  /**
   * Send message and get response
   */
  async chat(
    userId: string,
    sessionId: string,
    message: string,
    systemPrompt?: string
  ): Promise<{
    response: string;
    inputTokens: number;
    outputTokens: number;
    cost: number;
  }> {
    // Get session
    const session = await storage.getAgentSession(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    if (session.userId !== userId) {
      throw new Error('Unauthorized access to session');
    }

    // Get client
    const client = this.clients.get(session.provider as Provider);
    if (!client) {
      throw new Error(`Provider ${session.provider} not available`);
    }

    // Get conversation history
    const history = await storage.getSessionMessages(sessionId);

    // Build messages array
    const messages: OpenAI.ChatCompletionMessageParam[] = [];

    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt });
    }

    // Add history
    for (const msg of history) {
      messages.push({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      });
    }

    // Add current message
    messages.push({ role: 'user', content: message });

    // Save user message
    await storage.addAgentMessage({
      sessionId,
      role: 'user',
      content: message,
    });

    // Call AI provider
    const completion = await client.chat.completions.create({
      model: session.model,
      messages,
      max_tokens: 2000,
      temperature: 0.7,
    });

    const responseContent =
      completion.choices[0]?.message?.content || 'No response generated';

    // Extract token usage
    const inputTokens = completion.usage?.prompt_tokens || 0;
    const outputTokens = completion.usage?.completion_tokens || 0;

    // Calculate cost
    const cost = this.calculateCost(session.model, inputTokens, outputTokens);

    // Save assistant message
    await storage.addAgentMessage({
      sessionId,
      role: 'assistant',
      content: responseContent,
      tokenCount: outputTokens,
    });

    // Record token usage
    await storage.recordTokenUsage({
      userId,
      sessionId,
      provider: session.provider,
      model: session.model,
      inputTokens,
      outputTokens,
      cost,
    });

    // Update session timestamp
    await storage.updateAgentSession(sessionId, {});

    // Update session title if first message
    if (history.length === 0) {
      const title = message.substring(0, 50) + (message.length > 50 ? '...' : '');
      await storage.updateAgentSession(sessionId, { title });
    }

    return {
      response: responseContent,
      inputTokens,
      outputTokens,
      cost,
    };
  }

  /**
   * Calculate cost based on model and tokens
   */
  private calculateCost(model: string, inputTokens: number, outputTokens: number): number {
    const costs = TOKEN_COSTS[model];
    if (!costs) {
      return 0;
    }

    const inputCost = (inputTokens / 1_000_000) * costs.input;
    const outputCost = (outputTokens / 1_000_000) * costs.output;

    return Number((inputCost + outputCost).toFixed(6));
  }

  /**
   * Get user's total usage for current month
   */
  async getMonthlyUsage(userId: string): Promise<{
    totalInputTokens: number;
    totalOutputTokens: number;
    totalCost: number;
  }> {
    const period = new Date().toISOString().slice(0, 7); // "2025-11"
    const usageRecords = await storage.getUserTokenUsage(userId, period);

    return usageRecords.reduce(
      (acc, record) => ({
        totalInputTokens: acc.totalInputTokens + record.inputTokens,
        totalOutputTokens: acc.totalOutputTokens + record.outputTokens,
        totalCost: acc.totalCost + record.cost,
      }),
      { totalInputTokens: 0, totalOutputTokens: 0, totalCost: 0 }
    );
  }
}

export const agentService = new AgentService();
```

**Step 2: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 3: Commit**

```bash
git add server/features/ai/agent.service.ts
git commit -m "feat(ai): add agent service with multi-provider support"
```

---

## Task 5: Create Agent Handlers

**Files:**
- Create: `server/features/ai/agent.handlers.ts`

**Step 1: Create handlers**

```typescript
import { Response } from 'express';
import { agentService } from './agent.service';
import { storage } from '../../shared/storage';
import { ValidationError, NotFoundError } from '../../shared/lib/errors';
import type { AuthRequest } from '../auth/auth.types';
import { PROVIDER_CONFIGS, type Provider } from './agent.types';

/**
 * Get available providers and their models
 * GET /api/ai/agent/providers
 */
export async function getProviders(req: AuthRequest, res: Response) {
  const availableProviders = agentService.getAvailableProviders();

  const providers = availableProviders.map((p) => ({
    id: p,
    name: PROVIDER_CONFIGS[p].name,
    models: agentService.getProviderModels(p),
  }));

  res.json({ providers });
}

/**
 * Create new chat session
 * POST /api/ai/agent/sessions
 */
export async function createSession(req: AuthRequest, res: Response) {
  const { provider = 'openai', model = 'gpt-4o-mini' } = req.body;

  if (!agentService.isProviderAvailable(provider)) {
    throw new ValidationError(`Provider ${provider} not available`);
  }

  const models = agentService.getProviderModels(provider);
  if (!models.includes(model)) {
    throw new ValidationError(`Model ${model} not available for ${provider}`);
  }

  const session = await agentService.createSession(req.userId!, provider, model);

  res.status(201).json({ session });
}

/**
 * Get user's sessions
 * GET /api/ai/agent/sessions
 */
export async function getSessions(req: AuthRequest, res: Response) {
  const sessions = await storage.getUserAgentSessions(req.userId!);
  res.json({ sessions });
}

/**
 * Get session with messages
 * GET /api/ai/agent/sessions/:sessionId
 */
export async function getSession(req: AuthRequest, res: Response) {
  const { sessionId } = req.params;

  const session = await storage.getAgentSession(sessionId);
  if (!session) {
    throw new NotFoundError('Session not found');
  }

  if (session.userId !== req.userId) {
    throw new NotFoundError('Session not found');
  }

  const messages = await storage.getSessionMessages(sessionId);

  res.json({ session, messages });
}

/**
 * Delete session
 * DELETE /api/ai/agent/sessions/:sessionId
 */
export async function deleteSession(req: AuthRequest, res: Response) {
  const { sessionId } = req.params;

  const session = await storage.getAgentSession(sessionId);
  if (!session) {
    throw new NotFoundError('Session not found');
  }

  if (session.userId !== req.userId) {
    throw new NotFoundError('Session not found');
  }

  await storage.deleteAgentSession(sessionId);

  res.json({ message: 'Session deleted' });
}

/**
 * Send chat message
 * POST /api/ai/agent/chat
 */
export async function chat(req: AuthRequest, res: Response) {
  const { sessionId, message, systemPrompt } = req.body;

  if (!sessionId) {
    throw new ValidationError('Session ID is required');
  }

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    throw new ValidationError('Message is required');
  }

  if (message.length > 10000) {
    throw new ValidationError('Message too long (max 10000 characters)');
  }

  const result = await agentService.chat(req.userId!, sessionId, message, systemPrompt);

  res.json({
    message: result.response,
    tokenUsage: {
      inputTokens: result.inputTokens,
      outputTokens: result.outputTokens,
      cost: result.cost,
    },
  });
}

/**
 * Get user's token usage statistics
 * GET /api/ai/agent/usage
 */
export async function getUsage(req: AuthRequest, res: Response) {
  const monthlyUsage = await agentService.getMonthlyUsage(req.userId!);

  res.json({
    period: new Date().toISOString().slice(0, 7),
    ...monthlyUsage,
  });
}

/**
 * Update session (e.g., rename)
 * PATCH /api/ai/agent/sessions/:sessionId
 */
export async function updateSession(req: AuthRequest, res: Response) {
  const { sessionId } = req.params;
  const { title } = req.body;

  const session = await storage.getAgentSession(sessionId);
  if (!session) {
    throw new NotFoundError('Session not found');
  }

  if (session.userId !== req.userId) {
    throw new NotFoundError('Session not found');
  }

  const updated = await storage.updateAgentSession(sessionId, { title });

  res.json({ session: updated });
}
```

**Step 2: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 3: Commit**

```bash
git add server/features/ai/agent.handlers.ts
git commit -m "feat(ai): add agent request handlers"
```

---

## Task 6: Create Agent Validation Schemas

**Files:**
- Create: `server/features/ai/agent.schema.ts`

**Step 1: Define schemas**

```typescript
import { z } from 'zod';

export const createSession = z.object({
  provider: z.enum(['openai', 'anthropic', 'google']).optional(),
  model: z.string().optional(),
});

export const chat = z.object({
  sessionId: z.string().min(1, 'Session ID is required'),
  message: z.string().min(1, 'Message is required').max(10000, 'Message too long'),
  systemPrompt: z.string().max(5000).optional(),
});

export const updateSession = z.object({
  title: z.string().min(1).max(100).optional(),
});

export type CreateSessionInput = z.infer<typeof createSession>;
export type ChatInput = z.infer<typeof chat>;
export type UpdateSessionInput = z.infer<typeof updateSession>;
```

**Step 2: Commit**

```bash
git add server/features/ai/agent.schema.ts
git commit -m "feat(ai): add agent validation schemas"
```

---

## Task 7: Create Agent Routes

**Files:**
- Create: `server/features/ai/agent.routes.ts`

**Step 1: Create routes**

```typescript
import { Router } from 'express';
import { authenticate } from '../../shared/middleware/auth';
import { validate } from '../../shared/middleware/validate';
import { asyncHandler } from '../../shared/middleware/async-handler';
import * as handlers from './agent.handlers';
import * as schemas from './agent.schema';

export const agentRouter = Router();

// Provider info
agentRouter.get('/providers', authenticate, asyncHandler(handlers.getProviders));

// Session management
agentRouter.post(
  '/sessions',
  authenticate,
  validate(schemas.createSession),
  asyncHandler(handlers.createSession)
);

agentRouter.get('/sessions', authenticate, asyncHandler(handlers.getSessions));

agentRouter.get('/sessions/:sessionId', authenticate, asyncHandler(handlers.getSession));

agentRouter.patch(
  '/sessions/:sessionId',
  authenticate,
  validate(schemas.updateSession),
  asyncHandler(handlers.updateSession)
);

agentRouter.delete('/sessions/:sessionId', authenticate, asyncHandler(handlers.deleteSession));

// Chat
agentRouter.post('/chat', authenticate, validate(schemas.chat), asyncHandler(handlers.chat));

// Usage statistics
agentRouter.get('/usage', authenticate, asyncHandler(handlers.getUsage));
```

**Step 2: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 3: Commit**

```bash
git add server/features/ai/agent.routes.ts
git commit -m "feat(ai): add agent routes"
```

---

## Task 8: Register Agent Routes in Server

**Files:**
- Modify: `server/routes.ts`

**Step 1: Import agent router**

Add import:

```typescript
import { agentRouter } from './features/ai/agent.routes';
import { agentService } from './features/ai/agent.service';
```

**Step 2: Register route**

Add after support router:

```typescript
app.use('/api/ai/agent', agentRouter);
```

**Step 3: Initialize agent service**

Add initialization:

```typescript
agentService.initialize();
```

**Step 4: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 5: Commit**

```bash
git add server/routes.ts
git commit -m "feat(ai): register agent routes and initialize service"
```

---

## Task 9: Create Frontend Agent API Hook

**Files:**
- Create: `client/src/app/features/agent/hooks/use-agent-api.tsx`

**Step 1: Create hooks directory**

```bash
mkdir -p client/src/app/features/agent/hooks
```

**Step 2: Create the hook**

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/shared/lib/queryClient';
import { useToast } from '@/shared/hooks/use-toast';

interface Provider {
  id: string;
  name: string;
  models: string[];
}

interface Session {
  id: string;
  title: string;
  provider: string;
  model: string;
  createdAt: string;
  updatedAt: string;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
  cost: number;
}

interface UsageStats {
  period: string;
  totalInputTokens: number;
  totalOutputTokens: number;
  totalCost: number;
}

// Get available providers
export function useProviders() {
  return useQuery<{ providers: Provider[] }>({
    queryKey: ['/api/ai/agent/providers'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/ai/agent/providers', undefined);
      if (!res.ok) throw new Error('Failed to fetch providers');
      return res.json();
    },
  });
}

// Get user sessions
export function useSessions() {
  return useQuery<{ sessions: Session[] }>({
    queryKey: ['/api/ai/agent/sessions'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/ai/agent/sessions', undefined);
      if (!res.ok) throw new Error('Failed to fetch sessions');
      return res.json();
    },
  });
}

// Get single session with messages
export function useSession(sessionId: string | null) {
  return useQuery<{ session: Session; messages: Message[] }>({
    queryKey: ['/api/ai/agent/sessions', sessionId],
    queryFn: async () => {
      if (!sessionId) throw new Error('No session ID');
      const res = await apiRequest('GET', `/api/ai/agent/sessions/${sessionId}`, undefined);
      if (!res.ok) throw new Error('Failed to fetch session');
      return res.json();
    },
    enabled: !!sessionId,
  });
}

// Create new session
export function useCreateSession() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: { provider?: string; model?: string }) => {
      const res = await apiRequest('POST', '/api/ai/agent/sessions', data);
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to create session');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/ai/agent/sessions'] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

// Delete session
export function useDeleteSession() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (sessionId: string) => {
      const res = await apiRequest('DELETE', `/api/ai/agent/sessions/${sessionId}`, undefined);
      if (!res.ok) throw new Error('Failed to delete session');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/ai/agent/sessions'] });
      toast({
        title: 'Success',
        description: 'Session deleted',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

// Send chat message
export function useSendMessage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation<
    { message: string; tokenUsage: TokenUsage },
    Error,
    { sessionId: string; message: string; systemPrompt?: string }
  >({
    mutationFn: async (data) => {
      const res = await apiRequest('POST', '/api/ai/agent/chat', data);
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to send message');
      }
      return res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['/api/ai/agent/sessions', variables.sessionId],
      });
      queryClient.invalidateQueries({ queryKey: ['/api/ai/agent/usage'] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

// Get usage statistics
export function useUsageStats() {
  return useQuery<UsageStats>({
    queryKey: ['/api/ai/agent/usage'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/ai/agent/usage', undefined);
      if (!res.ok) throw new Error('Failed to fetch usage');
      return res.json();
    },
  });
}
```

**Step 3: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 4: Commit**

```bash
git add client/src/app/features/agent/hooks/
git commit -m "feat(ai): add React hooks for agent API"
```

---

## Task 10: Final Verification

**Files:**
- None (verification only)

**Step 1: Run type check**

```bash
npm run check
```

Expected: PASS (no errors in AI files)

**Step 2: Push schema to database**

```bash
npm run db:push
```

Expected: Tables created

**Step 3: Start dev server**

```bash
npm run dev
```

Test endpoints (requires OPENAI_API_KEY):
- GET `/api/ai/agent/providers` - Should list available providers
- POST `/api/ai/agent/sessions` - Should create session
- GET `/api/ai/agent/sessions` - Should list sessions
- GET `/api/ai/agent/usage` - Should show usage stats

**Step 4: Commit any remaining changes**

```bash
git add -A
git status
git log --oneline HEAD~10..HEAD
```

---

## Summary

This plan implements:

1. **Database Schema** - Tables for sessions, messages, token usage
2. **Storage Methods** - CRUD for sessions, messages, usage tracking
3. **Agent Types** - Provider configs, cost tables, request/response types
4. **Agent Service** - Multi-provider support, chat logic, cost calculation
5. **API Endpoints** - Session management, chat, usage statistics
6. **Frontend Hooks** - React Query hooks for all agent operations

**What's ready:**
- Complete backend infrastructure for AI Agent
- Multi-provider support (OpenAI, Anthropic, Google)
- Session persistence with message history
- Token usage tracking and cost calculation
- API endpoints for frontend integration

**What needs setup:**
- `OPENAI_API_KEY` (required)
- `ANTHROPIC_API_KEY` (optional)
- `GOOGLE_AI_API_KEY` (optional)

**What's NOT included (frontend responsibility):**
- Updating AIAgentDashboard.tsx to use real API
- This is intentional to keep backend focused

**Estimated time:** 60-90 minutes for implementation.
