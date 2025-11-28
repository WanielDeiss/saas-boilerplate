# Design Patterns Guide

This document explains the design patterns used in this boilerplate, with practical examples.

---

## Pattern Categories

### ⭐⭐⭐ MUST-HAVE (Required for all features)
1. Feature-First Organization
2. Separation of Concerns
3. Single Responsibility Principle (SRP)
4. Middleware Pattern
5. Repository Pattern
6. Type Safety

### ⭐⭐ SHOULD-HAVE (Use when appropriate)
7. Factory Pattern
8. Strategy Pattern
9. Singleton Pattern

---

## ⭐⭐⭐ MUST-HAVE Patterns

### 1. Feature-First Organization

**What:** Group code by business feature, not technical layer.

**When:** Always - this is our core architectural pattern.

**Structure:**
```
features/
├── auth/         ← Everything for authentication
├── billing/      ← Everything for billing
└── user/         ← Everything for user management
```

**File naming convention:**
```
features/[feature-name]/
├── [feature-name].routes.ts       # API endpoints
├── [feature-name].handlers.ts     # Request/Response handling
├── [feature-name].service.ts      # Business logic (optional)
├── [feature-name].schema.ts       # Zod validation schemas
└── [feature-name].test.ts         # Tests
```

**Example:**
```
features/billing/
├── billing.routes.ts
├── billing.handlers.ts
├── billing.service.ts
├── billing.schema.ts
└── billing.test.ts
```

**Benefits:**
- Easy to find related code
- Features can be copied to new projects
- Clear boundaries
- AI-friendly (complete context in one folder)

---

### 2. Separation of Concerns (SoC)

**What:** Each layer has one clear responsibility.

**When:** Always - every feature should follow this pattern.

**Layers:**

#### **Layer 1: Routes** (Routing only)
```typescript
// features/user/user.routes.ts
import { Router } from 'express';
import { authenticate } from '@/shared/middleware/auth';
import { validate } from '@/shared/middleware/validate';
import * as handlers from './user.handlers';
import * as schemas from './user.schema';

export const userRouter = Router();

// ✅ Thin: Only routing + middleware
userRouter.get('/profile',
  authenticate,
  handlers.getProfile
);

userRouter.patch('/profile',
  authenticate,
  validate(schemas.updateProfile),
  handlers.updateProfile
);
```

#### **Layer 2: Handlers** (Request/Response)
```typescript
// features/user/user.handlers.ts
import { Response } from 'express';
import { AuthRequest } from '@/shared/middleware/auth';
import { storage } from '@/shared/storage';
import { NotFoundError, UnauthorizedError } from '@/shared/lib/errors';

/**
 * Get current user profile
 * GET /api/user/profile
 */
export async function getProfile(req: AuthRequest, res: Response) {
  if (!req.userId) {
    throw new UnauthorizedError();
  }

  const user = await storage.getUserWithSubscription(req.userId);

  if (!user) {
    throw new NotFoundError('User not found');
  }

  const { password, ...sanitizedUser } = user;
  res.json(sanitizedUser);
}

/**
 * Update user profile
 * PATCH /api/user/profile
 */
export async function updateProfile(req: AuthRequest, res: Response) {
  if (!req.userId) {
    throw new UnauthorizedError();
  }

  const updatedUser = await storage.updateUser(req.userId, req.body);

  if (!updatedUser) {
    throw new NotFoundError('User not found');
  }

  const { password, ...sanitizedUser } = updatedUser;
  res.json({
    message: 'Profile updated successfully',
    user: sanitizedUser
  });
}
```

**Handler Responsibilities:**
- ✅ Extract data from `req.body`, `req.params`, `req.query`
- ✅ Call services or storage
- ✅ Return JSON responses
- ✅ Throw typed errors
- ❌ NO validation (use middleware)
- ❌ NO authentication (use middleware)
- ❌ NO direct external API calls (use services)

#### **Layer 3: Services** (Business Logic + External APIs)
```typescript
// features/billing/billing.service.ts
import Stripe from 'stripe';
import { config } from '@/shared/lib/config';
import { storage } from '@/shared/storage';
import { NotFoundError } from '@/shared/lib/errors';

export class BillingService {
  private stripe: Stripe;

  constructor() {
    this.stripe = new Stripe(config.stripe.secretKey);
  }

  /**
   * Create Stripe Checkout Session
   */
  async createCheckoutSession(userId: string, priceId: string) {
    // Get user
    const user = await storage.getUser(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Get or create Stripe customer
    const customerId = await this.ensureStripeCustomer(user);

    // Create checkout session
    const session = await this.stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${config.app.url}/dashboard?success=true`,
      cancel_url: `${config.app.url}/pricing`,
    });

    return session;
  }

  /**
   * Ensure user has a Stripe customer ID
   */
  private async ensureStripeCustomer(user: User): Promise<string> {
    if (user.stripeCustomerId) {
      return user.stripeCustomerId;
    }

    // Create Stripe customer
    const customer = await this.stripe.customers.create({
      email: user.email,
      metadata: { userId: user.id },
    });

    // Save to database
    await storage.updateUser(user.id, {
      stripeCustomerId: customer.id
    });

    return customer.id;
  }

  /**
   * Handle successful checkout
   */
  async handleCheckoutComplete(session: Stripe.Checkout.Session) {
    const userId = session.metadata?.userId;
    if (!userId) {
      throw new Error('No userId in session metadata');
    }

    await storage.createSubscription({
      userId,
      stripeCustomerId: session.customer as string,
      stripeSubscriptionId: session.subscription as string,
      tier: this.getTierFromPriceId(session.line_items?.data[0]?.price?.id),
      status: 'active',
    });
  }

  private getTierFromPriceId(priceId?: string): 'free' | 'pro' | 'enterprise' {
    // Map Stripe price IDs to subscription tiers
    const tierMap: Record<string, 'free' | 'pro' | 'enterprise'> = {
      'price_pro': 'pro',
      'price_enterprise': 'enterprise',
    };
    return tierMap[priceId || ''] || 'free';
  }
}

// Singleton instance
export const billingService = new BillingService();
```

**Service Responsibilities:**
- ✅ Business logic
- ✅ External API calls (Stripe, Resend, OpenAI)
- ✅ Orchestrate multiple operations
- ✅ Reusable across handlers
- ❌ NO Request/Response handling
- ❌ NO direct database access (use storage)

**When to create a service:**
- ✅ You call external APIs (Stripe, Resend, OpenAI)
- ✅ Complex business logic (>50 lines)
- ✅ Logic needs to be reused across handlers
- ❌ Simple CRUD operations (just use storage in handler)

#### **Layer 4: Storage** (Database)
```typescript
// server/shared/storage.ts
export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: UpdateUser): Promise<User | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, data: UpdateUser): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...data, updatedAt: sql`now()` })
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }
}

export const storage = new DatabaseStorage();
```

**Storage Responsibilities:**
- ✅ All database operations
- ✅ Abstract database implementation
- ❌ NO business logic
- ❌ NO external API calls

---

### 3. Single Responsibility Principle (SRP)

**What:** Each function, class, or module should do ONE thing.

**When:** Always - write focused, single-purpose code.

**Examples:**

✅ **Good:**
```typescript
// Each function has ONE job
export async function getUser(id: string): Promise<User | undefined> {
  return await storage.getUser(id);
}

export async function sendWelcomeEmail(email: string): Promise<void> {
  await emailService.send({
    to: email,
    subject: 'Welcome!',
    template: 'welcome',
  });
}

// Compose functions for complex operations
export async function createUserAndSendWelcome(data: InsertUser): Promise<User> {
  const user = await storage.createUser(data);
  await sendWelcomeEmail(user.email);
  return user;
}
```

❌ **Bad:**
```typescript
// Function does TOO MANY things
export async function createUser(data: any) {
  // Validation (should be middleware)
  if (!data.email) throw new Error('Email required');

  // Hash password (should be separate function)
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(data.password, salt);

  // Create user (ok)
  const user = await db.insert(users).values({
    ...data,
    password: hashedPassword,
  });

  // Send email (should be separate function)
  await resend.emails.send({
    to: user.email,
    subject: 'Welcome',
  });

  // Create subscription (should be separate function)
  await db.insert(subscriptions).values({
    userId: user.id,
    tier: 'free',
  });

  return user;
}
```

**Benefits:**
- Easy to test (test one thing)
- Easy to understand (clear purpose)
- Easy to reuse (compose functions)
- Easy to debug (isolate issues)

---

### 4. Middleware Pattern

**What:** Functions that run before your handler, in a pipeline.

**When:** Always - use for cross-cutting concerns (auth, validation, logging).

**Implementation:**

```typescript
// server/shared/middleware/auth.ts
import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../lib/auth';
import { storage } from '../storage';

export interface AuthRequest extends Request {
  userId?: string;
  user?: Omit<User, 'password'>;
}

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const payload = verifyToken(token);

    if (!payload) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    const user = await storage.getUser(payload.userId);

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    // Attach to request
    const { password, ...sanitizedUser } = user;
    (req as AuthRequest).user = sanitizedUser;
    (req as AuthRequest).userId = user.id;

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
}
```

```typescript
// server/shared/middleware/validate.ts
import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';

export function validate(schema: z.ZodSchema) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = await schema.parseAsync(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Validation failed',
          details: error.errors,
        });
      }
      next(error);
    }
  };
}
```

**Usage:**
```typescript
// features/user/user.routes.ts
import { authenticate } from '@/shared/middleware/auth';
import { validate } from '@/shared/middleware/validate';

userRouter.patch('/profile',
  authenticate,                      // ← Middleware 1: Auth
  validate(schemas.updateProfile),   // ← Middleware 2: Validation
  handlers.updateProfile             // ← Handler
);
```

**Benefits:**
- DRY (Don't Repeat Yourself)
- Composable (stack middleware)
- Testable (test middleware separately)
- Clear pipeline (easy to understand flow)

**Common Middleware:**
- `authenticate` - Check JWT token
- `validate(schema)` - Validate request body
- `rateLimit(options)` - Rate limiting
- `requireRole(role)` - Role-based access control

---

### 5. Repository Pattern

**What:** Abstract database operations behind an interface.

**When:** Always - all database access goes through `storage`.

**Implementation:**

```typescript
// server/shared/storage.ts

// Interface defines the contract
export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: UpdateUser): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;

  // Subscription operations
  getSubscriptionByUserId(userId: string): Promise<Subscription | undefined>;
  createSubscription(subscription: InsertSubscription): Promise<Subscription>;
  updateSubscription(id: string, data: Partial<InsertSubscription>): Promise<Subscription | undefined>;
}

// Implementation uses Drizzle
export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, data: UpdateUser): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...data, updatedAt: sql`now()` })
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async deleteUser(id: string): Promise<boolean> {
    const result = await db.delete(users).where(eq(users.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  // ... other methods
}

// Singleton instance
export const storage = new DatabaseStorage();
```

**Usage in handlers:**
```typescript
// ✅ Good: Use storage abstraction
import { storage } from '@/shared/storage';

export async function getProfile(req: AuthRequest, res: Response) {
  const user = await storage.getUser(req.userId);
  res.json(user);
}
```

```typescript
// ❌ Bad: Direct database access
import { db } from '@/shared/db';

export async function getProfile(req: AuthRequest, res: Response) {
  const user = await db.select().from(users).where(...);
  res.json(user);
}
```

**Benefits:**
- Database can be swapped (PostgreSQL → MongoDB → Supabase)
- Easy to mock for testing
- Clear separation: business logic doesn't know about SQL
- Type-safe queries

---

### 6. Type Safety

**What:** Use TypeScript strict mode and Zod validation everywhere.

**When:** Always - no exceptions.

**Rules:**

#### **No `any` types**
```typescript
// ❌ Bad
export async function getUser(id: any): Promise<any> {
  return await storage.getUser(id);
}

// ✅ Good
export async function getUser(id: string): Promise<User | undefined> {
  return await storage.getUser(id);
}
```

#### **Validate all inputs with Zod**
```typescript
// features/user/user.schema.ts
import { z } from 'zod';

export const updateProfile = z.object({
  firstName: z.string().min(1).max(100).optional(),
  lastName: z.string().min(1).max(100).optional(),
  avatarUrl: z.string().url().optional(),
  locale: z.enum(['en', 'de']).optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfile>;
```

#### **Share types between client and server**
```typescript
// shared/schema.ts
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

// ✅ Used in server
import { User, InsertUser } from '@shared/schema';

// ✅ Used in client
import { User } from '@shared/schema';
```

#### **Type request extensions**
```typescript
// server/shared/middleware/auth.ts
declare global {
  namespace Express {
    interface Request {
      user?: Omit<User, 'password'>;
      userId?: string;
    }
  }
}

// Now TypeScript knows about req.userId
export async function handler(req: Request, res: Response) {
  const userId = req.userId; // ✅ Typed
}
```

**Benefits:**
- Catch errors at compile time
- Better IDE autocomplete
- Self-documenting code
- Refactoring is safe

---

## ⭐⭐ SHOULD-HAVE Patterns

### 7. Factory Pattern (Errors)

**What:** Create objects with predefined behavior.

**When:** For error handling - always use typed errors.

**Implementation:**

```typescript
// server/shared/lib/errors.ts

// Base error class
export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public isOperational = true
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

// Specific error types (factories)
export class ValidationError extends AppError {
  constructor(message: string) {
    super(400, message);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(401, message);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden') {
    super(403, message);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(404, message);
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(409, message);
  }
}

export class TooManyRequestsError extends AppError {
  constructor(message = 'Too many requests') {
    super(429, message);
  }
}

export class InternalServerError extends AppError {
  constructor(message = 'Internal server error') {
    super(500, message, false); // Not operational
  }
}
```

**Usage:**
```typescript
// features/user/user.handlers.ts
import { NotFoundError, UnauthorizedError } from '@/shared/lib/errors';

export async function getProfile(req: AuthRequest, res: Response) {
  if (!req.userId) {
    throw new UnauthorizedError(); // ← Factory creates 401 error
  }

  const user = await storage.getUser(req.userId);

  if (!user) {
    throw new NotFoundError('User not found'); // ← Factory creates 404 error
  }

  res.json(user);
}
```

**Global Error Handler:**
```typescript
// server/index.ts
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  // Handle AppError instances
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message
    });
  }

  // Handle unexpected errors
  console.error('Unexpected error:', err);
  res.status(500).json({
    error: 'Internal server error'
  });
});
```

**Benefits:**
- Consistent error responses
- Type-safe (TypeScript knows error properties)
- Easy to add new error types
- Clear HTTP status codes

---

### 8. Strategy Pattern

**What:** Define a family of interchangeable algorithms.

**When:** When you need multiple implementations of the same interface (e.g., auth providers, AI providers).

---

#### Example 1: Authentication Providers

**Current Use Case:** The authentication system uses Strategy Pattern to support multiple auth methods.

```typescript
// server/features/auth/providers/base.ts
export interface IAuthProvider {
  readonly metadata: ProviderMetadata;
  setup(app: Express): Promise<void>;
  requireAuth(): RequestHandler;
  getUserId(req: any): string | undefined;
}
```

```typescript
// server/features/auth/providers/replit.ts
export class ReplitAuthProvider implements IAuthProvider {
  readonly metadata: ProviderMetadata = {
    name: 'Replit Auth',
    type: 'oauth',
    requiresPassword: false,
  };

  async setup(app: Express): Promise<void> {
    // Setup OIDC with Passport.js
    app.use(session(/* ... */));
    app.use(passport.initialize());

    // Register OAuth routes
    app.get('/api/login', /* ... */);
    app.get('/api/callback', /* ... */);
    app.get('/api/logout', /* ... */);
  }

  requireAuth(): RequestHandler {
    return async (req, res, next) => {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      next();
    };
  }

  getUserId(req: any): string | undefined {
    return req.user?.claims?.sub;
  }
}
```

```typescript
// Future: server/features/auth/providers/email.ts
export class EmailPasswordProvider implements IAuthProvider {
  readonly metadata: ProviderMetadata = {
    name: 'Email/Password',
    type: 'email',
    requiresPassword: true,
  };

  async setup(app: Express): Promise<void> {
    // No setup needed (JWT-based)
  }

  requireAuth(): RequestHandler {
    return async (req, res, next) => {
      const token = req.cookies?.token;
      if (!token) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      const payload = verifyJWT(token);
      if (!payload) {
        return res.status(401).json({ error: 'Invalid token' });
      }

      req.userId = payload.userId;
      next();
    };
  }

  getUserId(req: any): string | undefined {
    return req.userId;
  }
}
```

```typescript
// server/shared/lib/auth/provider-manager.ts
class AuthProviderManager {
  private activeProvider: IAuthProvider | null = null;

  initialize(providerType?: string): IAuthProvider {
    const type = providerType || process.env.AUTH_PROVIDER || 'replit';

    switch (type) {
      case 'replit':
        this.activeProvider = new ReplitAuthProvider();
        break;
      case 'email':
        this.activeProvider = new EmailPasswordProvider();
        break;
      case 'supabase':
        this.activeProvider = new SupabaseAuthProvider();
        break;
      default:
        throw new Error(`Unknown auth provider: ${type}`);
    }

    return this.activeProvider;
  }

  getProvider(): IAuthProvider {
    if (!this.activeProvider) {
      throw new Error('Auth provider not initialized');
    }
    return this.activeProvider;
  }
}

export const authProviderManager = new AuthProviderManager();
```

**Usage:**
```typescript
// server/routes.ts
const authProvider = authProviderManager.initialize();
await authProvider.setup(app);

// server/shared/middleware/auth.ts
export async function authenticate(req, res, next) {
  const provider = authProviderManager.getProvider();
  const providerMiddleware = provider.requireAuth();

  await providerMiddleware(req, res, next);

  const userId = provider.getUserId(req);
  const user = await storage.getUser(userId);
  req.user = user;
  next();
}
```

**Benefits:**
- Easy to add new auth methods (just implement interface)
- Switch providers via environment variable
- Unified middleware works with all providers
- Each provider is isolated and testable

---

#### Example 2: AI Providers

**Implementation:**

```typescript
// features/ai-agent/ai-agent.providers/base.ts

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface AIProvider {
  name: string;
  chat(messages: Message[]): Promise<string>;
  streamChat(messages: Message[]): AsyncGenerator<string>;
}
```

```typescript
// features/ai-agent/ai-agent.providers/openai.ts

import OpenAI from 'openai';
import { AIProvider, Message } from './base';
import { config } from '@/shared/lib/config';

export class OpenAIProvider implements AIProvider {
  name = 'OpenAI';
  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({
      apiKey: config.openai.apiKey,
    });
  }

  async chat(messages: Message[]): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: 'gpt-4',
      messages,
    });

    return response.choices[0].message.content || '';
  }

  async *streamChat(messages: Message[]): AsyncGenerator<string> {
    const stream = await this.client.chat.completions.create({
      model: 'gpt-4',
      messages,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        yield content;
      }
    }
  }
}
```

```typescript
// features/ai-agent/ai-agent.providers/anthropic.ts

import Anthropic from '@anthropic-ai/sdk';
import { AIProvider, Message } from './base';
import { config } from '@/shared/lib/config';

export class AnthropicProvider implements AIProvider {
  name = 'Anthropic';
  private client: Anthropic;

  constructor() {
    this.client = new Anthropic({
      apiKey: config.anthropic.apiKey,
    });
  }

  async chat(messages: Message[]): Promise<string> {
    const response = await this.client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      messages,
    });

    return response.content[0].type === 'text'
      ? response.content[0].text
      : '';
  }

  async *streamChat(messages: Message[]): AsyncGenerator<string> {
    const stream = await this.client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      messages,
      stream: true,
    });

    for await (const chunk of stream) {
      if (chunk.type === 'content_block_delta') {
        if (chunk.delta.type === 'text_delta') {
          yield chunk.delta.text;
        }
      }
    }
  }
}
```

```typescript
// features/ai-agent/ai-agent.providers/index.ts

import { AIProvider } from './base';
import { OpenAIProvider } from './openai';
import { AnthropicProvider } from './anthropic';
import { GoogleProvider } from './google';

const providers: Record<string, AIProvider> = {
  openai: new OpenAIProvider(),
  anthropic: new AnthropicProvider(),
  google: new GoogleProvider(),
};

export function getProvider(name: string): AIProvider {
  const provider = providers[name];
  if (!provider) {
    throw new Error(`Unknown AI provider: ${name}`);
  }
  return provider;
}

export function listProviders(): string[] {
  return Object.keys(providers);
}
```

**Usage:**
```typescript
// features/ai-agent/ai-agent.handlers.ts

import { getProvider } from './ai-agent.providers';

export async function chat(req: AuthRequest, res: Response) {
  const { provider = 'openai', messages } = req.body;

  // Get the appropriate provider (Strategy Pattern)
  const aiProvider = getProvider(provider);

  // Use the provider (same interface, different implementation)
  const response = await aiProvider.chat(messages);

  res.json({
    response,
    provider: aiProvider.name,
  });
}

export async function streamChat(req: AuthRequest, res: Response) {
  const { provider = 'openai', messages } = req.body;

  const aiProvider = getProvider(provider);

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  // Stream response
  for await (const chunk of aiProvider.streamChat(messages)) {
    res.write(`data: ${JSON.stringify({ content: chunk })}\n\n`);
  }

  res.end();
}
```

**Benefits:**
- Easy to add new providers (just implement interface)
- Switch providers at runtime
- Test with mock provider
- Each provider is isolated

---

### 9. Singleton Pattern (Services)

**What:** Ensure a class has only one instance.

**When:** For stateful services that should be shared (database connections, API clients).

**Implementation:**

```typescript
// features/billing/billing.service.ts

import Stripe from 'stripe';
import { config } from '@/shared/lib/config';

export class BillingService {
  private stripe: Stripe;

  constructor() {
    this.stripe = new Stripe(config.stripe.secretKey);
  }

  async createCheckoutSession(userId: string, priceId: string) {
    // ... implementation
  }

  async createPortalSession(customerId: string) {
    // ... implementation
  }

  // ... more methods
}

// Singleton: Only create one instance
export const billingService = new BillingService();
```

**Usage:**
```typescript
// features/billing/billing.handlers.ts

import { billingService } from './billing.service'; // ← Use singleton

export async function createCheckout(req: AuthRequest, res: Response) {
  const session = await billingService.createCheckoutSession(
    req.userId,
    req.body.priceId
  );
  res.json({ url: session.url });
}
```

**Benefits:**
- Single Stripe client instance (reuse connections)
- Shared state (if needed)
- Easy to test (can export class for mocking)

**Alternative for testing:**
```typescript
// Export both class and instance
export class BillingService { /* ... */ }
export const billingService = new BillingService();

// In tests: Create custom instance
const testBillingService = new BillingService();
```

---

## Anti-Patterns (What NOT to do)

### ❌ God Objects
```typescript
// ❌ Bad: One class does everything
class UserService {
  async createUser() { }
  async sendEmail() { }
  async chargeStripe() { }
  async generatePDF() { }
  async uploadToS3() { }
}

// ✅ Good: Separate services
class UserService { async createUser() { } }
class EmailService { async send() { } }
class BillingService { async charge() { } }
```

### ❌ Fat Handlers
```typescript
// ❌ Bad: Handler does too much
export async function createUser(req: Request, res: Response) {
  // 100 lines of business logic
  // Stripe calls
  // Email sending
  // PDF generation
}

// ✅ Good: Thin handler, delegate to service
export async function createUser(req: Request, res: Response) {
  const user = await userService.create(req.body);
  res.json(user);
}
```

### ❌ Tight Coupling
```typescript
// ❌ Bad: Handler directly uses Stripe
export async function createCheckout(req, res) {
  const stripe = new Stripe(process.env.STRIPE_KEY);
  const session = await stripe.checkout.sessions.create({ ... });
}

// ✅ Good: Use service abstraction
export async function createCheckout(req, res) {
  const session = await billingService.createCheckout(req.userId, req.body.priceId);
}
```

### ❌ No Validation
```typescript
// ❌ Bad: No validation
export async function updateUser(req, res) {
  const user = await storage.updateUser(req.userId, req.body); // Dangerous!
}

// ✅ Good: Validate with Zod
export const updateUserSchema = z.object({
  firstName: z.string().min(1).max(100),
  // ...
});

app.patch('/user', validate(updateUserSchema), updateUser);
```

### ❌ Error Strings
```typescript
// ❌ Bad: Throw strings
if (!user) {
  throw new Error('User not found'); // No status code
}

// ✅ Good: Use typed errors
if (!user) {
  throw new NotFoundError('User not found'); // Status 404
}
```

---

## Quick Reference

### File Checklist

When creating a new feature, create these files:

```
features/[feature-name]/
├── [feature].routes.ts       ✅ Always
├── [feature].handlers.ts     ✅ Always
├── [feature].schema.ts       ✅ Always
├── [feature].service.ts      ⚠️  If calling external APIs
├── [feature].test.ts         ⚠️  Recommended
└── [feature].types.ts        ⚠️  If many custom types
```

### Pattern Checklist

- ✅ Feature grouped in one folder
- ✅ Routes are thin (only routing + middleware)
- ✅ Handlers are thin (request → service/storage → response)
- ✅ Services for external APIs
- ✅ All database access via `storage`
- ✅ All inputs validated with Zod
- ✅ All errors are typed (AppError classes)
- ✅ TypeScript strict mode (no `any`)
- ✅ JSDoc comments for public functions

---

## Examples

See these files for complete pattern examples:

- **Simple CRUD:** [features/user/](../server/features/user/)
- **External API:** [features/billing/](../server/features/billing/) (Stripe)
- **Multiple Strategies:** [features/ai-agent/](../server/features/ai-agent/) (AI providers)

---

## Further Reading

- [Clean Code](https://www.amazon.com/Clean-Code-Handbook-Software-Craftsmanship/dp/0132350882) by Robert C. Martin
- [Refactoring Guru: Design Patterns](https://refactoring.guru/design-patterns)
- [SOLID Principles](https://en.wikipedia.org/wiki/SOLID)
- [Feature-Sliced Design](https://feature-sliced.design/)
