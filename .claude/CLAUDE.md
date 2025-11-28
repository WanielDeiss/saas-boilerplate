# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## Quick Start

```bash
npm install          # Install dependencies (shows setup instructions)
npm run setup        # Interactive setup wizard
npm run dev          # Start development server on http://localhost:5000
```

## Commands

```bash
# Development
npm run dev              # Frontend + backend on port 5000
npm run check            # TypeScript type checking
npm run build            # Production build

# Database
npm run setup            # Interactive database setup (PGlite or Neon)
npm run db:push          # Push schema changes to database

# Testing
npm test                 # All tests
npm run test:frontend    # Frontend tests only
npm run test:billing     # Billing tests only

# Stripe (local development)
npm run stripe:listen    # Forward webhooks to localhost
npm run dev:with-stripe  # Dev server + Stripe listener
```

## Database Configuration

The app supports two database modes:

**PGlite (Local)** - Default for development, no setup required:
```bash
DB_MODE=pglite
# Data stored in ./data/pglite/
```

**Neon (Cloud)** - Recommended for production:
```bash
DB_MODE=neon
DATABASE_URL=postgresql://user:pass@host/db?sslmode=require
```

Run `npm run setup` to configure interactively.

---

## Architecture

### Technology Stack

- **Frontend:** React 18, TypeScript, Vite, Wouter, TanStack Query v5, Tailwind CSS, Radix UI
- **Backend:** Node.js, Express, TypeScript, Drizzle ORM, Zod
- **Database:** PostgreSQL (PGlite local or Neon cloud)
- **Services:** Stripe (billing), Resend (email), OpenAI (AI features)

### Core Principles

1. **Feature-First Organization** - Code grouped by business feature
   - Backend: `server/features/[feature]/`
   - Frontend: `client/src/app/features/[feature]/`

2. **Separation of Concerns** - Routes → Handlers → Services → Storage

3. **Repository Pattern** - All database access through `storage` abstraction
   ```typescript
   // ✅ Good
   const user = await storage.getUser(userId);

   // ❌ Bad - don't use db directly
   const user = await db.select().from(users).where(eq(users.id, userId));
   ```

4. **Type Safety** - No `any` types, Zod validation on all inputs

### Key Files

| Path | Purpose |
|------|---------|
| `shared/schema.ts` | Database schema + Zod validation (single source of truth) |
| `server/shared/storage.ts` | Database abstraction layer |
| `server/db.ts` | Database connection (PGlite or Neon) |
| `server/routes.ts` | API route registration |
| `client/src/App.tsx` | Root router with auth check |

### Backend Feature Structure

```
server/features/[feature]/
├── [feature].routes.ts     # Route definitions + middleware
├── [feature].handlers.ts   # Request/response handling
├── [feature].schema.ts     # Zod validation schemas
├── [feature].service.ts    # Business logic (optional)
└── __tests__/              # Tests
```

### Frontend Feature Structure

```
client/src/app/features/[feature]/
├── [Feature].tsx           # Page component
├── components/             # Feature-specific components
└── hooks/                  # API hooks (if needed)
```

---

## Request Flow

```
Route → Middleware → Handler → Service → Storage → Database
        (auth,       (extract,   (business  (db ops)
         validate)    respond)    logic)
```

**Example:**
```typescript
// routes.ts
router.post('/checkout', authenticate, validate(schema), handlers.createCheckout);

// handlers.ts
export async function createCheckout(req: AuthRequest, res: Response) {
  const session = await billingService.createCheckoutSession(req.userId, req.body.priceId);
  res.json({ url: session.url });
}

// service.ts
async createCheckoutSession(userId: string, priceId: string) {
  const user = await storage.getUser(userId);
  return await stripe.checkout.sessions.create({ ... });
}
```

---

## Authentication

Multi-provider support via Strategy Pattern. Set `AUTH_PROVIDER` in `.env`:

- `email` - Email/Password with JWT (default)
- `google` - Google OAuth
- `apple` - Apple Sign-In
- `replit` - Replit OIDC
- `supabase` - Supabase Auth

All providers use unified middleware: `authenticate` from `server/shared/middleware/auth.ts`

---

## Database Schema

Schema defined in `shared/schema.ts` with Drizzle + Zod:

```typescript
export const users = pgTable('users', { ... });
export const insertUserSchema = createInsertSchema(users);
export type User = typeof users.$inferSelect;
```

**Main tables:** `users`, `subscriptions`, `usage`, `sessions`

**Adding a table:**
1. Define in `shared/schema.ts`
2. Run `npm run db:push`
3. Add methods to `IStorage` in `server/shared/storage.ts`

---

## Environment Variables

**Required:**
```bash
DB_MODE=pglite              # or 'neon'
DATABASE_URL=...            # Required only for Neon mode
SESSION_SECRET=...          # Min 32 chars
JWT_SECRET=...              # Min 32 chars
```

**Optional Services:**
```bash
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
RESEND_API_KEY=re_...
OPENAI_API_KEY=sk-...
```

---

## Path Aliases

```typescript
@app/*      → client/src/app/*
@shared/*   → client/src/shared/*
@marketing/* → client/src/marketing/*
@server/*   → server/*
```

---

## Error Handling

Use typed errors from `server/shared/lib/errors.ts`:

```typescript
throw new NotFoundError('User not found');      // 404
throw new UnauthorizedError('Not logged in');   // 401
throw new ValidationError('Invalid email');     // 400
throw new ConflictError('Email already exists'); // 409
```

---

## Key Patterns

**API Hooks (Frontend):**
```typescript
export function useUser() {
  return useQuery({
    queryKey: ['/api/user'],
    queryFn: async () => {
      const res = await fetch('/api/user');
      return res.json();
    },
  });
}
```

**Validation Middleware (Backend):**
```typescript
router.post('/endpoint', validate(mySchema), handler);
```

**Storage Methods:**
```typescript
await storage.getUser(id);
await storage.createUser({ email, password, name });
await storage.updateUser(id, { name: 'New Name' });
```

---

## Testing

**Run single test file:**
```bash
npm test -- server/features/billing
npm run test:frontend -- --grep "ComponentName"
```

**Test patterns:**
- Backend tests in `server/features/[feature]/__tests__/`
- Frontend tests in `client/__tests__/`
- Use `vitest` for both

---

## Common Issues

**TypeScript errors:** Run `npm run check` to see all errors

**Database not connecting:**
- Check `DB_MODE` and `DATABASE_URL` in `.env`
- Run `npm run setup` to reconfigure

**Sessions not persisting (PGlite mode):**
- Expected - PGlite uses memory store for sessions
- Sessions persist with Neon mode

**Stripe webhooks not working locally:**
- Run `npm run stripe:listen` in separate terminal
- Set `STRIPE_WEBHOOK_SECRET` from CLI output
