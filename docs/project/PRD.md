# Product Requirements Document (PRD)
**NoCodeReviews SaaS Boilerplate**

**Version:** 1.0 Final
**Last Update:** 2025-10-31
**Maintainer:** NoCodeReviews Team
**Target Platform:** Replit
**Repository:** TBD

---

## 1. Executive Summary

### Vision
NoCodeReviews SaaS Boilerplate is a complete, production-ready SaaS starter template that serves as a foundation for any SaaS idea. It combines modern best practices with optional AI features as a differentiation factor.

### Main Goals
✅ **Generic & Reusable** - No domain-specific logic
✅ **Production-Ready** - Auth, Payments, DB, Email out-of-the-box
✅ **AI-Enhanced** - Support Chatbot & Agent Dashboard as USP
✅ **Flexible** - B2C (default) or B2B (optionally activatable)
✅ **International** - Multi-Language Support (EN/DE)
✅ **Developer-Friendly** - Clear documentation, modern tooling

### Target Audience
- **SaaS Founders** who want to validate quickly
- **Indie Hackers** who want to save time
- **Agencies** building white-label solutions
- **Developers** learning modern patterns

---

## 2. Tech Stack

### Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18+ | UI Framework |
| TypeScript | 5.6+ | Type Safety |
| Wouter | 3.x | Lightweight Routing |
| TanStack Query | 5.x | Server State Management |
| Tailwind CSS | 4.x | Styling |
| Radix UI | Latest | Accessible Components |
| shadcn/ui | Latest | Pre-built Components |
| react-i18next | 14.x | Internationalization |
| Vite | 5.x | Build Tool |

### Backend

| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 20+ | Runtime |
| Express | 4.x | Web Server |
| Supabase | Latest | Database + Auth |
| Drizzle ORM | 0.39+ | Database ORM |
| Stripe | Latest | Payments |
| Resend | Latest | Email Delivery |

### AI Integration

| Provider | Models | Use Case |
|----------|--------|----------|
| OpenAI | GPT-4, GPT-4o-mini | Support Bot + Agent |
| Anthropic | Claude 3.5 Sonnet, Claude 3 Haiku | Agent Alternative |
| Google | Gemini Pro, Gemini Flash | Agent Alternative |
| Vercel AI SDK | v3+ | Main Agent (streaming) |
| Plain Fetch | - | Support Bot (educational) |

### DevOps & Deployment
- **Hosting:** Replit
- **Environment Management:** dotenv
- **Version Control:** Git
- **Package Manager:** npm (or bun)

---

## 3. Core Features (MVP)

### 3.1 Authentication & User Management

**Priority:** P0 (Must-Have)

**Features:**
- ✅ Email/Password Signup & Login
- ✅ OAuth (Google, GitHub) via Supabase Auth
- ✅ Email Verification
- ✅ Password Reset Flow
- ✅ Session Management
- ✅ User Profile Management
  - First Name, Last Name, Email
  - Avatar Upload (Supabase Storage)
  - Locale Preference (EN/DE)
- ✅ Account Deletion (GDPR-compliant)

**User Flows:**

**Signup Flow:**
```
User enters email/password
  ↓
Supabase creates account
  ↓
Verification email sent (Resend)
  ↓
User clicks verification link
  ↓
Redirect to Dashboard
  ↓
Show Onboarding (optional)
```

**Login Flow:**
```
User enters credentials
  ↓
Supabase validates
  ↓
JWT token stored (httpOnly cookie)
  ↓
Redirect to Dashboard
```

**Password Reset Flow:**
```
User requests reset
  ↓
Reset email sent
  ↓
User clicks link + enters new password
  ↓
Password updated
  ↓
Redirect to Login
```

**Database Schema:**
```sql
-- Managed by Supabase Auth
auth.users {
  id: uuid (primary key)
  email: string (unique)
  encrypted_password: string
  email_confirmed_at: timestamp
  created_at: timestamp
}

-- Extended profile
public.users {
  id: uuid (primary key, references auth.users)
  firstName: string
  lastName: string
  avatarUrl: string
  locale: string (default: 'en')
  role: enum ('user', 'admin')
  createdAt: timestamp
  updatedAt: timestamp
}
```

**Security:**
- ✅ Passwords hashed (bcrypt via Supabase)
- ✅ JWT tokens with expiry
- ✅ Rate limiting on auth endpoints (10 req/min)
- ✅ CSRF protection

---

### 3.2 Subscription & Billing

**Priority:** P0 (Must-Have)

**Subscription Tiers:**

| Tier | Price | Description | Limits (Placeholder) |
|------|-------|-------------|---------------------|
| Free | $0/mo | Basic access | 1,000 API calls/month |
| Pro | $29/mo | Extended features | 50,000 API calls/month |
| Enterprise | $99/mo | Unlimited + Priority Support | Unlimited |

> **Note:** Prices and limits are placeholders and can be adjusted per SaaS idea.

**Features:**
- ✅ Stripe Checkout Integration
- ✅ Subscription Management
  - Upgrade (Free → Pro → Enterprise)
  - Downgrade (Enterprise → Pro → Free)
  - Cancel Subscription
- ✅ Stripe Customer Portal
  - Update Payment Method
  - View Invoice History
  - Download Receipts
- ✅ Webhook Handling
  - `checkout.session.completed`
  - `customer.subscription.updated`
  - `customer.subscription.deleted`
  - `invoice.payment_succeeded`
  - `invoice.payment_failed`
- ✅ Usage Tracking (generic, customizable)
- ✅ Prorated Billing

**Database Schema:**
```sql
subscriptions {
  id: uuid (primary key)
  userId: uuid (foreign key → users.id)
  stripeCustomerId: string (unique)
  stripeSubscriptionId: string (unique)
  stripePriceId: string
  tier: enum ('free', 'pro', 'enterprise')
  status: enum ('active', 'canceled', 'past_due', 'unpaid')
  currentPeriodStart: timestamp
  currentPeriodEnd: timestamp
  cancelAtPeriodEnd: boolean (default: false)
  createdAt: timestamp
  updatedAt: timestamp
}

-- Optional: Usage tracking
usage {
  id: uuid (primary key)
  userId: uuid (foreign key → users.id)
  metric: string (e.g., 'api_calls', 'storage_gb')
  value: integer
  period: string (e.g., '2025-10')
  createdAt: timestamp
}
```

**Stripe Products Setup:**
```
Product: "NoCodeReviews SaaS"
  ↓
Prices:
  - Free: $0/month (no Stripe price needed)
  - Pro: $29/month → STRIPE_PRO_PRICE_ID
  - Enterprise: $99/month → STRIPE_ENTERPRISE_PRICE_ID
```

---

### 3.3 Dashboard & Navigation

**Priority:** P0 (Must-Have)

**Pages & Routes:**

| Route | Component | Auth | Description |
|-------|-----------|------|-------------|
| `/` | Landing | Public | Marketing Page |
| `/login` | Login | Public | Login Form |
| `/signup` | Signup | Public | Registration Form |
| `/dashboard` | Dashboard | Protected | Main Dashboard |
| `/settings` | Settings | Protected | User Settings |
| `/subscription` | Subscription | Protected | Billing & Plans |
| `/support` | Support | Protected | Support Chat (AI) |
| `/agent` | Agent | Protected | AI Agent Dashboard |

**Dashboard Layout:**
```
┌─────────────────────────────────────────┐
│ Header: Logo | Nav | User Menu           │
├─────────────────────────────────────────┤
│                                         │
│  Welcome, [Name]!                       │
│  Manage your account and features       │
│                                         │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐│
│  │ Feature  │ │ Settings │ │   AI     ││
│  │Placeholder│ │   ⚙️    │ │  Agent   ││
│  │          │ │          │ │   🤖     ││
│  └──────────┘ └──────────┘ └──────────┘│
│                                         │
│  ┌──────────────────────────────────────┐│
│  │ Subscription Status                 ││
│  │ Current Plan: Pro                   ││
│  │ Next Billing: Nov 30, 2025          ││
│  │ [Manage Subscription]               ││
│  └──────────────────────────────────────┘│
└─────────────────────────────────────────┘
```

**Navigation Components:**

**Header:**
- Logo (clickable → Dashboard)
- Main Nav: Dashboard | Support | Agent
- User Menu: Settings | Billing | Logout
- Language Switcher (EN/DE)

**Mobile Navigation:**
- Hamburger Menu
- Slide-in Sidebar
- Touch-friendly buttons

---

### 3.4 Settings Pages

**Priority:** P0 (Must-Have)

**Settings Structure (Tabs):**

**1. Profile Settings**

Fields:
- `firstName`: string
- `lastName`: string
- `email`: string (read-only, change via Supabase)
- `avatarUrl`: file upload → Supabase Storage
- `locale`: dropdown (EN | DE)

Actions:
- [Save Changes]

**2. Account Settings**

Features:
- **Change Password**
  - → Supabase Auth `updateUser()`
- **Email Notifications**
  - → `emailPreferences: { newsletter, updates, billing }`
- **Delete Account**
  - → Confirmation Dialog
  - → Cascade delete (subscriptions, data)
  - → Send confirmation email

**3. Billing Settings**

Display:
- Current Plan Badge (Free/Pro/Enterprise)
- Billing Cycle (Monthly)
- Next Billing Date
- Usage Stats (if applicable)

Actions:
- [Upgrade Plan] → Stripe Checkout
- [Manage Billing] → Stripe Customer Portal
- [Cancel Subscription] → Confirmation

---

## 4. AI Features (Unique Value Proposition)

### 4.1 Customer Support Chatbot

**Priority:** P1 (High - Differentiator)

**Use Case:**
An intelligent support assistant in Pipedrive-style that:
- Answers FAQ
- Explains feature documentation
- Uses user-specific information (Name, Subscription Tier)
- Escalates to human support for complex questions

**Features:**
- ✅ Floating Chat Widget (bottom-right, minimizable)
- ✅ Context-Aware Responses
  - System Prompt includes: User Name, Tier, Join Date
  - FAQ/Docs as Context (via RAG or hardcoded prompts)
- ✅ Pre-defined Quick Questions:
  - "How do I upgrade my plan?"
  - "What features are in Pro?"
  - "How do I reset my password?"
- ✅ Fallback to Human Support:
  - "I need to speak to someone" → Show Contact Form
- ✅ Conversation History (optional, session-based)

**Technical Implementation:**

**Plain Fetch Approach (Educational):**
```typescript
// /server/routes/ai-support.ts
app.post('/api/ai/support/chat', isAuthenticated, async (req, res) => {
  const { message } = req.body;
  const user = req.user;

  const systemPrompt = buildSupportPrompt(user);

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: message }
      ],
      stream: true,
      temperature: 0.7,
    }),
  });

  // Stream response to client
  res.setHeader('Content-Type', 'text/event-stream');
  const reader = response.body.getReader();
  // ... streaming logic
});

function buildSupportPrompt(user: User): string {
  return `You are a helpful support assistant for NoCodeReviews SaaS.

User Context:
- Name: ${user.firstName} ${user.lastName}
- Email: ${user.email}
- Subscription: ${user.subscription.tier}
- Member Since: ${user.createdAt}

Your role:
- Answer questions about features, billing, and account management
- Be friendly, concise, and professional
- If asked about technical issues or account changes, suggest: "Let me connect you with our support team at support@example.com"

FAQ Knowledge:
- How to upgrade: Go to Settings → Billing → Upgrade Plan
- What's in Pro: 50,000 API calls/month, priority email support, advanced analytics
- Reset password: Click "Forgot Password" on login page
`;
}
```

**Frontend Component:**
```typescript
// /client/src/components/ai/SupportChatWidget.tsx
export function SupportChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);

  const sendMessage = async () => {
    const response = await fetch('/api/ai/support/chat', {
      method: 'POST',
      body: JSON.stringify({ message: input }),
    });

    // Handle streaming response
    const reader = response.body.getReader();
    // ... stream chunks into messages
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {isOpen ? (
        <Card className="w-96 h-[500px] flex flex-col">
          <CardHeader>
            <CardTitle>Support Assistant</CardTitle>
          </CardHeader>
          <ScrollArea className="flex-1">
            {messages.map(msg => <MessageBubble key={msg.id} {...msg} />)}
          </ScrollArea>
          <CardFooter>
            <Input value={input} onChange={e => setInput(e.target.value)} />
            <Button onClick={sendMessage}>Send</Button>
          </CardFooter>
        </Card>
      ) : (
        <Button onClick={() => setIsOpen(true)}>💬 Support</Button>
      )}
    </div>
  );
}
```

**Database Schema (Optional):**
```sql
supportChats {
  id: uuid (primary key)
  userId: uuid (foreign key → users.id)
  messages: jsonb[] -- [{ role, content, timestamp }]
  status: enum ('open', 'resolved')
  createdAt: timestamp
  updatedAt: timestamp
}
```

---

### 4.2 AI Agent Dashboard

**Priority:** P1 (High - Showcase Feature)

**Use Case:**
A complete AI Agent interface as a template showing how to:
- Conduct conversations with LLMs
- Handle streaming responses
- Implement multi-provider support
- Track token usage
- Make settings configurable

**Use Cases for SaaS Builders:**
- Content Generation Assistant
- Data Analysis Agent
- Code Review Bot
- Customer Insights Agent
- etc. (SaaS-specific customizable)

**Features:**
- ✅ Full-Screen Chat Interface
  - Message History (persisted)
  - Streaming Responses with Typing Indicator
  - Code Syntax Highlighting (if applicable)
- ✅ Session Management
  - Multiple Chat Sessions
  - Session Titles (auto-generated or user-defined)
  - Delete Sessions
- ✅ Multi-Provider Support
  - OpenAI (GPT-4, GPT-4o-mini)
  - Anthropic (Claude 3.5 Sonnet, Claude 3 Haiku)
  - Google (Gemini Pro, Gemini Flash)
  - Provider Switcher in Settings
- ✅ Agent Settings Panel
  - Model Selection (Dropdown)
  - Temperature Slider (0.0 - 2.0)
  - Max Tokens Input (100 - 4000)
  - System Prompt Editor (Textarea)
- ✅ Token Usage Tracking
  - Tokens per Message
  - Tokens per Session
  - Total Monthly Usage
  - Cost Calculation ($)
  - Usage Limits based on Subscription Tier

**Technical Implementation:**

**Vercel AI SDK Approach:**
```typescript
// /server/routes/ai-agent.ts
import { streamText } from 'ai';
import { openai } from '@ai-sdk/openai';
import { anthropic } from '@ai-sdk/anthropic';
import { google } from '@ai-sdk/google';

app.post('/api/ai/agent/chat', isAuthenticated, async (req, res) => {
  const { sessionId, message } = req.body;
  const user = req.user;

  // Get user's agent settings
  const settings = await storage.getAgentSettings(user.id);

  // Get conversation history
  const history = await storage.getMessages(sessionId);

  // Select provider based on settings
  const model = selectModel(settings.provider, settings.model);

  const result = await streamText({
    model,
    messages: [
      { role: 'system', content: settings.systemPrompt },
      ...history,
      { role: 'user', content: message }
    ],
    temperature: settings.temperature,
    maxTokens: settings.maxTokens,
  });

  // Stream to client
  result.pipeDataStreamToResponse(res);

  // Track usage (after stream completes)
  result.onFinish(async (completion) => {
    await storage.createTokenUsage({
      userId: user.id,
      sessionId,
      promptTokens: completion.usage.promptTokens,
      completionTokens: completion.usage.completionTokens,
      totalTokens: completion.usage.totalTokens,
      cost: calculateCost(completion.usage, settings.model),
      model: settings.model,
    });
  });
});

function selectModel(provider: string, modelName: string) {
  switch (provider) {
    case 'openai':
      return openai(modelName); // e.g., 'gpt-4o-mini'
    case 'anthropic':
      return anthropic(modelName); // e.g., 'claude-3-5-sonnet-20241022'
    case 'google':
      return google(modelName); // e.g., 'gemini-1.5-flash'
    default:
      throw new Error(`Unsupported provider: ${provider}`);
  }
}
```

**Frontend with useChat Hook:**
```typescript
// /client/src/pages/agent.tsx
import { useChat } from 'ai/react';

export function AgentPage() {
  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
    api: '/api/ai/agent/chat',
    body: { sessionId: currentSessionId },
  });

  return (
    <div className="flex h-screen">
      <Sidebar sessions={sessions} />
      <div className="flex-1 flex flex-col">
        <Header title={sessionTitle} />
        <ScrollArea className="flex-1">
          {messages.map(msg => (
            <MessageBubble key={msg.id} role={msg.role} content={msg.content} />
          ))}
        </ScrollArea>
        <form onSubmit={handleSubmit} className="p-4">
          <Input value={input} onChange={handleInputChange} disabled={isLoading} />
        </form>
      </div>
      <SettingsPanel />
    </div>
  );
}
```

**Database Schema:**
```sql
agentSessions {
  id: uuid (primary key)
  userId: uuid (foreign key → users.id)
  title: string (default: 'New Chat')
  createdAt: timestamp
  updatedAt: timestamp
}

agentMessages {
  id: uuid (primary key)
  sessionId: uuid (foreign key → agentSessions.id, cascade delete)
  role: enum ('user', 'assistant', 'system')
  content: text
  tokenCount: integer
  createdAt: timestamp
}

agentSettings {
  id: uuid (primary key)
  userId: uuid (foreign key → users.id, unique)
  provider: enum ('openai', 'anthropic', 'google')
  model: string (e.g., 'gpt-4o-mini')
  temperature: decimal (default: 0.7, precision: 3, scale: 2)
  maxTokens: integer (default: 2000)
  systemPrompt: text (default: 'You are a helpful AI assistant.')
  createdAt: timestamp
  updatedAt: timestamp
}

tokenUsage {
  id: uuid (primary key)
  userId: uuid (foreign key → users.id)
  sessionId: uuid (foreign key → agentSessions.id, nullable)
  promptTokens: integer
  completionTokens: integer
  totalTokens: integer
  cost: decimal (precision: 10, scale: 6)
  model: string
  createdAt: timestamp
}
```

**Cost Calculation:**
```typescript
// /lib/ai/pricing.ts
const PRICING = {
  'gpt-4o-mini': { input: 0.00015, output: 0.0006 }, // per 1k tokens
  'gpt-4': { input: 0.03, output: 0.06 },
  'claude-3-5-sonnet-20241022': { input: 0.003, output: 0.015 },
  'claude-3-haiku-20240307': { input: 0.00025, output: 0.00125 },
  'gemini-1.5-flash': { input: 0.000075, output: 0.0003 },
  'gemini-1.5-pro': { input: 0.00125, output: 0.005 },
};

export function calculateCost(usage: Usage, model: string): number {
  const pricing = PRICING[model] || PRICING['gpt-4o-mini'];
  const inputCost = (usage.promptTokens / 1000) * pricing.input;
  const outputCost = (usage.completionTokens / 1000) * pricing.output;
  return inputCost + outputCost;
}
```

---

### 4.3 AI Integration Boilerplate Code

**Priority:** P1 (Developer Education)

**Purpose:**
Documented, reusable code showing:
- How to work with various AI providers
- Best practices for prompting
- Error handling
- Rate limiting
- Token management

**Structure:**
```
/lib/ai/
  ├── providers/
  │   ├── openai.ts      # OpenAI Client Setup
  │   ├── anthropic.ts   # Anthropic Client Setup
  │   └── google.ts      # Google AI Client Setup
  ├── prompts/
  │   ├── support.ts     # Support Bot Prompts
  │   ├── agent.ts       # Agent System Prompts
  │   └── templates.ts   # Reusable Prompt Templates
  ├── streaming.ts       # Streaming Response Handler
  ├── pricing.ts         # Cost Calculation
  ├── errors.ts          # AI Error Types
  └── rateLimit.ts       # Rate Limiting Logic
```

**Example: Prompt Template System**
```typescript
// /lib/ai/prompts/templates.ts
export function buildPrompt(template: string, variables: Record<string, any>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => variables[key] || '');
}

export const SUPPORT_PROMPT_TEMPLATE = `
You are a helpful support assistant for {{appName}}.

User Context:
- Name: {{userName}}
- Plan: {{subscriptionTier}}
- Joined: {{joinDate}}

Your role:
- Answer questions about features, billing, and usage
- Be concise and professional
- If unsure, suggest: "Contact our support team at {{supportEmail}}"

Available Features by Plan:
{{featureList}}
`;

// Usage:
const prompt = buildPrompt(SUPPORT_PROMPT_TEMPLATE, {
  appName: 'MyAwesomeSaaS',
  userName: user.firstName,
  subscriptionTier: user.subscription.tier,
  joinDate: formatDate(user.createdAt),
  supportEmail: 'support@example.com',
  featureList: getFeatureList(user.subscription.tier),
});
```

---

## 5. Multi-Tenancy (Organizations) - OPTIONAL

### 5.1 Feature Flag System

**Priority:** P2 (Nice-to-Have)

**Concept:**
Multi-tenancy is optionally activatable via feature flag to support both B2C and B2B use cases.

```typescript
// /config/features.ts
export const FEATURES = {
  MULTI_TENANCY: process.env.ENABLE_MULTI_TENANCY === 'true',
  TEAM_INVITATIONS: process.env.ENABLE_MULTI_TENANCY === 'true',
  ROLE_BASED_ACCESS: process.env.ENABLE_MULTI_TENANCY === 'true',
};
```

### 5.2 Architecture

**Default (B2C):**
```
User → Subscription → Features
```

**Optional (B2B):**
```
User → Organization Membership → Organization → Subscription → Features
```

### 5.3 Database Schema (Conditional)

When `MULTI_TENANCY = true`:

```sql
organizations {
  id: uuid (primary key)
  name: string
  slug: string (unique)
  logoUrl: string
  subscriptionId: uuid (foreign key → subscriptions.id)
  createdAt: timestamp
  updatedAt: timestamp
}

organizationMembers {
  id: uuid (primary key)
  organizationId: uuid (foreign key → organizations.id)
  userId: uuid (foreign key → users.id)
  role: enum ('owner', 'admin', 'member')
  createdAt: timestamp
}

invitations {
  id: uuid (primary key)
  organizationId: uuid (foreign key → organizations.id)
  email: string
  role: enum ('admin', 'member')
  token: string (unique)
  expiresAt: timestamp
  createdAt: timestamp
}
```

### 5.4 Implementation Strategy

**Phase 1 (MVP):** Ship without Multi-Tenancy (B2C only)
**Phase 2 (Optional):** Activate flag + migration script

**Migration Script:**
```sql
-- When enabling MULTI_TENANCY:
-- 1. Create organizations table
-- 2. For each user, create personal organization
-- 3. Move subscription from user → organization
-- 4. Add organizationMembers entry (role: owner)
```

### 5.5 Documentation

Separate guide: **"Enabling Multi-Tenancy for B2B SaaS"**
- When B2B makes sense
- Migration steps
- Code adjustments (Middleware, Auth Checks)
- UI changes (Organization Switcher, Team Settings)

---

## 6. Internationalization (i18n)

### 6.1 Supported Languages

🇬🇧 **English** (default)
🇩🇪 **Deutsch**

### 6.2 Implementation

**Library:** react-i18next

**Setup:**
```typescript
// /client/src/lib/i18n.ts
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import enCommon from '@/locales/en/common.json';
import deCommon from '@/locales/de/common.json';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { common: enCommon },
      de: { common: deCommon },
    },
    lng: 'en',
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
  });

export default i18n;
```

**Translation Files:**
```
/client/src/locales/
  ├── en/
  │   ├── common.json      # General UI
  │   ├── auth.json        # Auth pages
  │   ├── dashboard.json   # Dashboard
  │   ├── settings.json    # Settings
  │   └── ai.json          # AI features
  └── de/
      ├── common.json
      ├── auth.json
      ├── dashboard.json
      ├── settings.json
      └── ai.json
```

**Example Translations:**
```json
// en/common.json
{
  "nav": {
    "dashboard": "Dashboard",
    "settings": "Settings",
    "subscription": "Subscription",
    "support": "Support",
    "agent": "AI Agent"
  },
  "actions": {
    "save": "Save Changes",
    "cancel": "Cancel",
    "delete": "Delete",
    "upgrade": "Upgrade Plan"
  },
  "subscription": {
    "tiers": {
      "free": "Free",
      "pro": "Pro",
      "enterprise": "Enterprise"
    }
  }
}

// de/common.json
{
  "nav": {
    "dashboard": "Dashboard",
    "settings": "Einstellungen",
    "subscription": "Abonnement",
    "support": "Support",
    "agent": "KI-Agent"
  },
  "actions": {
    "save": "Änderungen speichern",
    "cancel": "Abbrechen",
    "delete": "Löschen",
    "upgrade": "Plan upgraden"
  },
  "subscription": {
    "tiers": {
      "free": "Kostenlos",
      "pro": "Pro",
      "enterprise": "Enterprise"
    }
  }
}
```

### 6.3 Language Switcher Component

```typescript
// /client/src/components/LanguageSwitcher.tsx
import { useTranslation } from 'react-i18next';
import { Select } from '@/components/ui/select';

export function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const changeLanguage = async (locale: string) => {
    await i18n.changeLanguage(locale);
    // Persist to DB
    await updateUserLocale(locale);
  };

  return (
    <Select value={i18n.language} onValueChange={changeLanguage}>
      <SelectItem value="en">🇬🇧 English</SelectItem>
      <SelectItem value="de">🇩🇪 Deutsch</SelectItem>
    </Select>
  );
}
```

### 6.4 Usage in Components

```typescript
import { useTranslation } from 'react-i18next';

export function Dashboard() {
  const { t } = useTranslation();

  return (
    <div>
      <h1>{t('nav.dashboard')}</h1>
      <Button>{t('actions.save')}</Button>
    </div>
  );
}
```

---

## 7. Email System

### 7.1 Provider: Resend

**Why Resend?**
- Modern API
- Generous free tier (3,000 emails/month)
- React Email support (optional)
- Replit-friendly (no SMTP config needed)

### 7.2 Email Types

**Transactional Emails:**

| Email | Trigger | Content |
|-------|---------|---------|
| Welcome | User signup | Welcome message, getting started guide |
| Email Verification | User signup | Verification link |
| Password Reset | User requests reset | Reset link (expires in 1h) |
| Subscription Confirmed | Stripe checkout success | Plan details, invoice |
| Invoice | Monthly billing | Receipt, payment details |
| Subscription Canceled | User cancels | Confirmation, feedback request |

**Marketing Emails (Optional):**
- Newsletter
- Feature Announcements
- Usage Reminders (e.g., "You're using 80% of your quota")

### 7.3 Implementation

**Setup:**
```typescript
// /server/lib/email.ts
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export interface EmailTemplate {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export async function sendEmail(template: EmailTemplate) {
  try {
    await resend.emails.send({
      from: 'NoCodeReviews <noreply@yourcustomdomain.com>',
      to: template.to,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });
  } catch (error) {
    console.error('Email send failed:', error);
    throw error;
  }
}
```

**Templates:**
```typescript
// /server/lib/email/templates.ts
export const WELCOME_EMAIL = (name: string, locale: string): EmailTemplate => {
  const content = locale === 'de' ? {
    subject: 'Willkommen bei NoCodeReviews!',
    greeting: `Hallo ${name}`,
    body: 'Vielen Dank für deine Anmeldung...',
  } : {
    subject: 'Welcome to NoCodeReviews!',
    greeting: `Hello ${name}`,
    body: 'Thank you for signing up...',
  };

  return {
    to: user.email,
    subject: content.subject,
    html: `
      <h1>${content.greeting}!</h1>
      <p>${content.body}</p>
      <a href="https://app.example.com/dashboard">Go to Dashboard</a>
    `,
    text: `${content.greeting}! ${content.body}`,
  };
};

export const PASSWORD_RESET_EMAIL = (email: string, token: string): EmailTemplate => ({
  to: email,
  subject: 'Reset your password',
  html: `
    <h1>Password Reset Request</h1>
    <p>Click the link below to reset your password:</p>
    <a href="https://app.example.com/reset-password?token=${token}">Reset Password</a>
    <p>This link expires in 1 hour.</p>
  `,
  text: `Reset your password: https://app.example.com/reset-password?token=${token}`,
});
```

---

## 8. Project Structure

```
/
├── client/                          # Frontend (React + Vite)
│   ├── public/
│   │   ├── logo.svg
│   │   └── favicon.ico
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/                  # shadcn components
│   │   │   │   ├── button.tsx
│   │   │   │   ├── card.tsx
│   │   │   │   ├── input.tsx
│   │   │   │   └── ...
│   │   │   ├── layout/
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   └── Footer.tsx
│   │   │   ├── auth/
│   │   │   │   ├── LoginForm.tsx
│   │   │   │   ├── SignupForm.tsx
│   │   │   │   └── ResetPasswordForm.tsx
│   │   │   ├── ai/
│   │   │   │   ├── SupportChatWidget.tsx
│   │   │   │   ├── AgentChatPanel.tsx
│   │   │   │   ├── AgentSettingsPanel.tsx
│   │   │   │   └── TokenUsageStats.tsx
│   │   │   └── shared/
│   │   │       ├── LanguageSwitcher.tsx
│   │   │       ├── SubscriptionBadge.tsx
│   │   │       └── UsageProgress.tsx
│   │   ├── pages/
│   │   │   ├── Landing.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── Signup.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Settings.tsx
│   │   │   ├── Subscription.tsx
│   │   │   ├── Support.tsx           # Support chat page
│   │   │   ├── Agent.tsx             # AI Agent dashboard
│   │   │   └── NotFound.tsx
│   │   ├── lib/
│   │   │   ├── api.ts                # API client (fetch wrapper)
│   │   │   ├── auth.ts               # Auth utilities
│   │   │   ├── i18n.ts               # i18n setup
│   │   │   └── queryClient.ts        # TanStack Query client
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useSubscription.ts
│   │   │   ├── useChat.ts            # AI chat hook (Vercel SDK)
│   │   │   └── useLocale.ts
│   │   ├── locales/
│   │   │   ├── en/
│   │   │   │   ├── common.json
│   │   │   │   ├── auth.json
│   │   │   │   ├── dashboard.json
│   │   │   │   ├── settings.json
│   │   │   │   └── ai.json
│   │   │   └── de/
│   │   │       └── ...
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
│
├── server/                          # Backend (Express + Node.js)
│   ├── routes/
│   │   ├── auth.ts                  # Auth endpoints
│   │   ├── users.ts                 # User CRUD
│   │   ├── subscriptions.ts         # Billing endpoints
│   │   ├── ai-support.ts            # Support chatbot API
│   │   ├── ai-agent.ts              # Agent dashboard API
│   │   └── webhooks.ts              # Stripe webhooks
│   ├── lib/
│   │   ├── db.ts                    # Supabase client + Drizzle
│   │   ├── stripe.ts                # Stripe setup
│   │   ├── email.ts                 # Resend email sender
│   │   └── ai/
│   │       ├── providers/
│   │       │   ├── openai.ts
│   │       │   ├── anthropic.ts
│   │       │   └── google.ts
│   │       ├── prompts/
│   │       │   ├── support.ts       # Support bot prompts
│   │       │   ├── agent.ts         # Agent prompts
│   │       │   └── templates.ts     # Prompt template engine
│   │       ├── streaming.ts         # Stream handler
│   │       ├── pricing.ts           # Token cost calculation
│   │       ├── errors.ts            # AI error types
│   │       └── rateLimit.ts         # Rate limiting
│   ├── middleware/
│   │   ├── auth.ts                  # isAuthenticated middleware
│   │   ├── rateLimit.ts             # Rate limiter
│   │   └── errorHandler.ts          # Global error handler
│   ├── storage/
│   │   └── index.ts                 # Storage interface + implementation
│   ├── index.ts                     # Express app entry
│   └── package.json
│
├── shared/                          # Shared types & schemas
│   ├── schema.ts                    # Drizzle schema definitions
│   ├── types.ts                     # Shared TypeScript types
│   └── validation.ts                # Zod validation schemas
│
├── config/
│   ├── features.ts                  # Feature flags
│   └── constants.ts                 # App constants
│
├── migrations/                      # Drizzle migrations
│   └── 0001_initial.sql
│
├── docs/                            # Documentation
│   ├── PRD.md                       # This document
│   ├── ARCHITECTURE.md              # Architecture decisions
│   ├── DESIGN_PATTERNS.md           # Design patterns guide
│   └── CONTRIBUTING.md              # Contribution guide
│
├── .env.example                     # Environment variables template
├── .gitignore
├── package.json                     # Root package.json
├── tsconfig.json                    # TypeScript config
├── tailwind.config.ts               # Tailwind config
├── drizzle.config.ts                # Drizzle ORM config
├── README.md                        # Setup guide
└── DOCS.md                          # Full documentation
```

---

## 9. Environment Variables

```bash
# App Configuration
NODE_ENV=development
PORT=5000
BASE_URL=https://your-replit-url.repl.co

# Supabase (Database + Auth)
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_KEY=eyJhbGc...
DATABASE_URL=postgresql://postgres:[password]@db.xxx.supabase.co:5432/postgres

# Stripe (Payments)
STRIPE_SECRET_KEY=sk_test_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx
STRIPE_PRO_PRICE_ID=price_xxxxx
STRIPE_ENTERPRISE_PRICE_ID=price_xxxxx

# AI Providers
OPENAI_API_KEY=sk-xxxxx
ANTHROPIC_API_KEY=sk-ant-xxxxx
GOOGLE_AI_API_KEY=AIzaSyxxxxx

# Email (Resend)
RESEND_API_KEY=re_xxxxx

# Feature Flags (Optional)
ENABLE_MULTI_TENANCY=false
```

---

## 10. UI Components Library

### 10.1 From shadcn/ui (Pre-installed):

✅ Button, Input, Textarea, Label
✅ Card, Badge, Avatar, Separator
✅ Dialog, Sheet, Popover, Tooltip
✅ Dropdown Menu, Select, Command
✅ Tabs, Accordion, Collapsible
✅ Toast, Alert, Alert Dialog
✅ Table, Pagination
✅ Form (react-hook-form integration)
✅ Progress, Slider, Switch
✅ Checkbox, Radio Group
✅ Scroll Area, Resizable
✅ Calendar, Date Picker

### 10.2 Custom Components:

**LanguageSwitcher**
```tsx
<LanguageSwitcher currentLocale="en" />
```

**SubscriptionBadge**
```tsx
<SubscriptionBadge tier="pro" />
// Output: 🎖️ Pro
```

**SupportChatWidget**
```tsx
<SupportChatWidget user={currentUser} />
// Floating widget bottom-right
```

**AgentChatPanel**
```tsx
<AgentChatPanel
  sessionId={currentSessionId}
  onTokenUsage={(usage) => trackUsage(usage)}
/>
```

**AgentSettingsPanel**
```tsx
<AgentSettingsPanel
  settings={agentSettings}
  onChange={(newSettings) => updateSettings(newSettings)}
/>
```

**TokenUsageStats**
```tsx
<TokenUsageStats
  used={15000}
  limit={50000}
  cost={0.45}
/>
```

**UsageProgress**
```tsx
<UsageProgress
  value={1500}
  max={10000}
  label="API Calls this month"
/>
```

---

## 11. API Endpoints Reference

### 11.1 Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | Public | Create new user |
| POST | `/api/auth/login` | Public | Login user |
| POST | `/api/auth/logout` | Protected | Logout user |
| GET | `/api/auth/user` | Protected | Get current user |
| POST | `/api/auth/forgot-password` | Public | Request password reset |
| POST | `/api/auth/reset-password` | Public | Reset password with token |
| POST | `/api/auth/verify-email` | Public | Verify email with token |

### 11.2 Users

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/users/me` | Protected | Get user profile |
| PUT | `/api/users/me` | Protected | Update profile |
| DELETE | `/api/users/me` | Protected | Delete account |
| POST | `/api/users/me/avatar` | Protected | Upload avatar |

### 11.3 Subscriptions

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/subscriptions/me` | Protected | Get subscription |
| POST | `/api/subscriptions/checkout` | Protected | Create Stripe checkout session |
| POST | `/api/subscriptions/portal` | Protected | Get billing portal URL |
| GET | `/api/subscriptions/usage` | Protected | Get usage stats |

### 11.4 AI - Support Bot

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/ai/support/chat` | Protected | Send support message (streaming) |
| GET | `/api/ai/support/history` | Protected | Get chat history |

### 11.5 AI - Agent Dashboard

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/ai/agent/sessions` | Protected | List all sessions |
| POST | `/api/ai/agent/sessions` | Protected | Create new session |
| GET | `/api/ai/agent/sessions/:id` | Protected | Get session details |
| DELETE | `/api/ai/agent/sessions/:id` | Protected | Delete session |
| GET | `/api/ai/agent/sessions/:id/messages` | Protected | Get messages |
| POST | `/api/ai/agent/chat` | Protected | Send message (streaming) |
| GET | `/api/ai/agent/settings` | Protected | Get agent settings |
| PUT | `/api/ai/agent/settings` | Protected | Update agent settings |
| GET | `/api/ai/agent/token-usage` | Protected | Get token usage stats |

### 11.6 Webhooks

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/webhooks/stripe` | Stripe Signature | Handle Stripe events |

---

## 12. Security & Best Practices

### 12.1 Authentication Security

✅ Passwords hashed with bcrypt (via Supabase)
✅ JWT tokens with 7-day expiry
✅ httpOnly cookies (prevent XSS)
✅ CSRF protection (double-submit cookie)
✅ Rate limiting on auth endpoints (10 req/min per IP)
✅ Email verification required
✅ Password strength requirements (min 8 chars)

### 12.2 API Security

✅ Input validation (Zod schemas)
✅ SQL injection prevention (ORM)
✅ XSS prevention (sanitize inputs, Content-Security-Policy headers)
✅ CORS configuration (whitelist origins)
✅ Rate limiting (100 req/min per user)
✅ Request size limits (1MB for JSON)

### 12.3 AI Security

✅ **User Context Isolation:** Users can only access their own data
✅ **Prompt Injection Prevention:** System prompts prepended, user input sanitized
✅ **Token Limits:** Per-tier monthly limits enforced
✅ **Rate Limiting:** 20 AI requests/min per user
✅ **Cost Tracking:** Real-time cost calculation + alerts
✅ **Content Moderation:** Optional OpenAI Moderation API integration

### 12.4 Environment Security

✅ Never commit `.env` (use `.env.example`)
✅ Use Replit Secrets for production
✅ Rotate API keys regularly
✅ Use read-only keys where possible (e.g., Stripe publishable key)

### 12.5 Data Privacy (GDPR)

✅ User data deletion on account delete (cascade)
✅ Data export API (optional)
✅ Cookie consent (if using analytics)
✅ Privacy Policy & Terms of Service links

---

## 13. Testing Strategy

### 13.1 Unit Tests

**Framework:** Vitest

**Coverage:**
- Auth utilities (token validation, password hashing)
- API client (request/response handling)
- AI prompt builders
- Cost calculation logic

### 13.2 Integration Tests

**Coverage:**
- Auth flow: Signup → Verify → Login → Logout
- Subscription flow: Checkout → Webhook → DB Update
- AI chat flow: Message → Stream → Save → Track Tokens

### 13.3 E2E Tests (Optional)

**Framework:** Playwright

**Coverage:**
- User journey: Signup → Dashboard → Upgrade → Use AI Agent
- Payment flow: Select Plan → Checkout → Success

### 13.4 Manual Testing Checklist

- [ ] Signup with email/password
- [ ] Login with Google OAuth
- [ ] Password reset flow
- [ ] Upgrade to Pro via Stripe
- [ ] Change subscription (downgrade)
- [ ] Send support chat message
- [ ] Create AI agent session
- [ ] Switch AI provider (OpenAI → Claude)
- [ ] Track token usage
- [ ] Change language (EN → DE)
- [ ] Update profile settings
- [ ] Delete account

---

## 14. Documentation Deliverables

### 14.1 For Developers

**README.md**
- Project overview
- Quick start (setup in 5 minutes)
- Environment variables guide
- Local development instructions
- Deployment to Replit

**CONTRIBUTING.md**
- Code style guide (Prettier + ESLint)
- Branch strategy (main, develop, feature/*)
- PR process
- Commit message format

**API_DOCS.md**
- All endpoints documented
- Request/response examples (JSON)
- Authentication flow
- Error codes reference

**AI_INTEGRATION_GUIDE.md**
- How to add new AI providers
- Prompt engineering tips
- Token usage optimization
- Cost management strategies

**MULTI_TENANCY_GUIDE.md (Optional)**
- When to enable organizations
- Migration steps (B2C → B2B)
- Code changes required
- UI modifications

### 14.2 For End Users (In-App)

**Help Center** (optional external docs or in-app articles):
- Getting Started Guide
- How to Upgrade Your Plan
- Using the AI Assistant
- Billing & Invoices FAQ
- Account Security Tips

---

## 15. Deployment Guide (Replit)

### 15.1 Pre-Deployment Checklist

- [ ] All environment variables set in Replit Secrets
- [ ] Supabase database created + migrations applied
- [ ] Stripe products & prices created
- [ ] Stripe webhook endpoint configured (pointing to `/api/webhooks/stripe`)
- [ ] Resend API key valid + domain verified (if using custom domain)
- [ ] AI provider API keys valid (OpenAI, Anthropic, Google)
- [ ] Test all critical flows (auth, payments, AI)

### 15.2 Replit Configuration

**.replit**
```
run = "npm run dev"

[deployment]
run = ["sh", "-c", "npm run build && npm run start"]
deploymentTarget = "cloudrun"

[[ports]]
localPort = 5000
externalPort = 80
```

### 15.3 Build Commands

```json
// package.json
{
  "scripts": {
    "dev": "concurrently \"npm run dev:server\" \"npm run dev:client\"",
    "dev:server": "tsx watch server/index.ts",
    "dev:client": "vite",
    "build": "tsc && vite build && esbuild server/index.ts --bundle --platform=node --outfile=dist/server.js",
    "start": "node dist/server.js",
    "db:push": "drizzle-kit push",
    "db:migrate": "drizzle-kit migrate"
  }
}
```

### 15.4 Post-Deployment

- [ ] Test live site (auth, payments, AI)
- [ ] Monitor error logs (Replit console)
- [ ] Set up uptime monitoring (optional: UptimeRobot)
- [ ] Configure custom domain (optional)
- [ ] Enable SSL (automatic on Replit)

---

## 16. Performance & Monitoring

### 16.1 Performance Targets

| Metric | Target | Current |
|--------|--------|---------|
| API Response Time (p95) | <200ms | TBD |
| Page Load Time (FCP) | <1.5s | TBD |
| AI Response Start (TTFB) | <1s | TBD |
| Database Query Time (p95) | <50ms | TBD |

### 16.2 Monitoring (Optional)

- **Error Tracking:** Sentry (optional)
- **Analytics:** Plausible or Fathom (privacy-focused)
- **Uptime:** UptimeRobot (free tier)
- **Logs:** Replit built-in console

### 16.3 Optimization Strategies

✅ Database indexes on frequently queried columns (`userId`, `sessionId`)
✅ TanStack Query caching (5min stale time)
✅ Lazy loading for large components
✅ Image optimization (Supabase CDN)
✅ Code splitting (Vite dynamic imports)

---

## 17. Success Metrics (KPIs)

### 17.1 Business Metrics

| Metric | Target (Month 1) | Target (Month 3) |
|--------|------------------|------------------|
| Signups | 100 | 500 |
| Free → Pro Conversion | 5% | 10% |
| Monthly Recurring Revenue (MRR) | $500 | $5,000 |
| Churn Rate | <10% | <5% |

### 17.2 Technical Metrics

| Metric | Target |
|--------|--------|
| API Uptime | 99.9% |
| AI Token Cost per User | <$0.50/month (Free), <$5/month (Pro) |
| Support Bot Resolution Rate | >70% (without human escalation) |
| Average Token Usage per Agent Session | 2,000 tokens |

### 17.3 User Engagement

- Daily Active Users (DAU)
- Weekly Active Users (WAU)
- Average AI Agent Sessions per User per Week
- Average Messages per Support Chat Session

---

## 18. Future Enhancements (Post-MVP)

**Phase 2 Features:**

- [ ] **Organizations/Teams (Multi-Tenancy)**
  - Invite team members
  - Role-based permissions (Owner, Admin, Member)
  - Shared subscriptions

- [ ] **API Access for End Users**
  - Generate API keys
  - REST API documentation
  - Usage-based billing (per API call)

- [ ] **Advanced AI Features**
  - Voice input/output (Whisper + TTS)
  - Image generation (DALL-E, Midjourney)
  - Document analysis (PDF uploads)
  - Custom fine-tuned models

- [ ] **Analytics Dashboard**
  - User growth charts (signups, churn)
  - Revenue analytics (MRR, LTV)
  - AI usage patterns (most used models, average cost)

- [ ] **Webhooks & Integrations**
  - Zapier integration
  - Slack notifications
  - Discord bot
  - Make.com scenarios

- [ ] **Mobile App (React Native or PWA)**

---

## Document History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 1.0 Final | 2025-10-31 | Initial comprehensive PRD | NoCodeReviews Team |

---

**End of Document**
