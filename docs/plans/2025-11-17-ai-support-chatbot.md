# AI Support Chatbot - Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a context-aware AI support chatbot that reads knowledge from `.md` files and provides helpful responses based on user context (name, subscription tier).

**Architecture:**
- OpenAI GPT-4o-mini for responses (cost-effective)
- Knowledge base loaded from `/docs/knowledge/*.md` files
- RAG pattern: inject relevant docs into system prompt
- User context injection (name, tier, join date)
- Streaming responses for better UX

**Tech Stack:** OpenAI SDK (already installed), Express.js, React, Server-Sent Events

---

## Task 1: Create Knowledge Base Folder

**Files:**
- Create: `docs/knowledge/README.md`
- Create: `docs/knowledge/getting-started.md`
- Create: `docs/knowledge/billing-faq.md`

**Step 1: Create knowledge directory**

```bash
mkdir -p docs/knowledge
```

**Step 2: Create README for knowledge base**

```markdown
# Support Chatbot Knowledge Base

This folder contains markdown files that the AI support chatbot uses to answer user questions.

## How to Add Knowledge

1. Create a `.md` file in this folder
2. Use clear headings and structure
3. Include common questions and answers
4. The chatbot will automatically use these files

## File Guidelines

- Use descriptive filenames (e.g., `billing-faq.md`, `features-overview.md`)
- Structure content with headers (##, ###)
- Include FAQ sections where appropriate
- Keep information concise and accurate

## Files

- `getting-started.md` - Initial setup and first steps
- `billing-faq.md` - Common billing questions
- Add more files as needed
```

**Step 3: Create getting-started.md**

```markdown
# Getting Started Guide

## Welcome

Welcome to our SaaS platform! This guide will help you get started.

## First Steps

1. **Complete Your Profile** - Go to Settings → Profile to add your name and avatar
2. **Choose Your Plan** - Visit the Billing page to select a subscription tier
3. **Explore Features** - Check out the Dashboard for available features

## Common Questions

### How do I change my password?

Go to Settings → Account → Click "Change Password". You'll need to enter your current password and your new password.

### How do I upgrade my plan?

Visit Settings → Billing → "View Plans" to see available plans and upgrade options.

### How do I contact support?

You're talking to our AI support assistant right now! For complex issues, we'll connect you with a human agent.

## Features by Plan

### Free Tier
- Basic dashboard access
- Community features
- Limited API calls

### Pro Tier ($29/month)
- Everything in Free
- Advanced analytics
- Priority support
- Higher API limits

### Enterprise Tier ($99/month)
- Everything in Pro
- Custom integrations
- Dedicated support
- Unlimited API calls
```

**Step 4: Create billing-faq.md**

```markdown
# Billing & Subscription FAQ

## Payment Questions

### What payment methods do you accept?
We accept all major credit cards (Visa, Mastercard, American Express) through Stripe.

### How do I update my payment method?
Go to Settings → Billing → "Manage Billing" to access the Stripe Customer Portal where you can update your payment information.

### When will I be charged?
You'll be charged at the start of each billing cycle (monthly or yearly depending on your plan).

## Plan Changes

### How do I upgrade my plan?
1. Go to Settings → Billing
2. Click "View Plans"
3. Select your desired plan
4. Complete the checkout process

### Can I downgrade my plan?
Yes! Downgrades take effect at the end of your current billing period. Go to Billing → View Plans and select a lower tier.

### What happens to my data if I downgrade?
Your data is preserved. However, you may lose access to certain features specific to higher tiers.

## Cancellation

### How do I cancel my subscription?
Go to Settings → Billing → "Manage Billing" → Cancel Subscription. Your access continues until the end of the billing period.

### Can I get a refund?
We offer prorated refunds for annual plans cancelled within the first 30 days. Contact support for assistance.

## Billing Issues

### I was charged incorrectly
Please contact support immediately. We'll investigate and process any necessary refunds.

### My payment failed
Check your payment method in the Stripe Customer Portal. Ensure your card is valid and has sufficient funds.
```

**Step 5: Commit**

```bash
git add docs/knowledge/
git commit -m "feat(ai): add knowledge base folder for support chatbot"
```

---

## Task 2: Create AI Service Configuration

**Files:**
- Modify: `server/shared/lib/config.ts`

**Step 1: Add AI config section**

Add to the config schema (after auth section):

```typescript
ai: z.object({
  openaiApiKey: z.string().optional(),
  supportModel: z.string().default('gpt-4o-mini'),
  maxTokens: z.number().default(1000),
  temperature: z.number().default(0.7),
}).default({}),
```

**Step 2: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 3: Commit**

```bash
git add server/shared/lib/config.ts
git commit -m "feat(ai): add AI configuration options"
```

---

## Task 3: Create Knowledge Loader Service

**Files:**
- Create: `server/features/ai/knowledge.service.ts`

**Step 1: Create AI features directory**

```bash
mkdir -p server/features/ai
```

**Step 2: Create knowledge loader**

```typescript
import fs from 'fs';
import path from 'path';

interface KnowledgeDocument {
  filename: string;
  content: string;
  title: string;
}

/**
 * Knowledge Base Loader
 * Reads .md files from /docs/knowledge/ and provides them for RAG
 */
class KnowledgeService {
  private knowledgeBase: KnowledgeDocument[] = [];
  private lastLoaded: Date | null = null;
  private cacheDuration = 5 * 60 * 1000; // 5 minutes

  /**
   * Load all markdown files from knowledge directory
   */
  async loadKnowledge(): Promise<void> {
    const knowledgePath = path.join(process.cwd(), 'docs', 'knowledge');

    if (!fs.existsSync(knowledgePath)) {
      console.warn('[Knowledge] Knowledge directory not found:', knowledgePath);
      this.knowledgeBase = [];
      return;
    }

    const files = fs.readdirSync(knowledgePath).filter((f) => f.endsWith('.md'));

    this.knowledgeBase = files.map((filename) => {
      const filePath = path.join(knowledgePath, filename);
      const content = fs.readFileSync(filePath, 'utf-8');
      const title = this.extractTitle(content) || filename.replace('.md', '');

      return { filename, content, title };
    });

    this.lastLoaded = new Date();
    console.log(`[Knowledge] Loaded ${this.knowledgeBase.length} documents`);
  }

  /**
   * Extract title from markdown (first # heading)
   */
  private extractTitle(content: string): string | null {
    const match = content.match(/^#\s+(.+)$/m);
    return match ? match[1] : null;
  }

  /**
   * Get all knowledge as formatted string for system prompt
   */
  async getKnowledgeContext(): Promise<string> {
    // Reload if cache expired
    if (!this.lastLoaded || Date.now() - this.lastLoaded.getTime() > this.cacheDuration) {
      await this.loadKnowledge();
    }

    if (this.knowledgeBase.length === 0) {
      return 'No knowledge base documents available.';
    }

    const contextParts = this.knowledgeBase.map((doc) => {
      return `--- ${doc.title} ---\n${doc.content}`;
    });

    return contextParts.join('\n\n');
  }

  /**
   * Search knowledge base for relevant documents
   * Simple keyword matching (can be enhanced with embeddings later)
   */
  async searchKnowledge(query: string): Promise<KnowledgeDocument[]> {
    if (!this.lastLoaded || Date.now() - this.lastLoaded.getTime() > this.cacheDuration) {
      await this.loadKnowledge();
    }

    const keywords = query.toLowerCase().split(' ').filter((w) => w.length > 3);

    return this.knowledgeBase.filter((doc) => {
      const content = doc.content.toLowerCase();
      return keywords.some((keyword) => content.includes(keyword));
    });
  }

  /**
   * Get document count
   */
  getDocumentCount(): number {
    return this.knowledgeBase.length;
  }
}

export const knowledgeService = new KnowledgeService();
```

**Step 3: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 4: Commit**

```bash
git add server/features/ai/
git commit -m "feat(ai): add knowledge base loader service"
```

---

## Task 4: Create Support Chat Types

**Files:**
- Create: `server/features/ai/support.types.ts`

**Step 1: Define types**

```typescript
export interface SupportChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: Date;
}

export interface SupportChatRequest {
  message: string;
  conversationHistory?: SupportChatMessage[];
}

export interface SupportChatResponse {
  message: string;
  timestamp: Date;
}

export interface UserContext {
  name: string;
  email: string;
  tier: string;
  joinDate: string;
}
```

**Step 2: Commit**

```bash
git add server/features/ai/support.types.ts
git commit -m "feat(ai): add support chat types"
```

---

## Task 5: Create Support Chat Service

**Files:**
- Create: `server/features/ai/support.service.ts`

**Step 1: Create the service**

```typescript
import OpenAI from 'openai';
import { knowledgeService } from './knowledge.service';
import type { SupportChatMessage, UserContext, SupportChatResponse } from './support.types';

/**
 * Support Chat Service
 * Provides AI-powered support using OpenAI and knowledge base
 */
class SupportChatService {
  private openai: OpenAI | null = null;
  private model: string = 'gpt-4o-mini';
  private maxTokens: number = 1000;

  /**
   * Initialize OpenAI client
   */
  initialize(): void {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      console.warn('[SupportChat] OPENAI_API_KEY not set - support chat disabled');
      return;
    }

    this.openai = new OpenAI({ apiKey });
    console.log('[SupportChat] Initialized with model:', this.model);
  }

  /**
   * Check if service is available
   */
  isAvailable(): boolean {
    return this.openai !== null;
  }

  /**
   * Build system prompt with user context and knowledge
   */
  private async buildSystemPrompt(userContext: UserContext): Promise<string> {
    const knowledge = await knowledgeService.getKnowledgeContext();

    return `You are a helpful customer support assistant for our SaaS platform.

## User Information
- Name: ${userContext.name}
- Email: ${userContext.email}
- Subscription Tier: ${userContext.tier}
- Member Since: ${userContext.joinDate}

## Your Behavior
- Be friendly and professional
- Provide accurate information based on the knowledge base
- If you don't know something, say so and offer to connect them with human support
- Keep responses concise but helpful
- Use the user's name occasionally to personalize responses
- Consider their subscription tier when answering (e.g., feature availability)

## Knowledge Base
Use the following information to answer questions:

${knowledge}

## Important
- Never make up information not in the knowledge base
- If asked about features not in the knowledge base, suggest checking documentation or contacting support
- For billing issues, always recommend the Stripe Customer Portal
- For technical issues beyond your knowledge, offer human support escalation`;
  }

  /**
   * Send message and get response
   */
  async chat(
    message: string,
    userContext: UserContext,
    conversationHistory: SupportChatMessage[] = []
  ): Promise<SupportChatResponse> {
    if (!this.openai) {
      throw new Error('Support chat service not available. Please configure OPENAI_API_KEY.');
    }

    const systemPrompt = await this.buildSystemPrompt(userContext);

    // Build messages array
    const messages: OpenAI.ChatCompletionMessageParam[] = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.map((msg) => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      })),
      { role: 'user', content: message },
    ];

    try {
      const completion = await this.openai.chat.completions.create({
        model: this.model,
        messages,
        max_tokens: this.maxTokens,
        temperature: 0.7,
      });

      const responseContent = completion.choices[0]?.message?.content || 'I apologize, but I could not generate a response. Please try again.';

      return {
        message: responseContent,
        timestamp: new Date(),
      };
    } catch (error: any) {
      console.error('[SupportChat] Error:', error.message);

      if (error.code === 'insufficient_quota') {
        throw new Error('AI service quota exceeded. Please contact support.');
      }

      throw new Error('Failed to get AI response. Please try again later.');
    }
  }
}

export const supportChatService = new SupportChatService();
```

**Step 2: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 3: Commit**

```bash
git add server/features/ai/support.service.ts
git commit -m "feat(ai): add support chat service with OpenAI integration"
```

---

## Task 6: Create Support Chat Handler

**Files:**
- Create: `server/features/ai/support.handlers.ts`

**Step 1: Create handler**

```typescript
import { Response } from 'express';
import { supportChatService } from './support.service';
import { storage } from '../../shared/storage';
import { ValidationError } from '../../shared/lib/errors';
import type { AuthRequest } from '../auth/auth.types';
import type { UserContext } from './support.types';

/**
 * Handle support chat message
 * POST /api/ai/support/chat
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
    email: user.email,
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
 * GET /api/ai/support/status
 */
export function status(req: AuthRequest, res: Response) {
  res.json({
    available: supportChatService.isAvailable(),
    model: 'gpt-4o-mini',
  });
}
```

**Step 2: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 3: Commit**

```bash
git add server/features/ai/support.handlers.ts
git commit -m "feat(ai): add support chat request handlers"
```

---

## Task 7: Create Support Chat Schema

**Files:**
- Create: `server/features/ai/support.schema.ts`

**Step 1: Create Zod validation schema**

```typescript
import { z } from 'zod';

const messageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().min(1).max(10000),
});

export const chat = z.object({
  message: z.string().min(1, 'Message is required').max(2000, 'Message too long'),
  conversationHistory: z.array(messageSchema).max(50).optional(),
});

export type ChatInput = z.infer<typeof chat>;
```

**Step 2: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 3: Commit**

```bash
git add server/features/ai/support.schema.ts
git commit -m "feat(ai): add Zod validation schema for support chat"
```

---

## Task 8: Create Support Chat Routes

**Files:**
- Create: `server/features/ai/support.routes.ts`

**Step 1: Create routes**

```typescript
import { Router } from 'express';
import { authenticate } from '../../shared/middleware/auth';
import { validate } from '../../shared/middleware/validate';
import { asyncHandler } from '../../shared/middleware/async-handler';
import * as handlers from './support.handlers';
import * as schemas from './support.schema';

export const supportRouter = Router();

/**
 * POST /api/ai/support/chat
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
 * GET /api/ai/support/status
 * Check if support chat is available
 * Requires authentication
 */
supportRouter.get('/status', authenticate, asyncHandler(handlers.status));
```

**Step 2: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 3: Commit**

```bash
git add server/features/ai/support.routes.ts
git commit -m "feat(ai): add support chat routes"
```

---

## Task 9: Register AI Routes in Server

**Files:**
- Modify: `server/routes.ts`

**Step 1: Import support router**

Add import at top:

```typescript
import { supportRouter } from './features/ai/support.routes';
```

**Step 2: Register route**

Add after other route registrations:

```typescript
app.use('/api/ai/support', supportRouter);
```

**Step 3: Initialize support chat service**

Add initialization before route registration:

```typescript
import { supportChatService } from './features/ai/support.service';

// In registerRoutes function, after authProvider setup:
supportChatService.initialize();
```

**Step 4: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 5: Commit**

```bash
git add server/routes.ts
git commit -m "feat(ai): register support chat routes and initialize service"
```

---

## Task 10: Create Frontend Support Chat Hook

**Files:**
- Create: `client/src/app/features/dashboard/hooks/use-support-chat.tsx`

**Step 1: Create hooks directory**

```bash
mkdir -p client/src/app/features/dashboard/hooks
```

**Step 2: Create the hook**

```typescript
import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/shared/lib/queryClient';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: Date;
}

interface ChatResponse {
  message: string;
  timestamp: string;
}

interface StatusResponse {
  available: boolean;
  model: string;
}

export function useSupportChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hi! I'm your AI support assistant. How can I help you today?",
      timestamp: new Date(),
    },
  ]);

  // Check if chat is available
  const { data: status } = useQuery<StatusResponse>({
    queryKey: ['/api/ai/support/status'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/ai/support/status', undefined);
      if (!res.ok) throw new Error('Failed to check status');
      return res.json();
    },
    retry: false,
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      // Add user message immediately
      const userMessage: Message = {
        role: 'user',
        content: message,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);

      // Prepare conversation history (exclude the greeting)
      const conversationHistory = messages.slice(1).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await apiRequest('POST', '/api/ai/support/chat', {
        message,
        conversationHistory,
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to send message');
      }

      return (await res.json()) as ChatResponse;
    },
    onSuccess: (data) => {
      const assistantMessage: Message = {
        role: 'assistant',
        content: data.message,
        timestamp: new Date(data.timestamp),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    },
    onError: (error: Error) => {
      // Add error message as assistant response
      const errorMessage: Message = {
        role: 'assistant',
        content: `Sorry, I encountered an error: ${error.message}. Please try again.`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    },
  });

  const sendMessage = (message: string) => {
    if (message.trim()) {
      sendMessageMutation.mutate(message);
    }
  };

  const clearHistory = () => {
    setMessages([
      {
        role: 'assistant',
        content: "Hi! I'm your AI support assistant. How can I help you today?",
        timestamp: new Date(),
      },
    ]);
  };

  return {
    messages,
    sendMessage,
    clearHistory,
    isLoading: sendMessageMutation.isPending,
    isAvailable: status?.available ?? false,
  };
}
```

**Step 3: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 4: Commit**

```bash
git add client/src/app/features/dashboard/hooks/
git commit -m "feat(ai): add React hook for support chat"
```

---

## Task 11: Update Support Chat Widget to Use Real API

**Files:**
- Modify: `client/src/app/features/dashboard/components/SupportChatWidget.tsx`

**Step 1: Import the hook**

Replace the mock implementation with the real hook. Update imports and remove local state management:

```typescript
import { useState, useRef, useEffect } from "react";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { ScrollArea } from "@/shared/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { MessageCircle, Send, X, Loader2, Trash2 } from "lucide-react";
import { useSupportChat } from "../hooks/use-support-chat";

export function SupportChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const { messages, sendMessage, clearHistory, isLoading, isAvailable } = useSupportChat();

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (inputValue.trim() && !isLoading) {
      sendMessage(inputValue.trim());
      setInputValue("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickQuestions = [
    "How do I upgrade my plan?",
    "How do I change my password?",
    "What features are included?",
  ];

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!isOpen ? (
        <Button
          onClick={() => setIsOpen(true)}
          size="lg"
          className="rounded-full h-14 w-14 shadow-lg"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      ) : (
        <Card className="w-96 h-[600px] flex flex-col shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-lg font-semibold">Support Chat</CardTitle>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={clearHistory}
                title="Clear history"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>

          <CardContent className="flex-1 overflow-hidden p-0">
            <ScrollArea className="h-full p-4" ref={scrollRef}>
              <div className="space-y-4">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex gap-2 ${
                      message.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {message.role === "assistant" && (
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                          AI
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <div
                      className={`rounded-lg px-3 py-2 max-w-[80%] ${
                        message.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted"
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex gap-2 justify-start">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                        AI
                      </AvatarFallback>
                    </Avatar>
                    <div className="bg-muted rounded-lg px-3 py-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </div>
                  </div>
                )}

                {/* Quick questions (only show at start) */}
                {messages.length === 1 && !isLoading && (
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">Quick questions:</p>
                    {quickQuestions.map((q, i) => (
                      <Button
                        key={i}
                        variant="outline"
                        size="sm"
                        className="w-full justify-start text-left h-auto py-2"
                        onClick={() => sendMessage(q)}
                      >
                        {q}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>

          <CardFooter className="p-4 pt-2">
            {!isAvailable ? (
              <p className="text-sm text-muted-foreground text-center w-full">
                Support chat is currently unavailable. Please check back later.
              </p>
            ) : (
              <div className="flex w-full gap-2">
                <Input
                  placeholder="Type your message..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={isLoading}
                />
                <Button
                  size="icon"
                  onClick={handleSend}
                  disabled={!inputValue.trim() || isLoading}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            )}
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
```

**Step 2: Run type check**

```bash
npm run check
```

Expected: PASS

**Step 3: Commit**

```bash
git add client/src/app/features/dashboard/components/SupportChatWidget.tsx
git commit -m "feat(ai): connect support chat widget to real API"
```

---

## Task 12: Write Tests for Support Chat Service

**Files:**
- Create: `server/features/ai/__tests__/support.service.test.ts`

**Step 1: Create test directory**

```bash
mkdir -p server/features/ai/__tests__
```

**Step 2: Create test file**

```typescript
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock OpenAI before importing service
vi.mock('openai', () => ({
  default: vi.fn().mockImplementation(() => ({
    chat: {
      completions: {
        create: vi.fn(),
      },
    },
  })),
}));

// Mock knowledge service
vi.mock('../knowledge.service', () => ({
  knowledgeService: {
    getKnowledgeContext: vi.fn().mockResolvedValue('Test knowledge content'),
  },
}));

describe('SupportChatService', () => {
  let supportChatService: any;
  let mockOpenAI: any;

  beforeEach(async () => {
    process.env.OPENAI_API_KEY = 'test-key';
    vi.resetModules();

    const OpenAI = (await import('openai')).default;
    mockOpenAI = new OpenAI({ apiKey: 'test' });

    const module = await import('../support.service');
    supportChatService = module.supportChatService;
    supportChatService.initialize();
  });

  afterEach(() => {
    delete process.env.OPENAI_API_KEY;
    vi.clearAllMocks();
  });

  describe('initialize', () => {
    it('should initialize with API key', () => {
      expect(supportChatService.isAvailable()).toBe(true);
    });

    it('should not initialize without API key', async () => {
      delete process.env.OPENAI_API_KEY;
      vi.resetModules();

      const module = await import('../support.service');
      const service = module.supportChatService;
      service.initialize();

      expect(service.isAvailable()).toBe(false);
    });
  });

  describe('isAvailable', () => {
    it('should return true when initialized', () => {
      expect(supportChatService.isAvailable()).toBe(true);
    });
  });
});
```

**Step 3: Run tests**

```bash
npx vitest run server/features/ai/__tests__/support.service.test.ts
```

Expected: All tests PASS

**Step 4: Commit**

```bash
git add server/features/ai/__tests__/
git commit -m "test(ai): add tests for support chat service"
```

---

## Task 13: Final Verification

**Files:**
- None (verification only)

**Step 1: Run all type checks**

```bash
npm run check
```

Expected: PASS (no errors in AI files)

**Step 2: Run AI tests**

```bash
npx vitest run server/features/ai
```

Expected: All tests PASS

**Step 3: Start dev server and test**

```bash
npm run dev
```

Then:
1. Open app in browser
2. Click support chat widget (bottom-right)
3. If OPENAI_API_KEY is set: Chat should work
4. If not: Should show "unavailable" message

**Step 4: Final commit**

```bash
git add -A
git status
git log --oneline HEAD~10..HEAD
```

If any uncommitted changes, commit them.

---

## Summary

This plan implements:

1. **Knowledge Base Folder** - `/docs/knowledge/*.md` files for RAG
2. **Knowledge Loader Service** - Reads and caches markdown files
3. **Support Chat Service** - OpenAI integration with context injection
4. **API Endpoints** - POST `/api/ai/support/chat`, GET `/api/ai/support/status`
5. **Frontend Hook** - `useSupportChat()` with message management
6. **Updated Widget** - Real API integration, loading states, error handling
7. **Tests** - Service unit tests

**What's ready:**
- Complete support chatbot infrastructure
- Knowledge base from markdown files
- User context injection (name, tier, join date)
- Conversation history support
- Error handling and availability checks

**What needs setup:**
- `OPENAI_API_KEY` environment variable
- Add more knowledge files as needed

**Estimated time:** 45-60 minutes for implementation.
