# SaaS Boilerplate Roadmap

**Last Updated:** 2025-11-17 (Session 2)
**Status:** Active Development
**PRD Version:** 1.0 Final

---

## Overview

This roadmap tracks the implementation progress of features defined in the [PRD](./PRD.md). Features are organized by completion status and priority.

**Legend:**
- Effort: **S** = Small (1-2 days), **M** = Medium (3-5 days), **L** = Large (1-2 weeks)
- Priority: Critical for MVP > High Priority > Medium Priority > Low Priority

---

## Implementation Plans Ready

The following features have detailed implementation plans ready for execution:

| Feature | Plan Location | Tasks | Est. Time |
|---------|--------------|-------|-----------|
| **AI Support Chatbot** | `docs/plans/2025-11-17-ai-support-chatbot.md` | 13 tasks | 45-60 min |
| **AI Agent Dashboard Backend** | `docs/plans/2025-11-17-ai-agent-dashboard-backend.md` | 10 tasks | 60-90 min |
| **Settings Frontend** | `docs/plans/2025-11-17-settings-frontend-completion.md` | ✅ Completed | - |
| **Supabase SSO** | `docs/plans/2025-11-17-supabase-sso-integration.md` | ✅ Completed | - |

---

## DONE (Fully Implemented)

### 1. Core Infrastructure
**Status:** Complete
**Effort:** L

- Database schema with Drizzle ORM (PostgreSQL/Neon)
- Express.js backend with TypeScript
- React 18 + Vite frontend
- Session storage with PostgreSQL
- Type-safe configuration with Zod validation
- Global error handling with typed error classes
- API logging middleware

### 2. Authentication - Replit OIDC
**Status:** Complete
**Effort:** M

- OAuth flow with Replit Identity
- Session-based authentication (7-day expiration)
- User creation/update on login
- Protected route middleware (`authenticate`)
- Client-side auth context (`useAuth` hook)

### 3. Authentication - Email/Password
**Status:** Complete
**Effort:** L

- User registration with email/password
- Email verification flow (token-based)
- Password reset flow (token-based)
- Session-based login/logout
- Rate limiting on auth endpoints
- Password hashing (bcrypt)
- Database tables: `verificationTokens`, `passwordResetTokens`

### 4. Email Service (Resend)
**Status:** Complete
**Effort:** M

- Resend SDK integration
- Welcome email template
- Password reset email template
- Email verification template
- Invitation email template
- Test mode support (development)
- Singleton service pattern

### 5. Billing - Stripe Integration
**Status:** Complete
**Effort:** L

- Stripe SDK configured (test + live mode)
- Checkout session creation
- Customer portal session
- Webhook handling:
  - `checkout.session.completed`
  - `customer.subscription.updated`
  - `customer.subscription.deleted`
  - `invoice.payment_succeeded`
  - `invoice.payment_failed`
- Subscription tiers (Free/Pro/Enterprise)
- Billing intervals (Monthly/Yearly)
- Plan upgrades and downgrades
- Scheduled tier changes
- Customer deduplication
- Comprehensive test suite

### 6. User Settings Page
**Status:** Complete
**Effort:** M

- Profile settings (firstName, lastName, avatar)
- Locale preference (EN/DE stored, not functional i18n)
- Theme customization (admin-configurable)
- Settings API hooks (`use-settings-api`)
- Test coverage

### 7. Billing Page (Frontend)
**Status:** Complete
**Effort:** M

- Current plan display
- Available plans with pricing
- Upgrade/downgrade flows
- Stripe checkout integration
- Customer portal access
- Billing API hooks (`use-billing-api`)
- Comprehensive test suite

### 8. Dashboard
**Status:** Complete
**Effort:** M

- Welcome widget with user info
- Subscription status card
- Activity feed component
- Feature widgets (placeholders)
- Responsive layout
- Support chat widget (UI only)

### 9. Admin Features
**Status:** Complete
**Effort:** M

- Admin dashboard
- User management (CRUD operations)
- Subscription management (view/edit)
- Add user dialog
- Edit user dialog
- Role-based access (admin/user)
- Admin API hooks

### 10. Invitation System
**Status:** Complete
**Effort:** M

- Admin can invite users via email
- Invitation tokens with expiration
- Invitation acceptance flow
- Invitation status tracking (pending/accepted/expired)
- Database table: `invitations`

---

## IN PROGRESS (Partially Implemented)

### 1. AI Agent Dashboard
**Status:** UI Complete, Backend Not Implemented
**Effort:** L
**Implementation Plan:** ✅ `docs/plans/2025-11-17-ai-agent-dashboard-backend.md`
**What's Done:**
- Agent page with chat interface
- Provider selector (OpenAI, Anthropic, Google)
- Model selector dropdown
- Mock streaming responses
- Message history display

**Plan Ready (10 Tasks):**
- Database tables (sessions, messages, token usage)
- Multi-provider service (OpenAI, Anthropic, Google)
- Session management API
- Token usage tracking with cost calculation
- Frontend React Query hooks

### 2. Support Chat Widget
**Status:** UI Placeholder Only
**Effort:** M
**Implementation Plan:** ✅ `docs/plans/2025-11-17-ai-support-chatbot.md`
**What's Done:**
- Widget component exists in dashboard
- Basic floating UI structure

**Plan Ready (13 Tasks):**
- Knowledge base folder (`/docs/knowledge/*.md`)
- RAG pattern (load docs, inject into prompt)
- OpenAI GPT-4o-mini integration
- User context injection (name, tier, join date)
- Conversation history
- Quick action buttons
- Real API integration replacing mock

### 3. Authentication - Supabase SSO
**Status:** Code Complete, Needs Configuration
**Effort:** M
**Implementation Plan:** ✅ `docs/plans/2025-11-17-supabase-sso-integration.md`
**What's Done:**
- `IAuthProvider` interface implemented
- Strategy pattern architecture in place
- `SupabaseAuthProvider` class complete
- OAuth flow (Google, Apple, GitHub) implemented
- Database schema for OAuth users (authProvider, externalId)
- Frontend OAuth buttons on Login/Register pages
- Setup documentation in `docs/SUPABASE_SETUP.md`

**What's Missing (External Setup Only):**
- Create Supabase project
- Configure Google Cloud OAuth credentials
- Configure Apple Developer credentials (optional)
- Set environment variables (SUPABASE_URL, SUPABASE_ANON_KEY)

---

## TODO (High Priority) - Critical for MVP

### 1. Internationalization (i18n)
**Priority:** P0 - MVP Feature
**Effort:** L
**Description:** Multi-language support for EN/DE

**Requirements:**
- react-i18next setup and configuration
- Translation file structure (`locales/en/*.json`, `locales/de/*.json`)
- Language switcher component in header
- Persist locale to user profile
- Apply locale on app initialization
- Translate all UI text:
  - Navigation
  - Forms and validation messages
  - Buttons and actions
  - Email templates (already partially i18n-aware)
  - Error messages

### 2. Email Verification Enforcement
**Priority:** P0 - Security
**Effort:** S
**Description:** Require email verification before accessing dashboard

**Requirements:**
- Frontend verification check
- Redirect unverified users to "Check your email" page
- Resend verification email functionality (backend exists)
- Clear UX messaging

### 3. Account Deletion (GDPR)
**Priority:** P0 - Compliance
**Effort:** S
**Description:** Allow users to delete their accounts

**Requirements:**
- Delete user endpoint
- Cascade delete all user data (subscriptions, usage, tokens)
- Cancel Stripe subscription if active
- Confirmation dialog
- Send farewell email

### 4. Usage Tracking Enforcement
**Priority:** P1 - Business Logic
**Effort:** M
**Description:** Enforce subscription tier limits

**Requirements:**
- Track API calls per user/period
- Check limits before allowing operations
- Display usage in dashboard
- Warning emails at 80% usage
- Block operations at 100% usage

---

## TODO (Medium Priority) - Important Post-MVP

### 1. AI Support Chatbot (Full Implementation)
**Priority:** P1 - Differentiator
**Effort:** L
**Description:** Context-aware AI support assistant

**Requirements:**
- OpenAI GPT-4o-mini integration (plain fetch approach)
- System prompt with user context
- Streaming responses
- Pre-defined quick questions
- FAQ knowledge base
- Human escalation flow ("contact support")
- Session-based conversation history (optional persistence)

### 2. AI Agent Dashboard (Full Implementation)
**Priority:** P1 - Showcase Feature
**Effort:** L
**Description:** Full-featured AI agent interface

**Requirements:**
- Vercel AI SDK integration
- Multi-provider support (OpenAI, Anthropic, Google)
- Session management (CRUD)
- Settings panel (temperature, max tokens, system prompt)
- Token usage tracking with cost calculation
- Usage limits per subscription tier
- Message persistence
- Database schema implementation

### 3. Avatar Upload
**Priority:** P2
**Effort:** S
**Description:** Allow users to upload profile pictures

**Requirements:**
- File upload endpoint
- Image storage (Supabase Storage or local)
- Image validation (size, type)
- Crop/resize functionality (optional)
- Update profile image URL

### 4. Email Notifications Preferences
**Priority:** P2
**Effort:** S
**Description:** User-controlled email preferences

**Requirements:**
- Email preferences schema (newsletter, updates, billing)
- Settings UI for email preferences
- Check preferences before sending marketing emails
- Respect preferences in email service

### 5. Subscription Invoice History
**Priority:** P2
**Effort:** M
**Description:** Display past invoices from Stripe

**Requirements:**
- Fetch invoices from Stripe API
- Display in billing settings
- Download invoice PDFs
- Filter by date/status

### 6. OAuth Providers (Google, GitHub)
**Priority:** P2
**Effort:** M
**Description:** Social login options

**Requirements:**
- Google OAuth integration
- GitHub OAuth integration
- Account linking for existing users
- Provider metadata display
- Supabase Auth or custom OAuth flow

---

## TODO (Low Priority) - Nice to Have

### 1. Multi-Tenancy (Organizations)
**Priority:** P2 - Optional
**Effort:** L
**Description:** B2B features with team management

**Requirements:**
- Organizations table
- Organization members with roles (owner/admin/member)
- Team invitations
- Shared subscriptions per organization
- Organization switcher UI
- Feature flag system (`ENABLE_MULTI_TENANCY`)
- Migration script from B2C to B2B

### 2. Onboarding Flow
**Priority:** P3
**Effort:** S
**Description:** Guided first-time user experience

**Requirements:**
- Welcome modal after signup
- Feature tour (tooltips)
- Setup checklist
- Skip option

### 3. Advanced Analytics Dashboard
**Priority:** P3
**Effort:** L
**Description:** Business metrics visualization (admin)

**Requirements:**
- User growth charts
- Revenue analytics (MRR, churn)
- AI usage patterns
- Export reports

### 4. API Key Management
**Priority:** P3
**Effort:** M
**Description:** Allow end-users to generate API keys

**Requirements:**
- API key generation/revocation
- Key-based authentication middleware
- Usage tracking per key
- Rate limiting per key

### 5. Webhooks & Integrations
**Priority:** P3
**Effort:** L
**Description:** Allow users to set up outgoing webhooks

**Requirements:**
- Webhook configuration UI
- Event subscription system
- Retry logic for failed deliveries
- Webhook logs

### 6. Dark Mode Toggle (User Preference)
**Priority:** P3
**Effort:** S
**Description:** Allow users to switch themes

**Requirements:**
- Theme toggle in settings
- Persist preference to user profile
- System theme detection option
- Smooth transition animations

### 7. Real-time Notifications
**Priority:** P3
**Effort:** M
**Description:** In-app notification system

**Requirements:**
- WebSocket or SSE connection
- Notification bell in header
- Notification types (billing, usage, system)
- Mark as read/dismiss
- Notification preferences

### 8. PWA Support
**Priority:** P3
**Effort:** S
**Description:** Progressive Web App capabilities

**Requirements:**
- Service worker
- Web app manifest
- Offline support (cached pages)
- Install prompt

---

## Summary

### Feature Count by Status

| Status | Count |
|--------|-------|
| DONE | 10 features |
| IN PROGRESS | 3 features |
| TODO (High Priority) | 4 features |
| TODO (Medium Priority) | 6 features |
| TODO (Low Priority) | 8 features |
| **TOTAL** | **31 features** |

### MVP Completion

Core infrastructure is solid with authentication, billing, email, and user management fully implemented. The main gaps for MVP are:

1. **i18n** - Required for international users (DE market)
2. **Email Verification Enforcement** - Security requirement
3. **Account Deletion** - GDPR compliance
4. **Usage Tracking** - Business logic enforcement

### Recommended Next Steps

1. Complete i18n setup (react-i18next)
2. Implement email verification enforcement
3. Add account deletion with GDPR compliance
4. Build out AI Support Chatbot (differentiator)
5. Finish AI Agent Dashboard backend

---

## Notes

- Features marked with database requirements need schema additions via `npm run db:push`
- AI features require API keys (OpenAI, Anthropic, Google) in environment variables
- Stripe features are fully functional with test mode support
- Email features work with Resend test mode for development

---

**Document maintained by:** Development Team
**Next review date:** After completing High Priority TODOs
