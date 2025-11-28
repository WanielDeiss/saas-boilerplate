# Development Documentation

Guides for developing and contributing to the SaaS boilerplate.

## 📚 Core Guides

### [Contributing Guide](CONTRIBUTING.md)
**Complete guide to adding features**
- Step-by-step feature creation
- Adding database tables
- Creating API endpoints
- Building UI components
- Integrating external APIs

### [Testing Checklist](TESTING_CHECKLIST.md)
**Ensure quality before deployment**
- Unit testing guidelines
- Integration testing
- E2E testing patterns
- Manual testing checklist

### [UI Polish Standards](UI_POLISH_STANDARDS.md)
**Maintain consistent UI/UX quality**
- Component styling standards
- Animation patterns
- Responsive design guidelines
- Accessibility requirements

---

## 🏗️ Architecture

**Before building, understand the architecture:**

- [Architecture Overview](../architecture/ARCHITECTURE.md) - Core principles and patterns
- [Design Patterns](../architecture/DESIGN_PATTERNS.md) - Required patterns and when to use them
- [Design System](../architecture/DESIGN_SYSTEM.md) - UI/UX guidelines
- [Theme System](../architecture/THEME_SYSTEM.md) - Customizable color system

---

## 🚀 Development Workflow

### 1. Plan Your Feature
- Read the [Contributing Guide](CONTRIBUTING.md)
- Understand existing patterns
- Check if similar features exist

### 2. Follow Architecture Patterns
- **Feature-first organization** - Group by business feature, not technical layer
- **Repository pattern** - All database access through `storage` abstraction
- **Middleware pattern** - Use middleware for auth, validation, rate-limiting
- **Type safety** - TypeScript strict mode + Zod validation

### 3. Create Backend
```
server/features/my-feature/
├── my-feature.routes.ts    # Routing + middleware
├── my-feature.handlers.ts  # Request/response handling
├── my-feature.schema.ts    # Zod validation
└── my-feature.service.ts   # Business logic (optional)
```

### 4. Create Frontend
```
client/src/features/my-feature/
├── MyFeature.tsx          # Page component
├── components/            # Feature-specific components
└── hooks/                 # API hooks with React Query
```

### 5. Test
- Write unit tests for business logic
- Test API endpoints with Postman/curl
- Test UI manually in browser
- Run type checks: `npm run check`

### 6. Review
- Check [UI Polish Standards](UI_POLISH_STANDARDS.md)
- Verify [Testing Checklist](TESTING_CHECKLIST.md)
- Ensure security best practices
- Review code for patterns

---

## 💻 Development Commands

```bash
# Start development server (hot reload)
npm run dev

# Type checking (no build)
npm run check

# Build for production
npm run build

# Start production server
npm start

# Database operations
npm run db:push      # Push schema changes
npm run db:generate  # Generate migrations (production)
```

---

## 🎨 Customization

### Change Theme Colors
1. Start dev server: `npm run dev`
2. Log in as admin
3. Visit `/admin/theme`
4. Adjust colors in the UI
5. Build to compile: `npm run build`

### Update Branding
- Logo: Replace in `client/src/shared/components/branding/`
- App name: Update in `.env` and `client/index.html`
- Favicon: Replace `client/public/favicon.ico`

### Add UI Components
- Use Radix UI primitives from `client/src/shared/components/ui/`
- Follow patterns in existing components
- See [Design System](../architecture/DESIGN_SYSTEM.md)

---

## 🔍 Code Quality

### Type Safety
- Strict TypeScript enabled
- Zod validation for all inputs
- Drizzle ORM for type-safe database queries

### Security
- Input validation on all endpoints
- Authentication middleware required
- Rate limiting on auth routes
- SQL injection protection (ORM)
- XSS protection (React escaping)

### Performance
- React Query for server state caching
- Vite for fast development builds
- Code splitting for production
- Database indexes on foreign keys

---

## 🐛 Debugging

### Backend Debugging
```bash
# View API logs in console
# All /api/* requests are logged with:
# - Method, path, status code
# - Response time
# - Response body (truncated)

# Enable detailed logging
DEBUG=true npm run dev
```

### Frontend Debugging
- React DevTools browser extension
- React Query DevTools (included in dev mode)
- Console logs show state changes

### Database Debugging
```bash
# View current schema
npx drizzle-kit introspect

# Check migrations
ls migrations/

# Reset database
npm run db:push
```

---

## 📦 Adding Dependencies

```bash
# Frontend dependencies
npm install package-name

# Backend dependencies (specify explicitly)
npm install package-name

# Dev dependencies
npm install -D package-name
```

**Note:** Keep dependencies minimal. Prefer built-in solutions when possible.

---

## 🔒 Environment Variables

See [`.env.example`](../../.env.example) for complete list.

**Development:**
```bash
NODE_ENV=development
DATABASE_URL=postgresql://localhost/saas_dev
DEBUG=true
```

**Production:**
```bash
NODE_ENV=production
DATABASE_URL=postgresql://prod.db.com/saas?sslmode=require
```

---

## 📚 Related Documentation

- [Architecture](../architecture/) - System design and patterns
- [Features](../features/) - Feature documentation
- [Security](../security/) - Security guidelines
- [Deployment](../deployment/) - Deployment guides

---

## 💬 Questions?

- 🐛 [Report Issue](https://github.com/yourusername/repo/issues)
- 💬 [Join Discussions](https://github.com/yourusername/repo/discussions)
- 📖 [Read Full Docs](../)
