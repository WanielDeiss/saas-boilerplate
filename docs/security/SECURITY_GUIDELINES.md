# Security Guidelines for Developers

**Version:** 1.0.0
**Last Updated:** 2025-01-18

This document provides security best practices for developers working on this SaaS boilerplate.

---

## Table of Contents

1. [Input Validation](#input-validation)
2. [Authentication & Authorization](#authentication--authorization)
3. [File Uploads](#file-uploads)
4. [API Security](#api-security)
5. [Error Handling](#error-handling)
6. [Secrets Management](#secrets-management)
7. [Database Security](#database-security)
8. [Security Checklist](#security-checklist)

---

## Input Validation

### Always Validate User Input

**Rule:** ALL user input MUST be validated with Zod schemas.

### Body Validation

```typescript
// 1. Create schema in feature/[feature].schema.ts
export const createUserSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().min(1).max(255),
});

// 2. Apply to route
import { validate } from '@server/shared/middleware/validate';

router.post(
  '/users',
  validate(schemas.createUserSchema), // ← Validates req.body
  asyncHandler(handlers.createUser)
);
```

### Query Parameter Validation

```typescript
// 1. Create schema
export const listUsersQuery = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  search: z.string().optional(),
});

// 2. Apply to route
import { validateQuery } from '@server/shared/middleware/validate';

router.get(
  '/users',
  validateQuery(schemas.listUsersQuery), // ← Validates req.query
  asyncHandler(handlers.listUsers)
);
```

### URL Parameter Validation

```typescript
// 1. Create schema
export const userIdParams = z.object({
  id: z.string().uuid('Invalid user ID format'),
});

// 2. Apply to route
import { validateParams } from '@server/shared/middleware/validate';

router.get(
  '/users/:id',
  validateParams(schemas.userIdParams), // ← Validates req.params
  asyncHandler(handlers.getUser)
);
```

### ⚠️ NEVER Skip Validation

```typescript
// ❌ BAD - No validation
router.post('/users', handlers.createUser);

// ✅ GOOD - Validation enforced
router.post('/users', validate(schemas.createUser), handlers.createUser);
```

---

## Authentication & Authorization

### Protecting Routes

```typescript
import { authenticate } from '@server/shared/middleware/auth';
import { requireAdmin } from '@server/shared/middleware/require-role';

// Public route - no auth
router.get('/public', handlers.publicEndpoint);

// User route - authentication required
router.get('/profile', authenticate, handlers.getProfile);

// Admin route - authentication + admin role required
router.get('/admin/users', authenticate, requireAdmin, handlers.listUsers);
```

### Middleware Order Matters

```typescript
// ✅ CORRECT ORDER
router.post(
  '/admin/users',
  authenticate,        // 1. Check authentication
  requireAdmin,        // 2. Check authorization
  validate(schema),    // 3. Validate input
  asyncHandler(handler) // 4. Execute handler
);

// ❌ WRONG ORDER - Validation before auth
router.post(
  '/admin/users',
  validate(schema),    // ❌ Validates before checking auth
  authenticate,
  requireAdmin,
  asyncHandler(handler)
);
```

### User Ownership Validation

```typescript
// ✅ GOOD - Validate user can only access their own data
export async function getProfile(req: AuthRequest, res: Response) {
  const userId = req.userId; // From authenticate middleware

  // Use userId from authenticated session
  const user = await storage.getUser(userId);
  res.json(user);
}

// ❌ BAD - Using user ID from request body
export async function getProfile(req: AuthRequest, res: Response) {
  const userId = req.body.userId; // ❌ User can provide any ID
  const user = await storage.getUser(userId);
  res.json(user);
}
```

### Session Security

```typescript
// Session configuration (already configured in server/shared/lib/session.ts)
{
  secret: process.env.SESSION_SECRET, // Min 32 characters
  cookie: {
    httpOnly: true,              // Prevents XSS access to cookie
    secure: NODE_ENV === 'production', // HTTPS only in production
    sameSite: 'lax',             // CSRF protection
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  }
}
```

---

## File Uploads

### Secure File Upload Configuration

```typescript
import multer from 'multer';

// ✅ GOOD - Secure configuration
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Whitelist allowed file types
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

// Apply to route
router.post('/avatar', authenticate, upload.single('avatar'), handlers.uploadAvatar);
```

### File Upload Security Checklist

- ✅ Set maximum file size limit
- ✅ Validate file MIME type
- ✅ Sanitize file names (remove special characters)
- ✅ Use unique file names (timestamp prefix)
- ✅ Store files outside web root (if possible)
- ✅ Scan uploaded files for malware (production recommendation)

---

## API Security

### Rate Limiting

```typescript
import { createAuthRateLimiter } from '@server/shared/middleware/rate-limit';

// Apply rate limiting to sensitive endpoints
const authLimiter = createAuthRateLimiter();

router.post('/login', authLimiter, validate(schema), handler);
router.post('/register', authLimiter, validate(schema), handler);
```

### Security Headers

Security headers are automatically applied to all routes via middleware in `server/index.ts`.

**Headers Applied:**
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- `Strict-Transport-Security` (production only)
- `Content-Security-Policy`
- `Referrer-Policy`
- `Permissions-Policy`

**No action required - headers are automatic.**

### CORS Configuration

CORS is configured in `server/shared/middleware/security.ts`.

**Production Setup:**
```bash
# .env
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

---

## Error Handling

### Always Use asyncHandler

```typescript
import { asyncHandler } from '@server/shared/middleware/async-handler';

// ✅ GOOD - asyncHandler catches errors
router.get('/users', asyncHandler(async (req, res) => {
  const users = await storage.listUsers();
  res.json(users);
}));

// ❌ BAD - Errors not caught
router.get('/users', async (req, res) => {
  const users = await storage.listUsers(); // Unhandled promise rejection
  res.json(users);
});
```

### Use Typed Errors

```typescript
import { NotFoundError, ValidationError, UnauthorizedError } from '@server/shared/lib/errors';

export async function getUser(req: AuthRequest, res: Response) {
  const user = await storage.getUser(req.params.id);

  if (!user) {
    // ✅ GOOD - Typed error with correct status code
    throw new NotFoundError('User not found');
  }

  res.json(user);
}
```

**Available Error Classes:**
- `ValidationError` (400)
- `UnauthorizedError` (401)
- `ForbiddenError` (403)
- `NotFoundError` (404)
- `ConflictError` (409)
- `TooManyRequestsError` (429)
- `InternalServerError` (500)

### Don't Leak Sensitive Information

```typescript
// ❌ BAD - Leaks internal details
throw new Error(`Database connection failed: ${dbError.message}`);

// ✅ GOOD - Generic message
throw new InternalServerError('Service temporarily unavailable');

// Log details server-side
console.error('Database error:', dbError);
```

---

## Secrets Management

### Environment Variables

```typescript
// ✅ GOOD - Use environment variables
const apiKey = process.env.STRIPE_SECRET_KEY;

// ❌ BAD - Hardcoded secrets
const apiKey = 'sk_test_123456789';
```

### Config Validation

All environment variables are validated at startup in `server/shared/lib/config.ts`.

**Adding New Secrets:**
```typescript
// server/shared/lib/config.ts
const configSchema = z.object({
  // ... existing config
  myService: z.object({
    apiKey: z.string().min(1, 'API key is required'),
  }).optional(),
});

export const config = configSchema.parse({
  // ... existing config
  myService: process.env.MY_SERVICE_API_KEY ? {
    apiKey: process.env.MY_SERVICE_API_KEY,
  } : undefined,
});
```

### Never Log Secrets

```typescript
// ❌ BAD - Logs API key
console.log('Stripe key:', process.env.STRIPE_SECRET_KEY);

// ✅ GOOD - Logs without secret
console.log('Stripe configured:', !!process.env.STRIPE_SECRET_KEY);
```

---

## Database Security

### Always Use ORM (Drizzle)

```typescript
import { db } from '@server/db';
import { users } from '@shared/schema';
import { eq } from 'drizzle-orm';

// ✅ GOOD - Parameterized query
const user = await db.select().from(users).where(eq(users.email, email));

// ❌ BAD - Raw SQL (NEVER DO THIS)
const user = await db.execute(`SELECT * FROM users WHERE email = '${email}'`);
```

### Storage Abstraction

**Always use the storage layer instead of direct database access in handlers.**

```typescript
import { storage } from '@server/shared/storage';

// ✅ GOOD - Use storage abstraction
export async function getUser(req: AuthRequest, res: Response) {
  const user = await storage.getUser(req.params.id);
  res.json(user);
}

// ❌ BAD - Direct database access in handler
export async function getUser(req: AuthRequest, res: Response) {
  const user = await db.select().from(users).where(eq(users.id, req.params.id));
  res.json(user);
}
```

### Sensitive Data Filtering

```typescript
// ✅ GOOD - Remove password from response
const { password, ...userWithoutPassword } = user;
res.json(userWithoutPassword);

// ❌ BAD - Password in response
res.json(user); // Contains password field
```

---

## Security Checklist

### For Every New Endpoint

- [ ] Authentication middleware applied (if protected)
- [ ] Authorization middleware applied (if admin-only)
- [ ] Request body validation with Zod schema
- [ ] Query parameter validation (if applicable)
- [ ] URL parameter validation (if applicable)
- [ ] asyncHandler wrapper used
- [ ] Rate limiting applied (if sensitive)
- [ ] Sensitive data filtered from responses
- [ ] Error handling with typed errors
- [ ] User ownership validated (if applicable)

### For Every New Feature

- [ ] All endpoints follow security checklist
- [ ] No raw SQL queries
- [ ] No hardcoded secrets
- [ ] File uploads validated (if applicable)
- [ ] Tests written (including security tests)
- [ ] Documentation updated

### Before Production Deployment

- [ ] `npm audit` run and vulnerabilities fixed
- [ ] All environment variables configured
- [ ] HTTPS enforced (Strict-Transport-Security)
- [ ] ALLOWED_ORIGINS configured for CORS
- [ ] Rate limiting configured
- [ ] Error logging configured
- [ ] Database backups configured
- [ ] Secrets rotated (if needed)

---

## Common Security Mistakes to Avoid

### 1. Missing Validation

```typescript
// ❌ BAD
router.post('/users', handlers.createUser);

// ✅ GOOD
router.post('/users', validate(schemas.createUser), handlers.createUser);
```

### 2. Missing Authentication

```typescript
// ❌ BAD - No auth on protected route
router.get('/profile', handlers.getProfile);

// ✅ GOOD
router.get('/profile', authenticate, handlers.getProfile);
```

### 3. User ID from Request

```typescript
// ❌ BAD - User can provide any ID
const userId = req.body.userId;

// ✅ GOOD - Use authenticated user ID
const userId = req.userId; // From authenticate middleware
```

### 4. Password in Responses

```typescript
// ❌ BAD - Password leaked
res.json(user);

// ✅ GOOD - Password removed
const { password, ...sanitized } = user;
res.json(sanitized);
```

### 5. Raw SQL

```typescript
// ❌ BAD - SQL injection vulnerable
db.execute(`SELECT * FROM users WHERE id = '${id}'`);

// ✅ GOOD - Parameterized query
db.select().from(users).where(eq(users.id, id));
```

---

## Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Zod Documentation](https://zod.dev/)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [Node.js Security Checklist](https://blog.risingstack.com/node-js-security-checklist/)

---

## Questions?

For security concerns or questions, please:
1. Review this guide
2. Check `SECURITY_AUDIT.md` for audit results
3. Review existing feature implementations
4. Ask the team lead

**Remember: Security is everyone's responsibility.**

---

**Last Updated:** 2025-01-18
