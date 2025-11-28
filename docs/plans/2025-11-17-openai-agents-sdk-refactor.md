# OpenAI Agents SDK Refactor - Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Refactor the AI Agent backend to use OpenAI's official Agents SDK instead of custom session management, simplifying the codebase significantly.

**Architecture:**
- OpenAI Agents SDK (`@openai/agents`) handles agent logic, conversation history, and tool execution
- Thin Express wrapper for API endpoints
- Existing DB tables repurposed for conversation history persistence (optional billing/analytics)
- Single OpenAI provider (SDK doesn't support multi-provider; can add later via adapters)

**Tech Stack:** @openai/agents, zod@3, Express.js, PostgreSQL/Drizzle ORM

---

## Task 1: Clean Up Multi-Provider Code (No Longer Needed)

**Files:**
- Delete content from: `server/features/ai/agent.types.ts`
- Keep file but simplify

**Step 1: Replace multi-provider types with SDK-focused types**

Replace entire content of `server/features/ai/agent.types.ts`:

```typescript
// OpenAI Agents SDK types
export interface AgentConfig {
  name: string;
  instructions: string;
  model?: string;
}

// Cost per 1M tokens (in USD) - for usage tracking
export const TOKEN_COSTS: Record<string, { input: number; output: number }> = {
  'gpt-4o': { input: 5.0, output: 15.0 },
  'gpt-4o-mini': { input: 0.15, output: 0.6 },
};

export interface ChatRequest {
  message: string;
  conversationId?: string; // Optional: for persisting conversations
}

export interface ChatResponse {
  message: string;
  conversationId: string;
}
```

**Step 2: Commit**

```bash
git add server/features/ai/agent.types.ts
git commit -m "refactor(ai): simplify types for OpenAI Agents SDK"
```

---

## Task 2: Install OpenAI Agents SDK

**Files:**
- Modify: `package.json`

**Step 1: Install dependencies**

```bash
npm install @openai/agents zod@3
```

**Step 2: Verify installation**

```bash
npm ls @openai/agents
```

Expected: Shows @openai/agents in dependency tree

**Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "feat(ai): add OpenAI Agents SDK dependency"
```

---

## Task 3: Create Simple Agent Service Using SDK

**Files:**
- Create: `server/features/ai/agent.service.ts`

**Step 1: Create minimal agent service**

```typescript
import { Agent, run } from '@openai/agents';
import { storage } from '../../shared/storage';

const DEFAULT_INSTRUCTIONS = `You are a helpful AI assistant. You provide clear, concise, and accurate responses.`;

class AgentService {
  private agent: Agent;

  constructor() {
    this.agent = new Agent({
      name: 'SaaSAssistant',
      instructions: DEFAULT_INSTRUCTIONS,
      model: 'gpt-4o-mini',
    });
  }

  /**
   * Send a message and get a response using OpenAI Agents SDK
   */
  async chat(
    userId: string,
    message: string,
    conversationId?: string
  ): Promise<{ response: string; conversationId: string }> {
    // Create or get conversation
    let session;
    if (conversationId) {
      session = await storage.getAgentSession(conversationId);
      if (!session || session.userId !== userId) {
        throw new Error('Session not found or unauthorized');
      }
    } else {
      session = await storage.createAgentSession({
        userId,
        title: message.substring(0, 50) + (message.length > 50 ? '...' : ''),
        provider: 'openai',
        model: 'gpt-4o-mini',
      });
    }

    // Get conversation history
    const history = await storage.getSessionMessages(session.id);

    // Build messages array for context
    const messages: Array<{ role: 'user' | 'assistant'; content: string }> = history.map(
      (msg) => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      })
    );

    // Add current message
    messages.push({ role: 'user', content: message });

    // Run agent with full context
    const contextString = messages
      .map((m) => `${m.role}: ${m.content}`)
      .join('\n');

    const result = await run(this.agent, contextString);

    const responseText = result.finalOutput || 'No response generated';

    // Save messages to database
    await storage.addAgentMessage({
      sessionId: session.id,
      role: 'user',
      content: message,
    });

    await storage.addAgentMessage({
      sessionId: session.id,
      role: 'assistant',
      content: responseText,
    });

    // Update session timestamp
    await storage.updateAgentSession(session.id, {});

    return {
      response: responseText,
      conversationId: session.id,
    };
  }

  /**
   * Get user's conversation sessions
   */
  async getSessions(userId: string) {
    return storage.getUserAgentSessions(userId);
  }

  /**
   * Get messages for a session
   */
  async getSessionMessages(userId: string, sessionId: string) {
    const session = await storage.getAgentSession(sessionId);
    if (!session || session.userId !== userId) {
      throw new Error('Session not found or unauthorized');
    }
    return storage.getSessionMessages(sessionId);
  }

  /**
   * Delete a session
   */
  async deleteSession(userId: string, sessionId: string) {
    const session = await storage.getAgentSession(sessionId);
    if (!session || session.userId !== userId) {
      throw new Error('Session not found or unauthorized');
    }
    return storage.deleteAgentSession(sessionId);
  }
}

export const agentService = new AgentService();
```

**Step 2: Run type check**

```bash
npm run check 2>&1 | grep -E "^server/features/ai" | head -20
```

Expected: No errors in agent.service.ts (ignore unrelated test errors)

**Step 3: Commit**

```bash
git add server/features/ai/agent.service.ts
git commit -m "feat(ai): add agent service using OpenAI Agents SDK"
```

---

## Task 4: Create Simple Handlers

**Files:**
- Create: `server/features/ai/agent.handlers.ts`

**Step 1: Create handlers**

```typescript
import { Response } from 'express';
import { agentService } from './agent.service';
import { NotFoundError } from '../../shared/lib/errors';
import type { AuthRequest } from '../auth/auth.types';

/**
 * Send chat message
 * POST /api/ai/chat
 */
export async function chat(req: AuthRequest, res: Response) {
  const { message, conversationId } = req.body;

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    return res.status(400).json({ error: 'Message is required' });
  }

  if (message.length > 10000) {
    return res.status(400).json({ error: 'Message too long (max 10000 characters)' });
  }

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
    throw new NotFoundError('Session not found');
  }
}
```

**Step 2: Commit**

```bash
git add server/features/ai/agent.handlers.ts
git commit -m "feat(ai): add simplified agent handlers"
```

---

## Task 5: Create Validation Schema (Simplified)

**Files:**
- Create: `server/features/ai/agent.schema.ts`

**Step 1: Create minimal schema**

```typescript
import { z } from 'zod';

export const chat = z.object({
  message: z.string().min(1, 'Message is required').max(10000, 'Message too long'),
  conversationId: z.string().optional(),
});

export type ChatInput = z.infer<typeof chat>;
```

**Step 2: Commit**

```bash
git add server/features/ai/agent.schema.ts
git commit -m "feat(ai): add simplified validation schema"
```

---

## Task 6: Create Routes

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

// Chat endpoint
agentRouter.post('/chat', authenticate, validate(schemas.chat), asyncHandler(handlers.chat));

// Session management
agentRouter.get('/sessions', authenticate, asyncHandler(handlers.getSessions));
agentRouter.get('/sessions/:sessionId', authenticate, asyncHandler(handlers.getSession));
agentRouter.delete('/sessions/:sessionId', authenticate, asyncHandler(handlers.deleteSession));
```

**Step 2: Commit**

```bash
git add server/features/ai/agent.routes.ts
git commit -m "feat(ai): add agent routes"
```

---

## Task 7: Register Routes

**Files:**
- Modify: `server/routes.ts`

**Step 1: Find where to add import**

Look for existing router imports at the top.

**Step 2: Add import**

```typescript
import { agentRouter } from './features/ai/agent.routes';
```

**Step 3: Register route**

Add in the registerRoutes function:

```typescript
app.use('/api/ai', agentRouter);
```

**Step 4: Run type check**

```bash
npm run check 2>&1 | grep -E "server/routes" | head -10
```

Expected: No errors

**Step 5: Commit**

```bash
git add server/routes.ts
git commit -m "feat(ai): register agent routes"
```

---

## Task 8: Update Frontend API Hook (Simplified)

**Files:**
- Create: `client/src/app/features/agent/hooks/use-agent.tsx`

**Step 1: Create simplified hook**

```typescript
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@shared/lib/queryClient';
import { useToast } from '@shared/hooks/use-toast';
import { useState } from 'react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

interface Session {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export function useAgent() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  // Get sessions
  const sessionsQuery = useQuery({
    queryKey: ['/api/ai/sessions'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/ai/sessions', undefined);
      if (!res.ok) throw new Error('Failed to fetch sessions');
      const data = await res.json();
      return data.sessions as Session[];
    },
  });

  // Get current session messages
  const messagesQuery = useQuery({
    queryKey: ['/api/ai/sessions', currentSessionId],
    queryFn: async () => {
      if (!currentSessionId) return { messages: [] };
      const res = await apiRequest('GET', `/api/ai/sessions/${currentSessionId}`, undefined);
      if (!res.ok) throw new Error('Failed to fetch messages');
      const data = await res.json();
      return data.messages as Message[];
    },
    enabled: !!currentSessionId,
  });

  // Send message
  const sendMessage = useMutation({
    mutationFn: async (message: string) => {
      const res = await apiRequest('POST', '/api/ai/chat', {
        message,
        conversationId: currentSessionId || undefined,
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to send message');
      }
      return res.json();
    },
    onSuccess: (data) => {
      setCurrentSessionId(data.conversationId);
      queryClient.invalidateQueries({ queryKey: ['/api/ai/sessions'] });
      queryClient.invalidateQueries({
        queryKey: ['/api/ai/sessions', data.conversationId],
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

  // Delete session
  const deleteSession = useMutation({
    mutationFn: async (sessionId: string) => {
      const res = await apiRequest('DELETE', `/api/ai/sessions/${sessionId}`, undefined);
      if (!res.ok) throw new Error('Failed to delete session');
      return res.json();
    },
    onSuccess: () => {
      setCurrentSessionId(null);
      queryClient.invalidateQueries({ queryKey: ['/api/ai/sessions'] });
      toast({ title: 'Success', description: 'Session deleted' });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const startNewSession = () => {
    setCurrentSessionId(null);
  };

  return {
    sessions: sessionsQuery.data || [],
    messages: messagesQuery.data || [],
    currentSessionId,
    setCurrentSessionId,
    sendMessage,
    deleteSession,
    startNewSession,
    isLoading: sendMessage.isPending,
    isFetchingSessions: sessionsQuery.isLoading,
    isFetchingMessages: messagesQuery.isLoading,
  };
}
```

**Step 2: Create hooks directory**

```bash
mkdir -p client/src/app/features/agent/hooks
```

**Step 3: Commit**

```bash
git add client/src/app/features/agent/hooks/use-agent.tsx
git commit -m "feat(ai): add simplified agent hook using React Query"
```

---

## Task 9: Update Frontend Component to Use Real API

**Files:**
- Modify: `client/src/app/features/agent/AIAgentDashboard.tsx`

**Step 1: Replace mock implementation with real API**

Replace entire file:

```typescript
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/components/ui/card';
import { Button } from '@shared/components/ui/button';
import { Input } from '@shared/components/ui/input';
import { ScrollArea } from '@shared/components/ui/scroll-area';
import { Badge } from '@shared/components/ui/badge';
import { Send, Sparkles, Trash2, Plus } from 'lucide-react';
import { useAgent } from './hooks/use-agent';
import { Loader2 } from 'lucide-react';

export function AIAgentDashboard() {
  const { t } = useTranslation('agent');
  const [input, setInput] = useState('');
  const {
    sessions,
    messages,
    currentSessionId,
    setCurrentSessionId,
    sendMessage,
    deleteSession,
    startNewSession,
    isLoading,
  } = useAgent();

  const handleSend = () => {
    if (!input.trim() || isLoading) return;
    sendMessage.mutate(input);
    setInput('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-8rem)]">
      {/* Sessions sidebar */}
      <Card className="lg:col-span-1">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">{t('sessions') || 'Sessions'}</CardTitle>
          <Button variant="outline" size="sm" onClick={startNewSession}>
            <Plus className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {sessions.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('noSessions') || 'No sessions yet'}</p>
          ) : (
            sessions.map((session) => (
              <div
                key={session.id}
                className={`p-2 rounded cursor-pointer flex justify-between items-center ${
                  currentSessionId === session.id ? 'bg-accent' : 'hover:bg-accent/50'
                }`}
                onClick={() => setCurrentSessionId(session.id)}
              >
                <span className="text-sm truncate flex-1">{session.title}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteSession.mutate(session.id);
                  }}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Chat area */}
      <Card className="lg:col-span-3 flex flex-col">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            {t('chatInterface') || 'Chat Interface'}
            <Badge variant="secondary">OpenAI Agents SDK</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col p-0">
          <ScrollArea className="flex-1 px-4">
            <div className="space-y-4 pb-4">
              {messages.length === 0 ? (
                <div className="flex items-center justify-center h-64 text-muted-foreground">
                  <div className="text-center space-y-2">
                    <Sparkles className="h-12 w-12 mx-auto opacity-50" />
                    <p className="text-sm">{t('startConversation') || 'Start a conversation'}</p>
                  </div>
                </div>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    data-testid={`message-${message.role}`}
                  >
                    <div
                      className={`max-w-2xl rounded-lg px-4 py-3 ${
                        message.role === 'user'
                          ? 'bg-primary text-primary-foreground ml-auto'
                          : 'bg-muted'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    </div>
                  </div>
                ))
              )}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-muted rounded-lg px-4 py-3">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
          <div className="border-t p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex gap-2"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('inputPlaceholder') || 'Type your message...'}
                disabled={isLoading}
                data-testid="input-agent-message"
              />
              <Button
                type="submit"
                disabled={isLoading || !input.trim()}
                data-testid="button-send-agent-message"
                className="hover-elevate active-elevate-2"
              >
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
```

**Step 2: Run type check**

```bash
npm run check 2>&1 | grep -E "client/src/app/features/agent" | head -10
```

Expected: No errors

**Step 3: Commit**

```bash
git add client/src/app/features/agent/AIAgentDashboard.tsx
git commit -m "feat(ai): connect frontend to real API with session management"
```

---

## Task 10: Final Verification

**Files:** None (testing only)

**Step 1: Type check entire project**

```bash
npm run check 2>&1 | head -50
```

Expected: No new errors in AI feature files

**Step 2: Verify OPENAI_API_KEY is set**

Check that OPENAI_API_KEY is in Replit Secrets.

**Step 3: Test endpoints manually**

With server running:

```bash
# Test chat (requires auth session)
curl -X GET http://localhost:5000/api/ai/sessions \
  -H "Cookie: <your-session-cookie>"
```

Expected: Returns `{ sessions: [] }`

**Step 4: Clean up old plan**

Rename old plan to indicate it's superseded:

```bash
mv docs/plans/2025-11-17-ai-agent-dashboard-backend.md docs/plans/2025-11-17-ai-agent-dashboard-backend-SUPERSEDED.md
```

**Step 5: Final commit**

```bash
git add -A
git status
git log --oneline HEAD~10..HEAD
```

---

## Summary

This refactored plan:

1. **Removes** - Multi-provider complexity (OpenAI SDK only)
2. **Simplifies** - Uses SDK's agent loop instead of manual message management
3. **Keeps** - Database tables for conversation persistence (useful for history)
4. **Adds** - Real OpenAI Agents SDK integration
5. **Updates** - Frontend to use real API instead of mock

**What's NOT deleted:**
- Database tables (agentSessions, agentMessages, tokenUsage) - useful for persistence
- Storage methods - needed for conversation history

**What's simplified:**
- No multi-provider support (can add later)
- No manual token counting (SDK handles)
- No complex session management (SDK + DB hybrid)
- ~70% less custom code

**Prerequisites:**
- `OPENAI_API_KEY` in Replit Secrets

**Estimated time:** 30-45 minutes (vs 60-90 for old plan)
