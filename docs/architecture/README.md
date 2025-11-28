# Architecture Documentation

Technical architecture, design patterns, and system design documentation.

## 📚 Core Documentation

### [Architecture Overview](ARCHITECTURE.md) ⭐
**Must-read: Core architectural decisions and principles**
- Project structure
- Technology stack
- Feature-first organization
- Database design
- Authentication flow
- API design patterns
- Frontend architecture

### [Design Patterns](DESIGN_PATTERNS.md) ⭐
**Required patterns for all code**
- Must-have patterns (⭐⭐⭐)
  - Feature-first organization
  - Separation of concerns
  - Single responsibility
  - Middleware pattern
  - Repository pattern
  - Type safety
- Should-have patterns (⭐⭐)
  - Factory pattern
  - Strategy pattern
  - Singleton pattern

### [Design System](DESIGN_SYSTEM.md)
**UI/UX guidelines and component standards**
- Typography system
- Color palette
- Spacing scale
- Component library
- Layout patterns
- Responsive design
- Animation guidelines

### [Theme System](THEME_SYSTEM.md)
**Customizable color system**
- Theme architecture
- Color token system
- CSS custom properties
- Theme editor
- Dynamic theme switching
- Accessibility considerations

---

## 🏗️ Quick Architecture Overview

### Project Structure

```
├── client/              # Frontend React app
│   ├── src/
│   │   ├── app/        # Authenticated app (feature-first)
│   │   │   └── features/      # Dashboard, Settings, Agent, etc.
│   │   ├── marketing/   # Public pages (Landing, etc.)
│   │   └── shared/      # Shared components, hooks, utils
│   └── ...
├── server/              # Backend Express app
│   ├── features/        # Feature-first API organization
│   │   ├── auth/       # Authentication
│   │   ├── user/       # User management
│   │   ├── billing/    # Stripe integration
│   │   └── ...
│   ├── shared/          # Middleware, storage, config
│   └── ...
├── shared/              # Shared between client & server
│   └── schema.ts       # Database schema + Zod validation
└── docs/                # Documentation
```

### Tech Stack

**Frontend:**
- React 18 + TypeScript
- Vite (build tool)
- Wouter (routing)
- Tailwind CSS + Radix UI
- React Query (server state)
- Framer Motion (animations)

**Backend:**
- Express.js + TypeScript
- Drizzle ORM
- PostgreSQL (Neon)
- Passport.js (auth)
- Stripe SDK
- Resend SDK

---

## 🎯 Key Architectural Principles

### 1. Feature-First Organization ⭐⭐⭐

**Group by feature, not by technical layer**

```
✅ GOOD - Feature-first
server/features/
├── auth/
│   ├── auth.routes.ts
│   ├── auth.handlers.ts
│   └── auth.service.ts
└── billing/
    ├── billing.routes.ts
    └── billing.handlers.ts

❌ BAD - Layer-first
server/
├── routes/
│   ├── auth.routes.ts
│   └── billing.routes.ts
├── handlers/
│   ├── auth.handlers.ts
│   └── billing.handlers.ts
└── services/
    ├── auth.service.ts
    └── billing.service.ts
```

### 2. Separation of Concerns ⭐⭐⭐

**Each layer has ONE responsibility**

```
Routes → Middleware → Handlers → Services → Storage
  ↓          ↓           ↓          ↓          ↓
Routing   Validation  Request    Business  Database
          Auth        Response   Logic     Access
```

### 3. Repository Pattern ⭐⭐⭐

**All database access through storage abstraction**

```typescript
// ✅ GOOD - Use storage abstraction
const user = await storage.getUserById(userId);

// ❌ BAD - Direct database queries
const user = await db.select().from(users).where(eq(users.id, userId));
```

### 4. Type Safety ⭐⭐⭐

**TypeScript strict + Zod validation everywhere**

```typescript
// Schema definition with validation
export const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

// Type inference
type CreateUser = z.infer<typeof createUserSchema>;
```

---

## 🔄 Request Flow

### Backend Request Flow

```
HTTP Request
     ↓
Express Route
     ↓
Middleware (auth, validation, rate-limit)
     ↓
Handler (extract data, call service/storage)
     ↓
Service (business logic, external APIs) [optional]
     ↓
Storage (database operations)
     ↓
Handler (format response)
     ↓
HTTP Response
```

### Frontend Data Flow

```
Component
     ↓
React Query Hook
     ↓
API Call (fetch)
     ↓
Backend API
     ↓
React Query Cache
     ↓
Component Re-render
```

---

## 📋 File Responsibilities

### Backend Files

**routes.ts** - Routing + middleware
```typescript
router.post('/', authenticate, validate(schema), handler);
```

**handlers.ts** - Request/response handling
```typescript
export async function create(req: AuthRequest, res: Response) {
  const data = req.body;
  const result = await storage.create(data);
  res.json(result);
}
```

**service.ts** - Business logic (optional)
```typescript
export class BillingService {
  async createCheckout(userId: string, priceId: string) {
    // Stripe API calls, business logic
  }
}
```

**schema.ts** - Zod validation
```typescript
export const create = z.object({
  name: z.string().min(1),
});
```

### Frontend Files

**Feature.tsx** - Page component
```typescript
export function Feature() {
  const { data } = useFeature();
  return <div>...</div>;
}
```

**hooks/use-feature.tsx** - API integration
```typescript
export function useFeature() {
  return useQuery({
    queryKey: ['feature'],
    queryFn: () => fetch('/api/feature').then(r => r.json())
  });
}
```

**components/** - Feature-specific components

---

## 🎨 Design System Highlights

### Typography
- Font: Inter
- Headings: 5xl (hero), 3xl (page), 2xl (section)
- Body: base (16px)

### Colors
- Primary: Blue (customizable)
- Semantic: Success (green), Error (red), Warning (yellow)
- Neutrals: Gray scale

### Spacing
- Scale: 1, 2, 4, 6, 8, 12, 16, 24, 32, 48, 64px
- Consistent throughout

### Components
- Cards: `rounded-lg border p-6`
- Buttons: Primary/Secondary/Ghost variants
- Forms: Vertical stacking, labels above inputs

See [Design System](DESIGN_SYSTEM.md) for complete guidelines.

---

## 🔐 Security Architecture

- **Input Validation:** Zod schemas on all endpoints
- **Authentication:** JWT + session-based
- **Authorization:** Role-based access control
- **Rate Limiting:** Auth endpoints protected
- **SQL Injection:** Prevented by ORM
- **XSS:** Prevented by React escaping
- **CSRF:** Token-based protection

See [Security Guidelines](../security/SECURITY_GUIDELINES.md)

---

## 📈 Performance Considerations

- **Frontend:** Code splitting, lazy loading, React Query caching
- **Backend:** Connection pooling, database indexes
- **Database:** Proper indexes on foreign keys and frequently queried columns
- **Assets:** Vite optimization, image compression

---

## 🧪 Testing Strategy

- **Type Safety:** TypeScript strict mode catches errors at compile time
- **Validation:** Zod catches runtime errors
- **Manual Testing:** Test flows manually during development
- **Production Monitoring:** Error logging and monitoring

See [Testing Checklist](../development/TESTING_CHECKLIST.md)

---

## 📚 Learn More

### Related Documentation
- [Contributing Guide](../development/CONTRIBUTING.md) - Add features following patterns
- [Features](../features/) - Implemented features
- [Security](../security/) - Security best practices

### External Resources
- [React Documentation](https://react.dev)
- [Express.js Guide](https://expressjs.com)
- [Drizzle ORM](https://orm.drizzle.team)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

---

## 💬 Questions?

- 🐛 [Report Issue](https://github.com/yourusername/repo/issues)
- 💬 [Join Discussions](https://github.com/yourusername/repo/discussions)
- 📖 [Read Full Docs](../)
