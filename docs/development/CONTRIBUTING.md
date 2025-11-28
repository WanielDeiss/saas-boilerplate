# Contributing Guide

This guide explains how to add new features and extend the boilerplate.

---

## Table of Contents

1. [Adding a New Feature](#adding-a-new-feature)
2. [Adding a New API Endpoint](#adding-a-new-api-endpoint)
3. [Adding Database Tables](#adding-database-tables)
4. [Integrating External APIs](#integrating-external-apis)
5. [Adding Frontend Pages](#adding-frontend-pages)
6. [Writing Tests](#writing-tests)
7. [Common Patterns](#common-patterns)
8. [Adding a New Auth Provider](#adding-a-new-auth-provider)

---

## Adding a New Feature

Follow these steps to add a complete new feature (e.g., "notifications", "analytics", "team-management"):

### Step 1: Create Feature Folder

```bash
# Backend
mkdir -p server/features/my-feature

# Frontend
mkdir -p client/src/features/my-feature
```

### Step 2: Create Backend Files

```bash
cd server/features/my-feature

touch my-feature.routes.ts
touch my-feature.handlers.ts
touch my-feature.schema.ts
touch my-feature.test.ts
```

**Optional (if calling external APIs):**
```bash
touch my-feature.service.ts
```

### Step 3: Copy Pattern from Existing Feature

Use `features/user/` as a blueprint:

```typescript
// my-feature.routes.ts
import { Router } from 'express';
import { authenticate } from '@/shared/middleware/auth';
import { validate } from '@/shared/middleware/validate';
import * as handlers from './my-feature.handlers';
import * as schemas from './my-feature.schema';

export const myFeatureRouter = Router();

myFeatureRouter.get('/',
  authenticate,
  handlers.list
);

myFeatureRouter.post('/',
  authenticate,
  validate(schemas.create),
  handlers.create
);
```

```typescript
// my-feature.handlers.ts
import { Response } from 'express';
import { AuthRequest } from '@/shared/middleware/auth';
import { storage } from '@/shared/storage';

export async function list(req: AuthRequest, res: Response) {
  // Implementation
  res.json({ items: [] });
}

export async function create(req: AuthRequest, res: Response) {
  // Implementation
  res.json({ success: true });
}
```

```typescript
// my-feature.schema.ts
import { z } from 'zod';

export const create = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
});

export const update = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
});
```

### Step 4: Register Routes

```typescript
// server/index.ts
import { myFeatureRouter } from './features/my-feature/my-feature.routes';

// ... after other routes
app.use('/api/my-feature', myFeatureRouter);
```

### Step 5: Create Frontend Files

```bash
cd client/src/features/my-feature

mkdir -p components hooks pages api

touch components/MyFeatureList.tsx
touch hooks/use-my-feature.tsx
touch pages/MyFeature.tsx
touch api/my-feature-api.ts
```

### Step 6: Add Route to App

```typescript
// client/src/App.tsx
import MyFeature from '@/features/my-feature/pages/MyFeature';

function Router() {
  return (
    <Switch>
      {/* ... existing routes */}
      <Route path="/my-feature" component={MyFeature} />
    </Switch>
  );
}
```

---

## Adding a New API Endpoint

To add a single endpoint to an existing feature:

### Step 1: Add Schema (if needed)

```typescript
// features/user/user.schema.ts
export const changePassword = z.object({
  currentPassword: z.string().min(8),
  newPassword: z.string().min(8),
});
```

### Step 2: Add Handler

```typescript
// features/user/user.handlers.ts
export async function changePassword(req: AuthRequest, res: Response) {
  if (!req.userId) {
    throw new UnauthorizedError();
  }

  const { currentPassword, newPassword } = req.body;

  // Verify current password
  const user = await storage.getUser(req.userId);
  const isValid = await comparePassword(currentPassword, user.password);

  if (!isValid) {
    throw new ValidationError('Current password is incorrect');
  }

  // Update password
  const hashedPassword = await hashPassword(newPassword);
  await storage.updateUser(req.userId, { password: hashedPassword });

  res.json({ message: 'Password changed successfully' });
}
```

### Step 3: Add Route

```typescript
// features/user/user.routes.ts
userRouter.post('/change-password',
  authenticate,
  validate(schemas.changePassword),
  handlers.changePassword
);
```

---

## Adding Database Tables

### Step 1: Define Schema

```typescript
// shared/schema.ts
export const notifications = pgTable('notifications', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  message: text('message').notNull(),
  read: boolean('read').notNull().default(false),
  createdAt: timestamp('created_at').notNull().default(sql`now()`),
});

// Zod schemas
export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export const selectNotificationSchema = createSelectSchema(notifications);

// TypeScript types
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
```

### Step 2: Add Relations (if needed)

```typescript
// shared/schema.ts
export const usersRelations = relations(users, ({ many }) => ({
  notifications: many(notifications),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));
```

### Step 3: Push to Database

```bash
npm run db:push
```

This will create the table in your database.

### Step 4: Add Storage Methods

```typescript
// server/shared/storage.ts

// Add to IStorage interface
export interface IStorage {
  // ... existing methods

  // Notification operations
  getNotification(id: string): Promise<Notification | undefined>;
  getUserNotifications(userId: string): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markAsRead(id: string): Promise<Notification | undefined>;
}

// Add to DatabaseStorage implementation
export class DatabaseStorage implements IStorage {
  // ... existing methods

  async getNotification(id: string): Promise<Notification | undefined> {
    const [notification] = await db
      .select()
      .from(notifications)
      .where(eq(notifications.id, id));
    return notification || undefined;
  }

  async getUserNotifications(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const [notification] = await db
      .insert(notifications)
      .values(insertNotification)
      .returning();
    return notification;
  }

  async markAsRead(id: string): Promise<Notification | undefined> {
    const [notification] = await db
      .update(notifications)
      .set({ read: true })
      .where(eq(notifications.id, id))
      .returning();
    return notification || undefined;
  }
}
```

---

## Integrating External APIs

### Step 1: Add Configuration

```typescript
// server/shared/lib/config.ts
const configSchema = z.object({
  // ... existing config

  myService: z.object({
    apiKey: z.string(),
    apiUrl: z.string().url().default('https://api.myservice.com'),
  }),
});

export const config = configSchema.parse({
  // ... existing config

  myService: {
    apiKey: process.env.MY_SERVICE_API_KEY,
    apiUrl: process.env.MY_SERVICE_API_URL,
  },
});
```

### Step 2: Create Service

```typescript
// features/my-feature/my-feature.service.ts
import { config } from '@/shared/lib/config';

export class MyFeatureService {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = config.myService.apiKey;
    this.baseUrl = config.myService.apiUrl;
  }

  async doSomething(data: any) {
    const response = await fetch(`${this.baseUrl}/endpoint`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    return await response.json();
  }
}

// Singleton
export const myFeatureService = new MyFeatureService();
```

### Step 3: Use in Handler

```typescript
// features/my-feature/my-feature.handlers.ts
import { myFeatureService } from './my-feature.service';

export async function create(req: AuthRequest, res: Response) {
  const result = await myFeatureService.doSomething(req.body);
  res.json(result);
}
```

### Step 4: Add to Replit Secrets

In Replit:
1. Click "Secrets" (lock icon) in sidebar
2. Add `MY_SERVICE_API_KEY` with your API key
3. Add `MY_SERVICE_API_URL` (optional if using default)

---

## Adding Frontend Pages

### Step 1: Create Page Component

```tsx
// client/src/features/my-feature/pages/MyFeature.tsx
import { DashboardHeader } from '@/components/dashboard-header';
import { MyFeatureList } from '../components/MyFeatureList';

export default function MyFeature() {
  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />
      <main className="container mx-auto px-4 max-w-7xl py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold mb-2">
            My Feature
          </h1>
          <p className="text-muted-foreground">
            Feature description
          </p>
        </div>

        <MyFeatureList />
      </main>
    </div>
  );
}
```

### Step 2: Create API Client

```typescript
// client/src/features/my-feature/api/my-feature-api.ts
import { apiRequest } from '@/lib/queryClient';

export const myFeatureApi = {
  list: async () => {
    const response = await apiRequest('GET', '/api/my-feature', undefined);
    return response.json();
  },

  create: async (data: any) => {
    const response = await apiRequest('POST', '/api/my-feature', data);
    return response.json();
  },

  update: async (id: string, data: any) => {
    const response = await apiRequest('PATCH', `/api/my-feature/${id}`, data);
    return response.json();
  },

  delete: async (id: string) => {
    const response = await apiRequest('DELETE', `/api/my-feature/${id}`, undefined);
    return response.json();
  },
};
```

### Step 3: Create React Query Hook

```tsx
// client/src/features/my-feature/hooks/use-my-feature.tsx
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { myFeatureApi } from '../api/my-feature-api';

export function useMyFeatureList() {
  return useQuery({
    queryKey: ['/api/my-feature'],
    queryFn: myFeatureApi.list,
  });
}

export function useCreateMyFeature() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: myFeatureApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/my-feature'] });
    },
  });
}

export function useUpdateMyFeature() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      myFeatureApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/my-feature'] });
    },
  });
}

export function useDeleteMyFeature() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: myFeatureApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/my-feature'] });
    },
  });
}
```

### Step 4: Create Component

```tsx
// client/src/features/my-feature/components/MyFeatureList.tsx
import { useMyFeatureList, useCreateMyFeature } from '../hooks/use-my-feature';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function MyFeatureList() {
  const { data: items, isLoading } = useMyFeatureList();
  const createMutation = useCreateMyFeature();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-4">
      <Button
        onClick={() => createMutation.mutate({ name: 'New Item' })}
      >
        Create New
      </Button>

      {items?.map((item: any) => (
        <Card key={item.id}>
          <CardHeader>
            <CardTitle>{item.name}</CardTitle>
          </CardHeader>
          <CardContent>
            {item.description}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
```

### Step 5: Add Route

```tsx
// client/src/App.tsx
import MyFeature from '@/features/my-feature/pages/MyFeature';

function Router() {
  return (
    <Switch>
      {/* ... existing routes */}
      <Route path="/my-feature" component={MyFeature} />
    </Switch>
  );
}
```

---

## Writing Tests

### Step 1: Install Test Dependencies

```bash
npm install -D vitest @testing-library/react @testing-library/user-event
```

### Step 2: Create Test File

```typescript
// features/user/user.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { storage } from '@/shared/storage';
import { createUser } from './user.handlers';

describe('User Feature', () => {
  beforeEach(async () => {
    // Clean up test data
  });

  describe('createUser', () => {
    it('should create a new user', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
      };

      const user = await storage.createUser(userData);

      expect(user.email).toBe(userData.email);
      expect(user.firstName).toBe(userData.firstName);
    });

    it('should hash password', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
      };

      const user = await storage.createUser(userData);

      expect(user.password).not.toBe(userData.password);
      expect(user.password.length).toBeGreaterThan(20);
    });
  });
});
```

### Step 3: Run Tests

```bash
npm test
```

---

## Common Patterns

### Pattern: Protected Route

```typescript
userRouter.get('/profile',
  authenticate,        // ← Require authentication
  handlers.getProfile
);
```

### Pattern: Role-Based Access

```typescript
// server/shared/middleware/require-role.ts
export function requireRole(role: 'admin' | 'user') {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (req.user?.role !== role) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    next();
  };
}

// Usage
adminRouter.get('/users',
  authenticate,
  requireRole('admin'),
  handlers.listAllUsers
);
```

### Pattern: Pagination

```typescript
// Schema
export const listQuery = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

// Handler
export async function list(req: AuthRequest, res: Response) {
  const { page, limit } = req.query;
  const offset = (page - 1) * limit;

  const items = await storage.listPaginated(offset, limit);
  const total = await storage.count();

  res.json({
    items,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
}
```

### Pattern: File Upload

```typescript
// Install multer
npm install multer @types/multer

// Configure
import multer from 'multer';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

// Use
userRouter.post('/avatar',
  authenticate,
  upload.single('avatar'),
  handlers.uploadAvatar
);

// Handler
export async function uploadAvatar(req: AuthRequest, res: Response) {
  if (!req.file) {
    throw new ValidationError('No file uploaded');
  }

  // Upload to storage (S3, Cloudinary, etc.)
  const url = await uploadService.upload(req.file.buffer);

  await storage.updateUser(req.userId, { avatarUrl: url });

  res.json({ avatarUrl: url });
}
```

### Pattern: Webhook Handler

```typescript
// Disable JSON parsing for webhooks
app.post('/api/billing/webhook',
  express.raw({ type: 'application/json' }),
  handlers.handleWebhook
);

// Handler
export async function handleWebhook(req: Request, res: Response) {
  const signature = req.headers['stripe-signature'] as string;

  // Verify webhook signature
  const event = stripe.webhooks.constructEvent(
    req.body,
    signature,
    config.stripe.webhookSecret
  );

  // Handle event
  switch (event.type) {
    case 'checkout.session.completed':
      await billingService.handleCheckoutComplete(event.data.object);
      break;
    // ... more events
  }

  res.json({ received: true });
}
```

---

## Adding a New Auth Provider

The authentication system uses the **Strategy Pattern** to support multiple auth methods. Adding a new provider is straightforward.

### Step 1: Create Provider Class

```bash
touch server/features/auth/providers/my-provider.ts
```

```typescript
// server/features/auth/providers/my-provider.ts
import type { Express, RequestHandler } from 'express';
import type { IAuthProvider, ProviderMetadata } from '../auth.types';

export class MyAuthProvider implements IAuthProvider {
  readonly metadata: ProviderMetadata = {
    name: 'My Auth Provider',
    type: 'oauth', // or 'email', 'magic-link'
    requiresPassword: false,
  };

  /**
   * Setup provider routes and middleware
   * Called once during app initialization
   */
  async setup(app: Express): Promise<void> {
    // Setup routes and middleware
    app.get('/api/auth/my-provider/login', /* ... */);
    app.get('/api/auth/my-provider/callback', /* ... */);
    app.get('/api/auth/my-provider/logout', /* ... */);
  }

  /**
   * Middleware to check if request is authenticated
   * Returns 401 if not authenticated
   */
  requireAuth(): RequestHandler {
    return async (req, res, next) => {
      // Check if user is authenticated
      if (!this.isAuthenticated(req)) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      next();
    };
  }

  /**
   * Extract user ID from request
   */
  getUserId(req: any): string | undefined {
    // Extract user ID from request (provider-specific)
    return req.user?.id;
  }

  // Private helper methods...
  private isAuthenticated(req: any): boolean {
    // Provider-specific auth check
    return !!req.user;
  }
}
```

### Step 2: Register Provider

```typescript
// server/shared/lib/auth/provider-manager.ts
import { MyAuthProvider } from '../../../features/auth/providers/my-provider';

class AuthProviderManager {
  initialize(providerType?: string): IAuthProvider {
    const type = providerType || process.env.AUTH_PROVIDER || 'replit';

    switch (type) {
      case 'replit':
        return new ReplitAuthProvider();
      case 'my-provider':  // ← Add here
        return new MyAuthProvider();
      // ...
    }
  }
}
```

### Step 3: Update Config

```typescript
// server/shared/lib/config.ts
const configSchema = z.object({
  auth: z.object({
    provider: z.enum(['replit', 'email', 'supabase', 'my-provider']), // ← Add here

    myProvider: z.object({  // ← Add config section
      clientId: z.string().optional(),
      clientSecret: z.string().optional(),
    }).optional(),
  }),
});
```

### Step 4: Set Environment Variable

```bash
# Replit Secrets
AUTH_PROVIDER=my-provider
MY_PROVIDER_CLIENT_ID=...
MY_PROVIDER_CLIENT_SECRET=...
```

**That's it!** The unified `authenticate` middleware will automatically use your provider.

### Example: Auth0 Provider

```typescript
import Auth0Strategy from 'passport-auth0';
import passport from 'passport';

export class Auth0Provider implements IAuthProvider {
  readonly metadata = {
    name: 'Auth0',
    type: 'oauth' as const,
    requiresPassword: false,
  };

  async setup(app: Express): Promise<void> {
    app.use(session(/* ... */));
    app.use(passport.initialize());
    app.use(passport.session());

    passport.use(
      new Auth0Strategy(
        {
          domain: process.env.AUTH0_DOMAIN!,
          clientID: process.env.AUTH0_CLIENT_ID!,
          clientSecret: process.env.AUTH0_CLIENT_SECRET!,
          callbackURL: '/api/auth/auth0/callback',
        },
        async (accessToken, refreshToken, extraParams, profile, done) => {
          await storage.upsertUser({
            id: profile.id,
            email: profile.emails?.[0]?.value,
            // ...
          });
          done(null, profile);
        }
      )
    );

    app.get('/api/auth/auth0/login', passport.authenticate('auth0'));
    app.get('/api/auth/auth0/callback',
      passport.authenticate('auth0', { failureRedirect: '/login' }),
      (req, res) => res.redirect('/')
    );
  }

  requireAuth(): RequestHandler {
    return (req, res, next) => {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      next();
    };
  }

  getUserId(req: any): string | undefined {
    return req.user?.id;
  }
}
```

---

## Best Practices

### DO ✅

- Follow the feature-first structure
- Use TypeScript strict mode
- Validate all inputs with Zod
- Use typed errors (NotFoundError, ValidationError, etc.)
- Add JSDoc comments to public functions
- Write tests for business logic
- Use meaningful variable names
- Keep handlers thin (delegate to services)
- Use storage abstraction for database access

### DON'T ❌

- Don't use `any` types
- Don't skip validation
- Don't put business logic in routes
- Don't access database directly (use storage)
- Don't leak error details to client
- Don't commit secrets to git
- Don't skip error handling
- Don't create god objects (classes that do everything)

---

## Getting Help

- **Architecture:** See [docs/ARCHITECTURE.md](./ARCHITECTURE.md)
- **Patterns:** See [docs/DESIGN_PATTERNS.md](./DESIGN_PATTERNS.md)
- **Examples:** Look at `features/user/` for complete examples

---

## Project-Specific Notes

### Replit-Specific

- Use Replit Secrets instead of `.env` files
- Server runs on port 5000 (or `PORT` env var)
- Database URL is in `DATABASE_URL` secret

### Database Migrations

We use `drizzle-kit push` (not migrations) for simplicity:

```bash
npm run db:push
```

**Important:** This will overwrite your database schema. For production, consider using proper migrations.

### Design System

Follow the design guidelines in [design_guidelines.md](../design_guidelines.md):
- Use Inter font for text
- Use Radix UI components
- Follow Tailwind spacing conventions
- Use the defined color palette
