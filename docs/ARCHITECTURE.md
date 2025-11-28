# Architecture Principles

This document defines the core architectural principles and decisions for the NoCodeReviews SaaS Boilerplate.

## Vision

Build a **production-ready, AI-friendly SaaS boilerplate** that is:
- **Generic** - Works for any SaaS idea
- **Professional** - Follows modern development standards
- **Beginner-Friendly** - Easy to understand and extend
- **AI-Optimized** - Works seamlessly with Claude Code and Replit Agent

---

## Core Architectural Pattern: Feature-First

### What is Feature-First?

Feature-First (also called "Vertical Slices" or "Feature Modules") is an organizational pattern where code is grouped by **business feature** rather than technical layer.

### Why Feature-First?

**Traditional MVC (Horizontal Layers):**
```
app/
├── controllers/  ← All controllers together
├── services/     ← All services together
└── models/       ← All models together
```

**Feature-First (Vertical Slices):**
```
app/
├── auth/         ← Everything for authentication
├── billing/      ← Everything for billing
└── user/         ← Everything for user management
```

### Benefits

✅ **Better for AI Development**
- AI can see complete feature context in one folder
- Reduces context switching between folders
- Easier to copy-paste patterns

✅ **Better for Humans**
- Easy to navigate ("Where is billing code?" → `features/billing/`)
- Clear boundaries between features
- Easy to onboard new developers

✅ **Better for Scaling**
- Features can become microservices
- Easy to split codebase as it grows
- Clear dependencies

---

## Project Structure

### Backend Structure

```
server/
├── features/                    # Feature-first organization
│   ├── auth/                   # Authentication (Strategy Pattern)
│   │   ├── auth.types.ts       # Shared auth types
│   │   └── providers/          # Auth provider implementations
│   │       ├── base.ts         # IAuthProvider interface
│   │       ├── replit.ts       # Replit Auth (OIDC) - default
│   │       ├── email.ts        # Email/Password (future)
│   │       └── supabase.ts     # Supabase OAuth (future)
│   │
│   ├── user/
│   │   ├── user.routes.ts
│   │   ├── user.handlers.ts
│   │   ├── user.schema.ts
│   │   └── user.test.ts
│   │
│   └── billing/
│       ├── billing.routes.ts
│       ├── billing.handlers.ts
│       ├── billing.service.ts  # Stripe integration
│       ├── billing.schema.ts
│       └── billing.test.ts
│
├── shared/                      # Shared across all features
│   ├── storage.ts              # Database abstraction (Repository Pattern)
│   ├── middleware/
│   │   ├── auth.ts             # Unified authentication middleware
│   │   ├── validate.ts         # Validation middleware
│   │   └── rate-limit.ts       # Rate limiting
│   ├── lib/
│   │   ├── errors.ts           # Error classes (Factory Pattern)
│   │   ├── config.ts           # Environment configuration
│   │   ├── logger.ts           # Logging utilities
│   │   └── auth/
│   │       └── provider-manager.ts  # Auth provider manager (Singleton)
│   └── services/               # Shared service instances
│       ├── stripe.ts           # Stripe client setup
│       ├── email.ts            # Resend client setup
│       └── ai.ts               # AI client setup
│
└── index.ts                    # Express app setup
```

### Frontend Structure

```
client/src/
├── features/                    # Feature-first organization
│   ├── auth/
│   │   ├── components/
│   │   │   ├── LoginForm.tsx
│   │   │   └── SignupForm.tsx
│   │   ├── hooks/
│   │   │   └── use-auth.tsx
│   │   └── api/
│   │       └── auth-api.ts
│   │
│   ├── dashboard/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── pages/
│   │       └── Dashboard.tsx
│   │
│   └── settings/
│       ├── components/
│       └── pages/
│           └── Settings.tsx
│
├── shared/                      # Shared UI components
│   ├── components/
│   │   ├── ui/                 # Radix UI primitives
│   │   └── ErrorBoundary.tsx
│   ├── hooks/
│   │   └── use-toast.ts
│   └── lib/
│       ├── api.ts              # API client
│       └── utils.ts            # Utilities
│
└── App.tsx
```

---

## Core Principles

### 1. Schema-First Development ⭐⭐⭐

**Definition:** Define database schema and validation schemas in one place using Drizzle ORM and Zod.

**Implementation:**
```typescript
// shared/schema.ts
export const users = pgTable('users', {
  id: uuid('id').primaryKey(),
  email: text('email').notNull().unique(),
  // ...
});

export const insertUserSchema = createInsertSchema(users, {
  email: z.string().email(),
  password: z.string().min(8),
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
```

**Benefits:**
- Single source of truth
- Type safety across client and server
- Automatic validation from schema
- No duplication

**File:** [shared/schema.ts](../shared/schema.ts)

---

### 2. Storage Abstraction (Repository Pattern) ⭐⭐⭐

**Definition:** All database operations go through a single abstraction layer.

**Implementation:**
```typescript
// server/shared/storage.ts
export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  // ... all database methods
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string) {
    return await db.select().from(users).where(eq(users.id, id));
  }
}

export const storage = new DatabaseStorage();
```

**Benefits:**
- Database provider can be swapped (PostgreSQL → MongoDB)
- Easy to mock for testing
- Clear separation: business logic uses `storage`, never `db` directly

**File:** [server/storage.ts](../server/storage.ts)

---

### 3. Type Safety Everywhere ⭐⭐⭐

**Definition:** Use TypeScript strict mode and Zod validation for all data.

**Rules:**
- No `any` types (use `unknown` if needed)
- All API request bodies validated with Zod
- All database queries return typed results
- Shared types between client and server via `@shared/*`

**Implementation:**
```typescript
// ✅ Good
export async function getUser(id: string): Promise<User | undefined> {
  return await storage.getUser(id);
}

// ❌ Bad
export async function getUser(id: any): Promise<any> {
  return await storage.getUser(id);
}
```

---

### 4. Separation of Concerns ⭐⭐⭐

**Definition:** Each layer has one responsibility.

**Layers:**

**Routes** - Define endpoints and middleware
```typescript
billingRouter.post('/checkout',
  authenticate,                      // Auth
  validate(schemas.createCheckout),  // Validation
  handlers.createCheckout            // Handler
);
```

**Handlers** - Handle Request → Response (thin)
```typescript
export async function createCheckout(req: AuthRequest, res: Response) {
  const { priceId } = req.body;
  const session = await billingService.createCheckoutSession(req.userId, priceId);
  res.json({ url: session.url });
}
```

**Services** - Business logic + external API calls
```typescript
export class BillingService {
  async createCheckoutSession(userId: string, priceId: string) {
    const user = await storage.getUser(userId);
    const session = await this.stripe.checkout.sessions.create({ ... });
    return session;
  }
}
```

**Storage** - Database operations
```typescript
export class DatabaseStorage implements IStorage {
  async getUser(id: string) {
    return await db.select().from(users).where(eq(users.id, id));
  }
}
```

---

### 5. Single Responsibility Principle (SRP) ⭐⭐⭐

**Definition:** Each file, class, and function should do ONE thing.

**Examples:**

✅ **Good:**
```typescript
// One function = one job
export async function getUser(id: string) {
  return await storage.getUser(id);
}

export async function sendWelcomeEmail(email: string) {
  return await emailService.sendWelcome(email);
}
```

❌ **Bad:**
```typescript
// One function = multiple jobs
export async function getUserAndSendEmail(id: string) {
  const user = await storage.getUser(id);
  await emailService.sendWelcome(user.email);
  return user;
}
```

---

## Technology Choices

### Why PostgreSQL (Neon)?
- Robust relational database
- Great for SaaS (ACID compliance)
- Neon: Serverless, auto-scaling, generous free tier

### Why Drizzle ORM?
- Type-safe queries
- SQL-like syntax (low learning curve)
- Lightweight (no heavy runtime)
- Great TypeScript integration

### Why Replit Auth (OIDC)?
- Secure OAuth 2.0 / OpenID Connect flow
- Session-based authentication (PostgreSQL session store)
- Easy to extend with other OAuth providers
- Works seamlessly in Replit environment
- Future: Can be swapped for Email/Password or Supabase Auth via Strategy Pattern

### Why Wouter over React Router?
- Lightweight (1.5kb vs 10kb+)
- Sufficient for most SaaS apps
- Simpler API
- Faster

### Why Tailwind CSS?
- Utility-first (fast development)
- Consistent design system
- Great with component libraries (Radix UI)
- Small production bundle (with purging)

### Why Radix UI?
- Accessible by default (WCAG compliant)
- Unstyled (full design control)
- High quality primitives
- Great TypeScript support

---

## Configuration Management

### Environment Variables (Replit Secrets)

All configuration is validated at server startup:

```typescript
// server/shared/lib/config.ts
const configSchema = z.object({
  database: z.object({
    url: z.string().url(),
  }),
  auth: z.object({
    jwtSecret: z.string().min(32),
    jwtExpiresIn: z.string().default('7d'),
  }),
  // ... more config
});

export const config = configSchema.parse({
  database: {
    url: process.env.DATABASE_URL,
  },
  auth: {
    jwtSecret: process.env.SESSION_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN,
  },
});
```

**Benefits:**
- Fail fast (at startup, not at runtime)
- Type-safe config access
- Self-documenting (shows required env vars)
- No scattered `process.env` calls

**Note:** We use Replit Secrets instead of `.env` files.

---

## Error Handling

### Typed Errors (Factory Pattern)

```typescript
// server/shared/lib/errors.ts
export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public isOperational = true
  ) {
    super(message);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(404, message);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(401, message);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(400, message);
  }
}
```

**Usage:**
```typescript
if (!user) {
  throw new NotFoundError('User not found');
}
```

**Global Error Handler:**
```typescript
// server/index.ts
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  const status = err.statusCode || 500;
  const message = err.isOperational ? err.message : 'Internal Server Error';

  res.status(status).json({ error: message });

  if (!err.isOperational) {
    console.error('Unexpected error:', err);
  }
});
```

---

## Authentication Architecture

### Strategy Pattern for Auth Providers

The authentication system uses the **Strategy Pattern** to support multiple authentication methods. This allows switching auth providers via environment variable without changing application code.

**Current Implementation:**
- **Replit Auth (OIDC)** - Default provider (OAuth 2.0 / OpenID Connect)
- Session-based with PostgreSQL session store
- Passport.js for OAuth flow management

**Future Providers:**
- **Email/Password** - JWT-based authentication with bcrypt
- **Supabase Auth** - Supabase's built-in authentication

### Interface

All providers implement the `IAuthProvider` interface:

```typescript
// server/features/auth/providers/base.ts
export interface IAuthProvider {
  readonly metadata: ProviderMetadata;
  setup(app: Express): Promise<void>;
  requireAuth(): RequestHandler;
  getUserId(req: any): string | undefined;
}
```

### Provider Selection

Set `AUTH_PROVIDER` environment variable:
- `replit` (default) - Replit Auth with OIDC
- `email` (future) - Email/Password with JWT
- `supabase` (future) - Supabase OAuth

### Implementation Files

```
server/features/auth/
├── auth.types.ts                    # Shared types (AuthenticatedUser, etc.)
└── providers/
    ├── base.ts                      # IAuthProvider interface
    ├── replit.ts                    # Replit Auth implementation
    ├── email.ts                     # Email/Password (future)
    └── supabase.ts                  # Supabase (future)

server/shared/
├── middleware/auth.ts               # Unified middleware (works with any provider)
└── lib/auth/provider-manager.ts     # Provider manager (Singleton)
```

### Authentication Flow (Replit Auth)

1. User clicks login → redirects to `/api/login`
2. Replit OIDC flow authenticates user
3. Callback at `/api/callback` creates/updates user via `storage.upsertUser()`
4. Session stored in PostgreSQL (`sessions` table, 7-day TTL)
5. Protected routes use `authenticate` middleware
6. Middleware checks provider → loads user → attaches to `req.user`

### Unified Middleware

```typescript
// server/shared/middleware/auth.ts
export async function authenticate(req, res, next) {
  // 1. Get active auth provider
  const provider = authProviderManager.getProvider();

  // 2. Use provider's requireAuth middleware
  const providerMiddleware = provider.requireAuth();
  await providerMiddleware(req, res, next);

  // 3. Extract user ID from provider
  const userId = provider.getUserId(req);

  // 4. Load full user from database
  const user = await storage.getUser(userId);

  // 5. Attach to request (unified interface)
  req.user = user;
  req.userId = user.id;
  next();
}
```

### Benefits

✅ **Provider-Agnostic** - Same middleware works with all providers
✅ **Easy to Extend** - Add new provider by implementing interface
✅ **Type-Safe** - TypeScript enforces provider contract
✅ **Testable** - Each provider can be mocked/tested independently
✅ **No Vendor Lock-In** - Switch providers via env var

---

## Security Principles

### Authentication Security
- **Replit Auth (current)**: OAuth 2.0 / OIDC with session storage
  - Sessions stored in PostgreSQL (encrypted)
  - 7-day expiration with automatic refresh
  - Secure cookies (HTTPS in production, HTTP in dev)
  - HTTP-only cookies (prevents XSS)
- **Future Email/Password**: JWT with HTTP-only cookies, bcrypt for passwords

### Validation
- All request bodies validated with Zod
- Validation middleware before handlers
- Type coercion disabled (strict validation)

### Rate Limiting
- Auth endpoints: 10 requests/15min
- API endpoints: 100 requests/15min
- Per IP address

### Security Headers
- Helmet.js for security headers
- CORS configured for known origins
- CSRF protection for state-changing operations

### Error Messages
- Never leak internal details to client
- Use generic messages for unexpected errors
- Log detailed errors server-side

---

## Testing Strategy

### Unit Tests
- Test individual functions in isolation
- Mock external dependencies (storage, services)
- Focus on business logic

### Integration Tests
- Test API endpoints end-to-end
- Use test database
- Test happy path + error cases

### Example Test Structure
```typescript
// features/user/user.test.ts
describe('User Feature', () => {
  describe('GET /api/user/profile', () => {
    it('should return user profile when authenticated', async () => {
      // Test implementation
    });

    it('should return 401 when not authenticated', async () => {
      // Test implementation
    });
  });
});
```

---

## Scaling Considerations

### From Monolith to Microservices

This architecture makes it easy to extract features into microservices:

**Current (Monolith):**
```
server/features/
├── auth/
├── billing/
└── user/
```

**Future (Microservices):**
```
services/
├── auth-service/      ← Extract features/auth/
├── billing-service/   ← Extract features/billing/
└── user-service/      ← Extract features/user/
```

Each feature is already self-contained, making extraction straightforward.

### Database Scaling
- Current: Single PostgreSQL database
- Future: Database per microservice (if needed)
- Shared storage interface makes migration easier

---

## Design Philosophy

### Progressive Complexity

Start simple, add complexity when needed:

**Level 1 (Beginner):**
```
features/user/
├── user.routes.ts
├── user.handlers.ts
└── user.schema.ts
```

**Level 2 (Intermediate):**
```
features/billing/
├── billing.routes.ts
├── billing.handlers.ts
├── billing.service.ts    ← Add when needed
└── billing.schema.ts
```

**Level 3 (Advanced):**
```
features/ai-agent/
├── ai-agent.routes.ts
├── ai-agent.handlers.ts
├── ai-agent.service.ts
├── ai-agent.providers/   ← Add for complex logic
│   ├── openai.ts
│   ├── anthropic.ts
│   └── google.ts
└── ai-agent.schema.ts
```

### When to Add Complexity?

**Add service.ts when:**
- Calling external APIs (Stripe, Resend, OpenAI)
- Complex business logic (>50 lines)
- Need to reuse logic across handlers

**Add subdirectories when:**
- Feature has >5 files
- Clear sub-components (providers, utils)
- Complex domain logic

**Don't add:**
- Abstract classes "just in case"
- Interfaces for single implementation
- Layers you don't need yet

---

## References

### Architectural Patterns
- **Feature Slices:** https://feature-sliced.design/
- **Vertical Slice Architecture:** https://jimmybogard.com/vertical-slice-architecture/
- **Clean Architecture:** https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html

### Design Patterns
- **Repository Pattern:** https://martinfowler.com/eaaCatalog/repository.html
- **Factory Pattern:** https://refactoring.guru/design-patterns/factory-method
- **Strategy Pattern:** https://refactoring.guru/design-patterns/strategy
- **Middleware Pattern:** https://expressjs.com/en/guide/using-middleware.html

### Technologies
- **Drizzle ORM:** https://orm.drizzle.team/
- **Zod:** https://zod.dev/
- **Radix UI:** https://www.radix-ui.com/
- **TanStack Query:** https://tanstack.com/query/latest
