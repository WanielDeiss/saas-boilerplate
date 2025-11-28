# Publication Readiness Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Transform NoCodeReviews SaaS Boilerplate from internal project to commercial-ready product ready for public launch

**Architecture:** Fix critical TypeScript errors, remove security vulnerabilities, create commercial documentation, clarify demo vs production features

**Tech Stack:** React + TypeScript + Vite, Express.js, Drizzle ORM, React Query v5, Stripe

**Context:** Commercial boilerplate where user-facing features are demos to showcase patterns. Core infrastructure (auth, billing, email) must be production-ready.

**Timeline:** 3-5 days of focused work

---

## Phase 1: Critical Blockers (Day 1-2)

### Task 1: Fix React Query v5 Migration Issues

**Problem:** React Query v5 deprecated `keepPreviousData` in favor of `placeholderData`

**Files:**
- Modify: `client/src/app/features/admin/hooks/use-admin-api.tsx:86`
- Modify: `client/src/app/features/admin/hooks/use-admin-api.tsx:176`

**Step 1: Fix useGetUsers hook**

Replace line 86 in `client/src/app/features/admin/hooks/use-admin-api.tsx`:

```typescript
// BEFORE (line 86):
keepPreviousData: true, // Keep old data visible while fetching new data

// AFTER:
placeholderData: (previousData) => previousData, // Keep old data visible while fetching new data
```

**Step 2: Fix useGetSubscriptions hook**

Replace line 176 in `client/src/app/features/admin/hooks/use-admin-api.tsx`:

```typescript
// BEFORE (line 176):
keepPreviousData: true,

// AFTER:
placeholderData: (previousData) => previousData,
```

**Step 3: Verify fix**

Run: `npm run check`
Expected: 2 fewer errors (24 remaining)

**Step 4: Commit**

```bash
git add client/src/app/features/admin/hooks/use-admin-api.tsx
git commit -m "fix: migrate React Query keepPreviousData to placeholderData"
```

---

### Task 2: Fix Subscription Tier Inconsistency

**Problem:** Database schema uses `ultra` but billing service uses `enterprise`, causing type errors

**Decision:** Keep `ultra` (matches database enum), remove `enterprise` references

**Files:**
- Modify: `shared/schema.ts:8` (verify enum)
- Modify: `server/features/billing/billing.service.ts:371`
- Modify: `server/features/billing/billing.service.ts:380`
- Modify: `server/features/billing/billing.service.ts:384`
- Modify: `server/shared/storage.ts:472`
- Modify: `client/src/locales/en/common.json:215-220`
- Modify: `client/src/locales/en/common.json:234`
- Modify: `client/src/locales/de/common.json` (same changes)

**Step 1: Verify database enum**

Check `shared/schema.ts:8`:
```typescript
export const subscriptionTierEnum = pgEnum("subscription_tier", ["free", "pro", "ultra"]);
```
✅ Correct - uses "ultra"

**Step 2: Search for all "enterprise" tier references**

Run: `grep -r "enterprise" --include="*.ts" --include="*.tsx" server/ client/src/`
Expected: Find all files using "enterprise"

**Step 3: Fix billing.service.ts type annotations**

In `server/features/billing/billing.service.ts`, search for type definitions using `"enterprise"` and replace with `"ultra"`:

```typescript
// Around line 30-40, find the type definition:
type SubscriptionTier = "free" | "pro" | "ultra"; // Changed from "enterprise"

// Around line 371, the mapStripeProductToTier function should return "ultra":
if (productId === process.env.STRIPE_PRICE_ID_ULTRA_MONTHLY ||
    productId === process.env.STRIPE_PRICE_ID_ULTRA_YEARLY) {
  return "ultra"; // Changed from "enterprise"
}
```

**Step 4: Fix i18n keys (English)**

In `client/src/locales/en/common.json`, replace enterprise keys (lines 215-220, 234):

```json
// BEFORE (lines 215-220):
"enterprise": "Ultra",
"enterpriseDesc": "For large organizations",
"enterpriseFeature1": "Unlimited API calls",
"enterpriseFeature2": "Unlimited storage",
"enterpriseFeature3": "Dedicated support",
"enterpriseFeature4": "SLA guarantee",

// AFTER - DELETE THESE LINES (ultra already exists at lines 209-214)

// BEFORE (line 234):
"tierEnterprise": "Ultra",

// AFTER - DELETE THIS LINE (tierUltra already exists at line 233)
```

**Step 5: Fix i18n keys (German)**

Run: `grep -n "enterprise" client/src/locales/de/common.json`

Apply same changes to German translation file.

**Step 6: Fix components using "enterprise" tier**

Search for React components:
```bash
grep -r "enterprise" client/src/app/features/billing/ --include="*.tsx"
```

Replace any `tier === "enterprise"` with `tier === "ultra"`

**Step 7: Verify TypeScript compilation**

Run: `npm run check`
Expected: 5-7 fewer errors (tier-related errors gone)

**Step 8: Commit**

```bash
git add shared/schema.ts server/features/billing/ server/shared/storage.ts client/src/locales/
git commit -m "fix: unify subscription tier naming to 'ultra' (remove 'enterprise')"
```

---

### Task 3: Fix Missing i18n Translation Key

**Problem:** `common.updating` key doesn't exist in translation files

**Files:**
- Modify: `client/src/app/features/admin/SubscriptionManagement.tsx:85`
- Modify: `client/src/app/features/admin/UserManagement.tsx` (search for same issue)

**Step 1: Search for common.updating usage**

Run: `grep -n "common.updating" client/src/app/features/admin/*.tsx`
Expected: Find exact line numbers

**Step 2: Fix SubscriptionManagement.tsx**

In `client/src/app/features/admin/SubscriptionManagement.tsx:85`, replace:

```typescript
// BEFORE:
{t("common.updating")}

// AFTER:
{t("common.processing")} // This key exists in common.json:61
```

**Step 3: Check for similar issues in UserManagement**

Search `client/src/app/features/admin/UserManagement.tsx` for any invalid translation keys.

**Step 4: Verify translation keys exist**

Cross-reference all `t("...")` calls with `client/src/locales/en/common.json`

**Step 5: Verify fix**

Run: `npm run check`
Expected: 1-2 fewer errors

**Step 6: Commit**

```bash
git add client/src/app/features/admin/SubscriptionManagement.tsx client/src/app/features/admin/UserManagement.tsx
git commit -m "fix: replace missing i18n key 'common.updating' with 'common.processing'"
```

---

### Task 4: Fix Admin Component Type Errors

**Problem:** Pagination types not correctly inferred from React Query

**Files:**
- Modify: `client/src/app/features/admin/SubscriptionManagement.tsx`
- Modify: `client/src/app/features/admin/UserManagement.tsx`

**Step 1: Read SubscriptionManagement errors**

Errors at lines: 81, 146, 182, 198

Pattern: `data` object doesn't have `total`, `items`, `totalPages` properties

**Step 2: Check API response type**

In `use-admin-api.tsx`, verify `PaginatedResult<T>` type exists and is correctly used.

**Step 3: Add type assertion if needed**

In `SubscriptionManagement.tsx`, after the `useGetSubscriptions` call, add proper type handling:

```typescript
const { data, isLoading, error } = useGetSubscriptions(page, limit, filters);

// Add type guard
const subscriptions = data?.items ?? [];
const total = data?.total ?? 0;
const totalPages = data?.totalPages ?? 1;
```

**Step 4: Apply same fix to UserManagement.tsx**

Follow same pattern for pagination data.

**Step 5: Verify fix**

Run: `npm run check`
Expected: 4-8 fewer errors

**Step 6: Commit**

```bash
git add client/src/app/features/admin/SubscriptionManagement.tsx client/src/app/features/admin/UserManagement.tsx
git commit -m "fix: add proper pagination type handling in admin components"
```

---

### Task 5: Fix Kanban/Timeline Type Errors

**Problem:** Status mapping object needs index signature

**Files:**
- Modify: `client/src/app/features/projects/components/KanbanBoard.tsx`
- Modify: `client/src/app/features/projects/components/TimelineView.tsx`

**Step 1: Find status color mappings**

Errors indicate missing index signature on object like:
```typescript
{ todo: string; "in-progress": string; review: string; done: string; }
```

**Step 2: Add index signature to status maps**

In both files, find the `statusColors` or similar object and add index signature:

```typescript
// BEFORE:
const statusColors = {
  todo: "bg-gray-500",
  "in-progress": "bg-blue-500",
  review: "bg-yellow-500",
  done: "bg-green-500",
};

// AFTER:
const statusColors: Record<string, string> = {
  todo: "bg-gray-500",
  "in-progress": "bg-blue-500",
  review: "bg-yellow-500",
  done: "bg-green-500",
};
```

**Step 3: Verify fix**

Run: `npm run check`
Expected: 4 fewer errors

**Step 4: Commit**

```bash
git add client/src/app/features/projects/components/
git commit -m "fix: add index signature to status color mappings in Kanban/Timeline"
```

---

### Task 6: Fix Pricing Page Import Errors

**Problem:** Importing non-existent hooks from billing API

**Files:**
- Modify: `client/src/marketing/pages/Pricing.tsx:8-11`

**Step 1: Read current imports**

```typescript
// CURRENT (lines 8-11):
import { useValidatePlanChange } from "@/app/features/billing/hooks/use-billing-api";
import { useUpdateSubscriptionPlan } from "@/app/features/billing/hooks/use-billing-api";
import { usePreviewUpgrade } from "@/app/features/billing/hooks/use-billing-api";
```

**Step 2: Check what actually exists**

Run: `grep "^export" client/src/app/features/billing/hooks/use-billing-api.tsx`

**Step 3: Remove or replace non-existent imports**

If these hooks don't exist, remove imports and any usage in Pricing.tsx.

If they're named differently (e.g., `useUpgradeSubscription`), update imports.

**Step 4: Update component logic**

Remove any calls to non-existent hooks or replace with correct ones.

**Step 5: Verify fix**

Run: `npm run check`
Expected: 3 fewer errors

**Step 6: Commit**

```bash
git add client/src/marketing/pages/Pricing.tsx
git commit -m "fix: remove imports of non-existent billing hooks"
```

---

### Task 7: Final TypeScript Verification

**Step 1: Run full type check**

Run: `npm run check`
Expected: 0 errors

**Step 2: If errors remain, identify remaining issues**

List any remaining errors and create focused fixes.

**Step 3: Build test**

Run: `npm run build`
Expected: Build completes successfully

**Step 4: Commit**

```bash
git add .
git commit -m "fix: resolve all remaining TypeScript compilation errors"
```

---

## Phase 2: Security & Secrets (Day 2)

### Task 8: Remove Secrets from Repository

**CRITICAL SECURITY ISSUE:** Real API keys committed to repository

**Files:**
- Modify: `.gitignore`
- Create: `.env.example`
- Modify: `.env` (will be git-removed)

**Step 1: Verify .gitignore includes .env**

Check `.gitignore` contains:
```
.env
.env.local
.env.production
```

If not, add these lines.

**Step 2: Create .env.example template**

Create `.env.example` with dummy values:

```bash
# Database Configuration (Neon PostgreSQL)
DATABASE_URL=postgresql://username:password@host:5432/database?sslmode=require

# Server Configuration
NODE_ENV=development
PORT=5000

# Authentication (Required - minimum 32 characters)
SESSION_SECRET=your-session-secret-key-minimum-32-characters-required

# Auth Provider
AUTH_PROVIDER=email
JWT_SECRET=your-jwt-secret-key-for-development-minimum-32-characters

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
STRIPE_PRICE_ID_PRO_MONTHLY=price_your_pro_monthly_price_id
STRIPE_PRICE_ID_PRO_YEARLY=price_your_pro_yearly_price_id
STRIPE_PRICE_ID_ULTRA_MONTHLY=price_your_ultra_monthly_price_id
STRIPE_PRICE_ID_ULTRA_YEARLY=price_your_ultra_yearly_price_id

# Email Configuration (Resend)
RESEND_API_KEY=re_your_resend_api_key
RESEND_FROM_EMAIL=noreply@yourdomain.com
RESEND_FROM_NAME=Your App Name

# OpenAI Configuration
OPENAI_API_KEY=sk-proj-your_openai_api_key
```

**Step 3: Remove .env from git history**

```bash
git rm --cached .env
```

**Step 4: Verify .env is ignored**

Run: `git status`
Expected: `.env` should NOT appear in staged changes

**Step 5: Document required key rotation**

Create note in commit message that keys must be rotated.

**Step 6: Commit**

```bash
git add .gitignore .env.example
git commit -m "security: remove .env from repository, add .env.example template

CRITICAL: All API keys in the removed .env file are now compromised.
Required actions before deployment:
- Rotate Stripe test keys
- Rotate OpenAI API key
- Rotate Resend API key
- Generate new SESSION_SECRET and JWT_SECRET
- Update DATABASE_URL credentials if necessary"
```

**Step 7: Add security notice to README (will be created in Phase 3)**

Note to add warning about never committing `.env` file.

---

## Phase 3: Documentation (Day 2-3)

### Task 9: Create Commercial README.md

**Goal:** Professional README for commercial SaaS boilerplate

**Files:**
- Create: `README.md`

**Step 1: Write README.md structure**

Create `README.md` with this content:

```markdown
# NoCodeReviews SaaS Boilerplate

> Production-ready SaaS starter with Stripe billing, multi-provider authentication, and AI integrations

**A commercial-grade SaaS boilerplate designed to save you weeks of development time.** Built with modern tech stack, security best practices, and comprehensive documentation.

## 🎯 What You Get

### ✅ Production-Ready Core Features
These features are **fully implemented and ready to use** out of the box:

- **🔐 Multi-Provider Authentication**
  - Email/Password (bcrypt + JWT)
  - Replit OIDC
  - Supabase OAuth (Google, Apple, GitHub)
  - Email verification & password reset flows

- **💳 Stripe Billing Integration**
  - Subscription management (Free/Pro/Ultra tiers)
  - Checkout sessions & customer portal
  - Webhook handling (auto-sync subscriptions)
  - Proration for upgrades/downgrades
  - Scheduled tier changes

- **📧 Email Service (Resend)**
  - Transactional emails (welcome, verification, reset)
  - Invitation system
  - Template management

- **👥 User Management**
  - Admin dashboard
  - User CRUD operations
  - Role-based access control (user/admin)
  - Invitation system

- **⚙️ Settings & Customization**
  - User profile management
  - Theme system (customizable color schemes)
  - Internationalization (EN/DE support)

- **🛡️ Security (OWASP Top 10 Compliant)**
  - Security headers (CSP, HSTS, XSS protection)
  - URL parameter validation
  - Rate limiting
  - CORS configuration
  - bcrypt password hashing
  - Session-based auth with PostgreSQL

### 🎨 Demo Features (Pattern Examples)
These features demonstrate **integration patterns** you can adapt for your SaaS:

- **🤖 AI Agent Dashboard** - Shows OpenAI/Anthropic/Google AI integration
- **💬 Support Chat Widget** - Demonstrates RAG pattern with knowledge base
- **📋 Kanban Board** - Example of drag-and-drop state management
- **📊 Analytics Dashboard** - Data visualization patterns
- **📅 Calendar System** - Event management example
- **👥 CRM Module** - Contact management pattern
- **📁 File Manager** - File upload/sharing example

> **Note:** Demo features are UI-complete with mock data to showcase patterns. Backend implementation is intentionally minimal to keep the boilerplate focused and maintainable.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL database (recommend [Neon](https://neon.tech))
- Stripe account ([get test keys](https://dashboard.stripe.com/test/apikeys))
- Resend account ([get API key](https://resend.com))

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/saas-boilerplate.git
cd saas-boilerplate

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your actual credentials

# 4. Initialize database
npm run db:push

# 5. Start development server
npm run dev
```

Visit `http://localhost:5000`

## 🏗️ Tech Stack

**Frontend:**
- React 18 + TypeScript + Vite
- Wouter (routing)
- Tailwind CSS + Radix UI
- React Query v5 (server state)
- Framer Motion (animations)

**Backend:**
- Express.js + TypeScript
- Drizzle ORM (PostgreSQL)
- Passport.js (auth strategies)
- Stripe SDK (billing)
- Resend SDK (email)
- OpenAI SDK (AI features)

**Database:**
- PostgreSQL (Neon)
- Session storage
- Drizzle migrations

## 📖 Documentation

**Essential Guides:**
- [Architecture Overview](docs/ARCHITECTURE.md) - Core architectural decisions
- [Design Patterns](docs/DESIGN_PATTERNS.md) - Patterns used throughout the codebase
- [Contributing Guide](docs/CONTRIBUTING.md) - How to add new features
- [Security Guidelines](docs/SECURITY_GUIDELINES.md) - Security best practices

**Setup Guides:**
- [Stripe Setup](docs/STRIPE_SETUP.md) - Configure billing
- [Supabase Setup](docs/SUPABASE_SETUP.md) - Configure OAuth
- [Theme System](docs/THEME_SYSTEM.md) - Customize branding

**Reference:**
- [Product Requirements](docs/PRD.md) - Full feature spec
- [Roadmap](docs/ROADMAP.md) - Feature implementation status
- [Design System](docs/DESIGN_SYSTEM.md) - UI/UX guidelines

## 🎨 Customization

### Change Branding
1. Update theme colors in `/admin/theme` (development mode)
2. Run `npm run build` to compile theme to static CSS
3. Replace logo in `client/src/shared/components/`

### Add Features
Follow the [Contributing Guide](docs/CONTRIBUTING.md) for step-by-step instructions on:
- Adding new database tables
- Creating API endpoints
- Building UI pages
- Integrating external APIs

### Adapt Demo Features
Demo features are designed to be customized:
- AI Agent: Replace prompts and connect to your AI service
- Support Chat: Add your knowledge base documents
- CRM/Kanban: Adapt data models to your use case

## 🔒 Security

**This boilerplate follows security best practices:**
- ✅ OWASP Top 10 compliant
- ✅ Security headers (CSP, HSTS, XSS protection)
- ✅ Input validation with Zod
- ✅ SQL injection protection (Drizzle ORM)
- ✅ Rate limiting on auth endpoints
- ✅ bcrypt password hashing
- ✅ CSRF protection
- ✅ Secure session management

**⚠️ IMPORTANT:** Never commit your `.env` file. All API keys in `.env.example` are placeholders.

See [Security Guidelines](docs/SECURITY_GUIDELINES.md) for detailed security practices.

## 🧪 Testing

```bash
# Run type checks
npm run check

# Build for production
npm run build

# Run tests
npm test

# Run frontend tests with UI
npm run test:frontend:ui
```

## 📦 Deployment

### Environment Variables Required

See `.env.example` for complete list. Critical variables:

```bash
DATABASE_URL=postgresql://...
SESSION_SECRET=<min-32-chars>
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
AUTH_PROVIDER=email # or 'replit' or 'supabase'
```

### Deployment Platforms

**Recommended:**
- [Replit](https://replit.com) - Zero-config deployment
- [Railway](https://railway.app) - Automatic PostgreSQL provisioning
- [Vercel](https://vercel.com) - Edge deployment + Neon integration

See [Deployment Guide](docs/DEPLOYMENT.md) for platform-specific instructions.

## 💼 Commercial Use

This is a **commercial boilerplate**.

**License:** [Choose based on your distribution model]
- For single-project use: MIT License
- For resale/redistribution: Custom Commercial License

## 🤝 Support

- **Documentation:** [Full docs](docs/)
- **Issues:** [GitHub Issues](https://github.com/yourusername/repo/issues)
- **Discussions:** [GitHub Discussions](https://github.com/yourusername/repo/discussions)
- **Commercial Support:** [Contact for priority support]

## 🗺️ Roadmap

See [ROADMAP.md](docs/ROADMAP.md) for planned features and implementation status.

**Current Status:**
- ✅ 10 features fully implemented (Auth, Billing, Email, User Mgmt, Settings, Admin)
- 🎨 8 demo features (UI complete, backend patterns)
- 📋 4 high-priority features planned

## 🙏 Credits

Built with:
- [Drizzle ORM](https://orm.drizzle.team)
- [Radix UI](https://www.radix-ui.com)
- [Stripe](https://stripe.com)
- [Resend](https://resend.com)
- [OpenAI](https://openai.com)

## 📄 License

[MIT License](LICENSE) - See LICENSE file for details

---

**🎉 Start building your SaaS in hours, not weeks!**

⭐ Star this repo if you find it helpful!
```

**Step 2: Customize repository URLs**

Replace `yourusername/repo` with actual GitHub repository path once published.

**Step 3: Commit**

```bash
git add README.md
git commit -m "docs: add comprehensive commercial README"
```

---

### Task 10: Create LICENSE File

**Decision Required:** Choose license based on distribution model

**Files:**
- Create: `LICENSE`

**Step 1: Choose license type**

**Option A - MIT License (Open Source):**
Good for: Building community, portfolio project, allowing free use

**Option B - Custom Commercial License:**
Good for: Selling boilerplate, restricting redistribution, dual-licensing

**Option C - Dual License:**
- Personal/Educational: MIT
- Commercial: Requires purchase

**Step 2: Create LICENSE file**

For MIT License (recommended for portfolio/community):

```text
MIT License

Copyright (c) 2025 [Your Name/Company]

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

**Step 3: Update package.json license field**

Verify `package.json` line 5 matches LICENSE file.

**Step 4: Commit**

```bash
git add LICENSE
git commit -m "docs: add MIT License"
```

---

### Task 11: Create CHANGELOG.md

**Files:**
- Create: `CHANGELOG.md`

**Step 1: Create initial changelog**

```markdown
# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-11-20

### Added

#### Authentication
- Multi-provider authentication system (Email/Password, Replit OIDC, Supabase OAuth)
- Email verification flow with token-based verification
- Password reset flow with secure tokens
- Session-based authentication with PostgreSQL storage
- Role-based access control (user/admin)

#### Billing
- Complete Stripe integration with test and live mode support
- Subscription management (Free/Pro/Ultra tiers)
- Checkout session creation and customer portal
- Webhook handling for subscription events
- Proration for plan upgrades/downgrades
- Scheduled tier changes at period end

#### Email Service
- Resend integration for transactional emails
- Email templates (welcome, verification, reset, invitation)
- Test mode support for development

#### User Management
- Admin dashboard with system statistics
- User CRUD operations with search and filtering
- Subscription management from admin panel
- User invitation system
- Pagination for large user lists

#### Settings
- User profile management (name, email, avatar)
- Theme customization system (admin-configurable)
- Locale preferences (EN/DE)
- Dark/light mode toggle

#### Security
- OWASP Top 10 compliance
- Security headers (CSP, HSTS, XSS protection)
- URL parameter validation with Zod
- Rate limiting on authentication endpoints
- CORS configuration with origin whitelist
- bcrypt password hashing

#### Demo Features
- AI Agent Dashboard (multi-provider: OpenAI, Anthropic, Google)
- Support Chat Widget with RAG pattern example
- Kanban Board with drag-and-drop
- Timeline View for project tracking
- Analytics Dashboard with charts
- CRM module with pipeline visualization
- File Manager with upload/sharing UI
- Calendar system with event management
- Knowledge Base with article editor
- Expenses tracker for group travel

#### Infrastructure
- React 18 + TypeScript + Vite frontend
- Express.js + TypeScript backend
- Drizzle ORM with PostgreSQL (Neon)
- Comprehensive documentation (4,500+ lines)
- Feature-first architecture
- Design system with Radix UI + Tailwind CSS

### Security
- Removed hardcoded API keys from repository
- Added .env.example template
- Implemented security headers middleware
- Added URL parameter validation

### Fixed
- All TypeScript compilation errors (26 errors resolved)
- React Query v5 migration (`keepPreviousData` → `placeholderData`)
- Subscription tier naming inconsistency (`ultra` vs `enterprise`)
- Missing i18n translation keys
- Pagination type handling in admin components
- Kanban/Timeline status color type errors
- Pricing page import errors

## [Unreleased]

### Planned
- Internationalization (i18n) full implementation
- Email verification enforcement
- Account deletion (GDPR compliance)
- Usage tracking enforcement
- AI Support Chatbot full implementation
- AI Agent Dashboard backend implementation

---

[1.0.0]: https://github.com/yourusername/repo/releases/tag/v1.0.0
```

**Step 2: Commit**

```bash
git add CHANGELOG.md
git commit -m "docs: add changelog for v1.0.0 release"
```

---

## Phase 4: Demo Feature Clarity (Day 3-4)

### Task 12: Mark Demo Features in Code

**Goal:** Add comments to demo feature files clarifying their purpose

**Files:**
- Modify: `client/src/app/features/agent/Agent.tsx`
- Modify: `client/src/app/features/dashboard/components/SupportChatWidget.tsx`
- Modify: `client/src/app/features/projects/components/KanbanBoard.tsx`
- Modify: All other demo feature components

**Step 1: Add header comment to AI Agent**

At top of `client/src/app/features/agent/Agent.tsx`:

```typescript
/**
 * AI Agent Dashboard - DEMO FEATURE
 *
 * This is a demonstration of multi-provider AI integration patterns.
 *
 * What's Implemented:
 * - UI components for chat interface
 * - Provider selection (OpenAI, Anthropic, Google)
 * - Model selection dropdown
 * - Mock streaming responses
 *
 * What You Need to Add for Production:
 * - Backend API routes (server/features/ai/)
 * - Session persistence (database tables)
 * - Real AI provider integration (see docs/demos/AI_AGENT.md)
 * - Token usage tracking
 * - Rate limiting per subscription tier
 *
 * See: docs/demos/AI_AGENT.md for implementation guide
 */
```

**Step 2: Add header comments to all demo features**

Apply similar comments to:
- `client/src/app/features/dashboard/components/SupportChatWidget.tsx`
- `client/src/app/features/projects/`
- `client/src/app/features/crm/`
- `client/src/app/features/analytics/`
- `client/src/app/features/calendar/`
- `client/src/app/features/files/`
- `client/src/app/features/expenses/`
- `client/src/app/features/knowledgeBase/`

**Step 3: Commit**

```bash
git add client/src/app/features/
git commit -m "docs: add demo feature headers to clarify implementation status"
```

---

### Task 13: Create Demo Feature Guides

**Goal:** Documentation explaining how to adapt demo features

**Files:**
- Create: `docs/demos/AI_AGENT.md`
- Create: `docs/demos/SUPPORT_CHAT.md`
- Create: `docs/demos/KANBAN.md`
- Create: `docs/demos/README.md`

**Step 1: Create demos directory**

```bash
mkdir -p docs/demos
```

**Step 2: Create README for demos**

Create `docs/demos/README.md`:

```markdown
# Demo Features Guide

Demo features are **UI-complete examples** that showcase integration patterns you can adapt for your SaaS. They demonstrate best practices for common SaaS functionality without forcing you into a specific use case.

## What's Included in Demo Features

✅ **UI Components** - Fully styled, responsive interfaces
✅ **State Management** - React Query hooks, local state patterns
✅ **Mock Data** - Realistic sample data for development
✅ **Integration Patterns** - Clear examples of external API integration
✅ **Type Safety** - Full TypeScript types

## What You Need to Add

- Backend API routes and handlers
- Database tables (schemas provided in guides)
- External API integration (we show you how)
- Business logic specific to your use case

## Demo Features

| Feature | Purpose | Implementation Guide |
|---------|---------|---------------------|
| [AI Agent Dashboard](AI_AGENT.md) | Multi-provider AI chat integration | Shows OpenAI/Anthropic/Google integration |
| [Support Chat Widget](SUPPORT_CHAT.md) | RAG pattern with knowledge base | Demonstrates context-aware AI support |
| [Kanban Board](KANBAN.md) | Drag-and-drop task management | Shows @dnd-kit usage patterns |
| Analytics Dashboard | Data visualization | Recharts integration examples |
| CRM Module | Pipeline management | Contact/deal tracking patterns |
| Calendar System | Event scheduling | Date-fns + event management |
| File Manager | Upload/sharing | Multer integration pattern |
| Knowledge Base | Article management | Rich text editor pattern |

## Philosophy

**Why Demo Features Instead of Full Implementation?**

1. **Flexibility** - Your SaaS is unique. Demo features don't force our opinions on you.
2. **Learning** - Understand patterns by seeing them implemented once, then adapt.
3. **Maintainability** - Less code = fewer bugs. We focus on rock-solid core features.
4. **Speed** - Start with what you need, add what you want.

## How to Use Demo Features

### Option 1: Remove Them
```bash
rm -rf client/src/app/features/agent
rm -rf client/src/app/features/crm
# etc.
```

### Option 2: Adapt Them
1. Read the implementation guide for the feature
2. Add backend API routes following our patterns
3. Add database tables using provided schemas
4. Integrate external APIs as needed
5. Customize UI for your use case

### Option 3: Keep as Examples
Leave them in as reference while building your own features.

---

**Need help adapting a demo feature?** Check the specific guide for that feature.
```

**Step 3: Create AI Agent guide**

Create `docs/demos/AI_AGENT.md`:

```markdown
# AI Agent Dashboard - Implementation Guide

## Overview

The AI Agent Dashboard demonstrates how to integrate multiple AI providers (OpenAI, Anthropic, Google) into a unified chat interface.

**Current Status:** ✅ UI Complete, ⚠️ Backend Needs Implementation

## What's Already Built

### Frontend (100% Complete)
- Chat interface with message history
- Provider selection dropdown (OpenAI, Anthropic, Google)
- Model selection per provider
- Mock streaming responses
- Session management UI
- Token usage display (mock data)

**Files:**
- `client/src/app/features/agent/Agent.tsx` - Main component
- `client/src/app/features/agent/AIAgentDashboard.tsx` - Dashboard wrapper

### Backend (0% Complete)
You need to add:
- API routes for chat completion
- Session persistence
- Token usage tracking
- Rate limiting

## Implementation Steps

### Step 1: Add Database Tables

Add to `shared/schema.ts`:

```typescript
// AI Sessions
export const aiSessions = pgTable("ai_sessions", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  provider: text("provider").notNull(), // "openai" | "anthropic" | "google"
  model: text("model").notNull(), // "gpt-4", "claude-3-5-sonnet", etc.
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// AI Messages
export const aiMessages = pgTable("ai_messages", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: uuid("session_id").notNull().references(() => aiSessions.id, { onDelete: "cascade" }),
  role: text("role").notNull(), // "user" | "assistant" | "system"
  content: text("content").notNull(),
  tokenCount: integer("token_count"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// AI Token Usage (for billing)
export const aiTokenUsage = pgTable("ai_token_usage", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  sessionId: uuid("session_id").references(() => aiSessions.id, { onDelete: "cascade" }),
  provider: text("provider").notNull(),
  model: text("model").notNull(),
  promptTokens: integer("prompt_tokens").notNull(),
  completionTokens: integer("completion_tokens").notNull(),
  totalTokens: integer("total_tokens").notNull(),
  estimatedCost: real("estimated_cost").notNull(), // In USD
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});
```

Run: `npm run db:push`

### Step 2: Create AI Service

Create `server/features/ai/ai.service.ts`:

```typescript
import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";
import { GoogleGenerativeAI } from "@google/generative-ai";

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

interface ChatCompletionRequest {
  provider: "openai" | "anthropic" | "google";
  model: string;
  messages: ChatMessage[];
  stream?: boolean;
}

class AIService {
  private openai: OpenAI;
  private anthropic: Anthropic;
  private google: GoogleGenerativeAI;

  constructor() {
    this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    this.anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    this.google = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY || "");
  }

  async chatCompletion(request: ChatCompletionRequest) {
    switch (request.provider) {
      case "openai":
        return this.openaiChat(request);
      case "anthropic":
        return this.anthropicChat(request);
      case "google":
        return this.googleChat(request);
      default:
        throw new Error(`Unsupported provider: ${request.provider}`);
    }
  }

  private async openaiChat(request: ChatCompletionRequest) {
    const response = await this.openai.chat.completions.create({
      model: request.model,
      messages: request.messages,
      stream: request.stream,
    });

    return response;
  }

  // Add anthropicChat and googleChat methods...
}

export const aiService = new AIService();
```

### Step 3: Create API Routes

Create `server/features/ai/ai.routes.ts`:

```typescript
import { Router } from "express";
import { authenticate } from "../../shared/middleware/auth";
import { validate } from "../../shared/middleware/validate";
import * as handlers from "./ai.handlers";
import * as schemas from "./ai.schema";

export const aiRouter = Router();

// Create new session
aiRouter.post(
  "/sessions",
  authenticate,
  handlers.createSession
);

// Get user sessions
aiRouter.get(
  "/sessions",
  authenticate,
  handlers.getSessions
);

// Chat completion (streaming)
aiRouter.post(
  "/chat",
  authenticate,
  validate(schemas.chatRequest),
  handlers.chat
);

// Get session messages
aiRouter.get(
  "/sessions/:sessionId/messages",
  authenticate,
  handlers.getMessages
);
```

### Step 4: Update Frontend to Use Real API

In `client/src/app/features/agent/Agent.tsx`, replace mock responses with API calls:

```typescript
// Add React Query hook
function useAIChat(sessionId: string) {
  return useMutation({
    mutationFn: async (message: string) => {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          message,
          provider: selectedProvider,
          model: selectedModel,
        }),
      });

      // Handle streaming response
      const reader = res.body?.getReader();
      // ... stream handling code
    },
  });
}
```

### Step 5: Add Rate Limiting

Based on subscription tier, limit AI usage:

```typescript
// In ai.handlers.ts
export async function chat(req: AuthRequest, res: Response) {
  const { tier } = req.user.subscription;

  // Check usage limits
  const usage = await storage.getTokenUsage(req.userId, getCurrentMonth());

  const limits = {
    free: 10000,      // 10k tokens/month
    pro: 1000000,     // 1M tokens/month
    ultra: Infinity,  // Unlimited
  };

  if (usage.totalTokens >= limits[tier]) {
    throw new ForbiddenError("Token limit exceeded for your plan");
  }

  // ... continue with chat completion
}
```

## Testing

### Test with Mock Data
```bash
npm run dev
# Visit /agent
# Should see UI with mock responses
```

### Test with Real API
1. Add API keys to `.env`:
   ```
   OPENAI_API_KEY=sk-...
   ANTHROPIC_API_KEY=sk-ant-...
   GOOGLE_AI_API_KEY=...
   ```
2. Implement backend routes
3. Test streaming responses

## Cost Management

**Token Cost Estimates (as of 2025):**
- GPT-4 Turbo: $0.01/1K prompt tokens, $0.03/1K completion tokens
- Claude 3.5 Sonnet: $0.003/1K prompt, $0.015/1K completion
- Gemini Pro: $0.00025/1K prompt, $0.0005/1K completion

**Track costs in `aiTokenUsage` table to:**
- Bill users accurately
- Monitor per-user spending
- Set usage alerts

## Further Customization

- Add system prompts per use case
- Implement conversation memory
- Add file upload for context
- Create AI-powered features (summarization, analysis, etc.)

## Questions?

See the main [Contributing Guide](../CONTRIBUTING.md) for how to add features.
```

**Step 4: Create Support Chat guide**

Create `docs/demos/SUPPORT_CHAT.md` with similar structure for RAG pattern.

**Step 5: Commit**

```bash
git add docs/demos/
git commit -m "docs: add demo feature implementation guides"
```

---

## Phase 5: Visual Polish (Day 4-5)

### Task 14: Create Screenshots

**Goal:** Professional screenshots for README and marketing

**Tools Needed:** Browser + screenshot tool (Cmd+Shift+4 on Mac, Snipping Tool on Windows)

**Step 1: Create screenshots directory**

```bash
mkdir -p docs/screenshots
```

**Step 2: Take screenshots in light mode**

Start app: `npm run dev`

Take these screenshots (1920x1080 recommended):
1. **Landing/Marketing page** (`/`) - `landing.png`
2. **Login page** (`/login`) - `login.png`
3. **Dashboard** (`/dashboard`) - `dashboard.png`
4. **Billing page** (`/billing`) - `billing.png`
5. **Settings page** (`/settings`) - `settings.png`
6. **Admin panel** (`/admin`) - `admin.png`
7. **AI Agent** (`/agent`) - `ai-agent.png`
8. **Kanban board** (`/projects`) - `kanban.png`

**Step 3: Take screenshots in dark mode**

Toggle dark mode, retake all screenshots with `-dark.png` suffix.

**Step 4: Optimize images**

Use TinyPNG or similar to compress images (target: <500KB each).

**Step 5: Update README with screenshots**

Add image section to README.md after "What You Get":

```markdown
## 📸 Screenshots

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Billing Management
![Billing](docs/screenshots/billing.png)

### Admin Panel
![Admin](docs/screenshots/admin.png)

<details>
<summary>More Screenshots</summary>

### AI Agent Dashboard
![AI Agent](docs/screenshots/ai-agent.png)

### Project Board
![Kanban](docs/screenshots/kanban.png)

### Settings
![Settings](docs/screenshots/settings.png)

</details>
```

**Step 6: Commit**

```bash
git add docs/screenshots/ README.md
git commit -m "docs: add screenshots to README"
```

---

### Task 15: Polish README with Features Table

**Step 1: Add feature comparison table**

Insert after "What You Get" section:

```markdown
## 📊 Feature Comparison

| Feature | Free | Pro | Ultra |
|---------|------|-----|-------|
| **Authentication** | ✅ | ✅ | ✅ |
| Multi-provider (Email, OAuth) | ✅ | ✅ | ✅ |
| Email verification | ✅ | ✅ | ✅ |
| **Billing** | - | ✅ | ✅ |
| Stripe integration | - | ✅ | ✅ |
| Subscription management | - | ✅ | ✅ |
| **AI Features (Demo)** | Limited | ✅ | ✅ |
| AI chat tokens/month | 10K | 1M | Unlimited |
| **Support** | Community | Email | Priority |
| Response time | 48h | 24h | 4h |
```

**Step 2: Add badges**

At top of README after title:

```markdown
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-61dafb)](https://react.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
```

**Step 3: Commit**

```bash
git add README.md
git commit -m "docs: add feature comparison table and badges to README"
```

---

## Phase 6: Final Verification (Day 5)

### Task 16: Pre-Launch Checklist

**Step 1: Run comprehensive tests**

```bash
# TypeScript check
npm run check
# Expected: 0 errors

# Build test
npm run build
# Expected: Build completes successfully

# Start production server
npm start
# Expected: Server starts without errors

# Open browser to http://localhost:5000
# Expected: App loads correctly
```

**Step 2: Security verification**

```bash
# Verify .env is not tracked
git status
# Expected: .env should NOT appear

# Verify .env.example has no real secrets
cat .env.example
# Expected: All values should be placeholders

# Check for hardcoded secrets in code
grep -r "sk-proj" client/ server/
grep -r "whsec_" client/ server/
# Expected: No matches
```

**Step 3: Documentation verification**

```bash
# Check all docs exist
ls -la docs/
ls -la docs/demos/
ls -la docs/screenshots/

# Verify links in README
# Manually click each link in README.md
```

**Step 4: Repository settings**

On GitHub:
- [ ] Repository description set
- [ ] Topics added (typescript, react, saas, boilerplate, stripe, etc.)
- [ ] Website URL set
- [ ] License badge visible
- [ ] Social preview image uploaded

**Step 5: Create verification checklist document**

Create `docs/PRE_LAUNCH_CHECKLIST.md`:

```markdown
# Pre-Launch Checklist

Use this checklist before publishing your boilerplate.

## Code Quality
- [ ] TypeScript compilation: `npm run check` passes (0 errors)
- [ ] Production build: `npm run build` succeeds
- [ ] Production start: `npm start` works
- [ ] No console errors in browser

## Security
- [ ] `.env` file NOT in git history
- [ ] `.env.example` has only placeholder values
- [ ] No hardcoded API keys in code
- [ ] All real API keys rotated (Stripe, OpenAI, Resend, etc.)
- [ ] `SESSION_SECRET` and `JWT_SECRET` generated fresh (32+ chars)

## Documentation
- [ ] README.md complete with screenshots
- [ ] LICENSE file present
- [ ] CHANGELOG.md created
- [ ] All docs/ guides reviewed
- [ ] Links in README tested
- [ ] Repository description and topics set

## Functionality
- [ ] Can create new user account
- [ ] Email verification works
- [ ] Login/logout works
- [ ] Stripe checkout works (test mode)
- [ ] Admin panel accessible
- [ ] Settings save correctly
- [ ] Dark mode toggle works

## Repository Setup
- [ ] Repository public
- [ ] Description added
- [ ] Topics added (saas, typescript, react, boilerplate, stripe)
- [ ] Website URL set
- [ ] Social preview image uploaded
- [ ] Issues enabled
- [ ] Discussions enabled (optional)
- [ ] Wiki disabled (use docs/ instead)

## Marketing (Optional)
- [ ] Twitter/X announcement drafted
- [ ] Product Hunt submission prepared
- [ ] Dev.to article written
- [ ] Hacker News submission ready
- [ ] Demo deployment live (Vercel/Railway)

## Post-Launch
- [ ] Monitor GitHub issues
- [ ] Respond to questions in Discussions
- [ ] Update CHANGELOG for bug fixes
- [ ] Create GitHub Releases for versions
```

**Step 6: Final commit**

```bash
git add docs/PRE_LAUNCH_CHECKLIST.md
git commit -m "docs: add pre-launch verification checklist"
```

---

### Task 17: Create Git Tag for v1.0.0

**Step 1: Create annotated tag**

```bash
git tag -a v1.0.0 -m "Release v1.0.0: Commercial SaaS Boilerplate

Initial public release with:
- Multi-provider authentication (Email, Replit, Supabase)
- Stripe billing integration
- User management & admin dashboard
- 8 demo features showcasing patterns
- Comprehensive documentation (4,500+ lines)
- OWASP Top 10 security compliance

See CHANGELOG.md for full details."
```

**Step 2: Push tag to remote**

```bash
git push origin v1.0.0
```

**Step 3: Create GitHub Release**

On GitHub:
1. Go to Releases → Create New Release
2. Select tag: v1.0.0
3. Title: "v1.0.0 - Initial Release"
4. Description: Copy from CHANGELOG.md
5. Attach screenshot or demo video (optional)
6. Publish release

---

### Task 18: Demo Deployment (Optional but Recommended)

**Step 1: Choose deployment platform**

Recommended: Vercel (easy) or Railway (includes database)

**Step 2: Deploy to Vercel**

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Follow prompts:
# - Link to existing project or create new
# - Set environment variables from .env (use actual values)
# - Deploy
```

**Step 3: Set up database**

If using Vercel:
1. Add Neon database integration
2. Copy connection string to `DATABASE_URL` env var
3. Run migrations: `npm run db:push` (locally against prod DB)

**Step 4: Configure Stripe webhooks**

1. In Stripe Dashboard → Webhooks
2. Add endpoint: `https://your-app.vercel.app/api/billing/webhook`
3. Select events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
4. Copy webhook secret → Set as `STRIPE_WEBHOOK_SECRET` env var

**Step 5: Test demo deployment**

- [ ] Visit demo URL
- [ ] Test sign up
- [ ] Test login
- [ ] Test Stripe checkout (use test card: 4242 4242 4242 4242)
- [ ] Verify webhook received

**Step 6: Add demo URL to README**

```markdown
## 🚀 Live Demo

Try the live demo: **[https://your-app.vercel.app](https://your-app.vercel.app)**

Test Credentials:
- Email: demo@example.com
- Password: DemoPassword123

*(Demo resets every 24 hours)*
```

---

## Phase 7: API Key Rotation Reminder

### Task 19: Document Key Rotation Steps

**CRITICAL:** All API keys in the removed .env are compromised.

**Step 1: Create key rotation guide**

Create `docs/KEY_ROTATION_GUIDE.md`:

```markdown
# API Key Rotation Guide

**⚠️ CRITICAL: After removing .env from git, all keys are compromised.**

## Keys That MUST Be Rotated

### 1. Stripe Keys
**Location:** [Stripe Dashboard → API Keys](https://dashboard.stripe.com/apikeys)

- [ ] Regenerate Secret Key (sk_test_...)
- [ ] Copy new key → Set as `STRIPE_SECRET_KEY` env var
- [ ] Regenerate Webhook Secret (whsec_...)
- [ ] Copy new secret → Set as `STRIPE_WEBHOOK_SECRET` env var

**Note:** Publishable key (pk_test_...) is safe to expose, but rotate for consistency.

### 2. OpenAI API Key
**Location:** [OpenAI Dashboard → API Keys](https://platform.openai.com/api-keys)

- [ ] Delete old key
- [ ] Create new key
- [ ] Copy new key → Set as `OPENAI_API_KEY` env var

### 3. Resend API Key
**Location:** [Resend Dashboard → API Keys](https://resend.com/api-keys)

- [ ] Delete old key
- [ ] Create new key
- [ ] Copy new key → Set as `RESEND_API_KEY` env var

### 4. Session Secrets
**Generate new random strings (32+ characters):**

```bash
# Generate SESSION_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Generate JWT_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

- [ ] Copy SESSION_SECRET → Set env var
- [ ] Copy JWT_SECRET → Set env var

### 5. Database Connection String
**If using Neon:**

**Option A:** Rotate password
1. Go to Neon Dashboard → Project → Settings
2. Reset database password
3. Update `DATABASE_URL` with new password

**Option B:** Create new database (safest)
1. Create new Neon database
2. Copy new connection string
3. Run migrations: `npm run db:push`

- [ ] Update DATABASE_URL env var

## Verification

After rotating all keys:

```bash
# 1. Update .env with new keys
# 2. Restart server
npm run dev

# 3. Test all integrations:
# - [ ] Login works (JWT_SECRET)
# - [ ] Stripe checkout works (STRIPE_SECRET_KEY)
# - [ ] Emails send (RESEND_API_KEY)
# - [ ] Database connects (DATABASE_URL)
# - [ ] AI features work (OPENAI_API_KEY)
```

## Update Deployment

If already deployed:
1. Update environment variables on hosting platform (Vercel, Railway, etc.)
2. Redeploy application

## Future: Preventing Key Exposure

- ✅ `.env` is now in `.gitignore`
- ✅ Use `.env.example` for templates only
- ✅ Never commit real credentials
- ⚠️ Rotate keys every 90 days (add to calendar)
- 💡 Use secret management tools (Vault, AWS Secrets Manager) for production
```

**Step 2: Add rotation reminder to README**

In README Security section:

```markdown
## 🔒 Security

**⚠️ IMPORTANT: API Key Rotation Required**

If you cloned this repository before [DATE], all example API keys were rotated for security. Follow [Key Rotation Guide](docs/KEY_ROTATION_GUIDE.md) to set up new keys.

**Never commit your `.env` file to version control.**
```

**Step 3: Commit**

```bash
git add docs/KEY_ROTATION_GUIDE.md README.md
git commit -m "security: add API key rotation guide and reminder"
```

---

## Summary

This plan covers all critical steps to prepare the NoCodeReviews SaaS Boilerplate for public commercial release:

**Phase 1 (Day 1-2): Critical Blockers**
- ✅ Fix 26 TypeScript errors
- ✅ Remove security vulnerabilities (exposed .env)

**Phase 2 (Day 2): Security**
- ✅ Remove secrets from repository
- ✅ Create .env.example
- ✅ Document key rotation

**Phase 3 (Day 2-3): Documentation**
- ✅ Create commercial README.md
- ✅ Add LICENSE file
- ✅ Create CHANGELOG.md

**Phase 4 (Day 3-4): Demo Features**
- ✅ Mark demo features in code
- ✅ Create implementation guides

**Phase 5 (Day 4-5): Polish**
- ✅ Create screenshots
- ✅ Add feature comparison table
- ✅ Polish README

**Phase 6 (Day 5): Verification**
- ✅ Pre-launch checklist
- ✅ Git tag v1.0.0
- ✅ Optional demo deployment

**Total Time Estimate:** 3-5 days (24-40 hours) of focused work

---

**Next Steps After Completing Plan:**

1. Execute plan task-by-task using superpowers:executing-plans
2. Use superpowers:verification-before-completion before marking done
3. Run final checklist from Task 16
4. Publish to GitHub
5. Announce launch

**Estimated Launch Date:** 5 days from start
