# Demo Features Guide

This boilerplate includes **demo features** that showcase integration patterns for common SaaS functionality. These features are **UI-complete with mock data** but require backend implementation for production use.

## Purpose of Demo Features

Demo features serve as **reference implementations** that demonstrate:
- ✅ UI/UX patterns and component architecture
- ✅ State management approaches
- ✅ Integration patterns (API calls, webhooks, third-party services)
- ✅ Data modeling examples

**They are NOT:** Fully functional production features (backend is minimal/mock).

---

## Demo Features Overview

### 🤖 AI Agent Dashboard

**Location:** `client/src/app/features/agent/`

**What's Implemented:**
- Chat interface with streaming response simulation
- Multi-provider selection (OpenAI, Anthropic, Google)
- Model selection dropdowns
- Message history UI

**What You Need to Add:**
```typescript
// server/features/ai/ai.routes.ts
POST /api/ai/chat
  - Accept: { provider, model, messages }
  - Return: Streaming response

// server/features/ai/ai.service.ts
- Integrate OpenAI SDK
- Integrate Anthropic SDK
- Integrate Google AI SDK
- Token counting & usage tracking
```

**Database Schema Needed:**
```sql
CREATE TABLE ai_sessions (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  provider TEXT,
  model TEXT,
  created_at TIMESTAMP
);

CREATE TABLE ai_messages (
  id UUID PRIMARY KEY,
  session_id UUID REFERENCES ai_sessions(id),
  role TEXT, -- 'user' or 'assistant'
  content TEXT,
  tokens INT,
  created_at TIMESTAMP
);
```

---

### 💬 Support Chat Widget

**Location:** `client/src/app/features/dashboard/components/SupportChatWidget.tsx`

**What's Implemented:**
- Chat bubble UI on dashboard
- Quick question buttons
- Message history display
- Mock AI responses

**What You Need to Add:**
```typescript
// server/features/support-chat/support-chat.routes.ts
POST /api/support-chat/message
  - Accept: { message }
  - Use RAG pattern (Retrieval-Augmented Generation)
  - Return: AI response based on knowledge base

// Knowledge Base Integration
- Use Pinecone/Weaviate/Supabase vector DB
- Embed knowledge base articles
- Retrieve relevant context for user questions
```

**Example RAG Implementation:**
1. Embed user question
2. Query vector DB for top 3 relevant articles
3. Inject articles as context to AI prompt
4. Return AI response

---

### 📋 Kanban Board / Projects

**Location:** `client/src/app/features/projects/`

**What's Implemented:**
- Drag-and-drop task board (dnd-kit)
- Multiple views (Kanban, List, Timeline, Calendar)
- Task detail modal
- Mock task data

**What You Need to Add:**
```typescript
// server/features/projects/projects.routes.ts
GET    /api/projects
POST   /api/projects
PATCH  /api/projects/:id
DELETE /api/projects/:id

GET    /api/tasks
POST   /api/tasks
PATCH  /api/tasks/:id  -- Update status, assignee, etc.
DELETE /api/tasks/:id
```

**Database Schema:**
```sql
CREATE TABLE projects (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  name TEXT,
  description TEXT,
  created_at TIMESTAMP
);

CREATE TABLE tasks (
  id UUID PRIMARY KEY,
  project_id UUID REFERENCES projects(id),
  title TEXT,
  description TEXT,
  status TEXT, -- 'todo', 'in-progress', 'review', 'done'
  priority TEXT, -- 'low', 'medium', 'high'
  assignee_id UUID REFERENCES users(id),
  due_date TIMESTAMP,
  created_at TIMESTAMP
);
```

---

### 👥 CRM Module

**Location:** `client/src/app/features/crm/`

**What's Implemented:**
- Contact table with search/filter
- Contact detail sheet
- Pipeline visualization (Kanban-style)
- Deal tracking UI

**What You Need to Add:**
- Backend CRUD for contacts, companies, deals
- Pipeline stage management
- Activity logging
- Email integration (optional)

---

### 📊 Analytics Dashboard

**Location:** `client/src/app/features/analytics/`

**What's Implemented:**
- KPI cards
- Revenue charts (Recharts)
- Data table with export

**What You Need to Add:**
- Real metrics calculation from database
- Time range filtering
- Export to CSV/Excel backend

---

### 📅 Calendar

**Location:** `client/src/app/features/calendar/`

**What's Implemented:**
- Calendar grid view
- Event creation modal
- Event list view

**What You Need to Add:**
- Backend event CRUD
- Recurring events logic
- Calendar sync (Google Calendar API)

---

### 📁 File Manager

**Location:** `client/src/app/features/files/`

**What's Implemented:**
- File/folder tree view
- Upload UI (drag-and-drop)
- Sharing modal

**What You Need to Add:**
```typescript
// server/features/files/files.routes.ts
POST   /api/files/upload
GET    /api/files/:id/download
DELETE /api/files/:id
POST   /api/files/:id/share

// Storage Integration
- Use AWS S3 / Google Cloud Storage / Supabase Storage
- Generate signed URLs for downloads
- Implement file permissions
```

---

### 💰 Expenses Tracker

**Location:** `client/src/app/features/expenses/`

**What's Implemented:**
- Trip management UI
- Expense entry forms
- Settlement calculation display

**What You Need to Add:**
- Backend expense CRUD
- Settlement algorithm (split expenses fairly)
- Receipt OCR (optional - Tesseract.js)

---

### 📚 Knowledge Base

**Location:** `client/src/app/features/knowledge-base/`

**What's Implemented:**
- Article list with categories
- Rich text editor UI
- Article preview

**What You Need to Add:**
- Backend article CRUD
- Category management
- Full-text search
- Article versioning (optional)

---

## How to Use Demo Features

### Option 1: Adapt for Your Use Case

**Example: Convert CRM to Customer Support Tickets**
1. Keep the UI structure (table + detail view)
2. Change data model from "contacts" to "tickets"
3. Add backend routes for ticket CRUD
4. Modify table columns to show ticket-specific fields

### Option 2: Remove Unused Features

If you don't need a demo feature:
1. Delete the feature folder: `client/src/app/features/[feature]/`
2. Remove navigation links from `client/src/shared/components/layouts/DashboardLayout.tsx`
3. Remove routes from `client/src/app/App.tsx`

### Option 3: Fully Implement

Follow the "What You Need to Add" sections above to complete the backend.

---

## General Backend Pattern

For any demo feature, follow this pattern:

```typescript
// 1. Define Zod schemas
// server/features/[feature]/[feature].schema.ts
export const createItemSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
});

// 2. Create storage methods
// server/shared/storage.ts
interface IStorage {
  createItem(data: CreateItem): Promise<Item>;
  getItems(userId: string): Promise<Item[]>;
  // ...
}

// 3. Create routes
// server/features/[feature]/[feature].routes.ts
import { authenticate } from '../../shared/middleware/auth';
import { validate } from '../../shared/middleware/validate';

router.post('/', authenticate, validate(schemas.create), handlers.create);

// 4. Register in server/routes.ts
import { itemRouter } from './features/[feature]/[feature].routes';
app.use('/api/items', itemRouter);
```

---

## FAQ

**Q: Are demo features production-ready?**
A: No. UI is complete, but backend is minimal/mock. You must add database integration and API routes.

**Q: Can I sell this boilerplate with demo features included?**
A: Yes (MIT License), but clearly document that demo features require backend implementation.

**Q: Should I keep or remove demo features?**
A: **Keep** if they match your product vision (adapt them). **Remove** if they don't fit your use case.

**Q: Do demo features affect performance?**
A: No. They use mock data and don't make backend calls. Remove unused features to reduce bundle size.

---

## Next Steps

1. **Decide** which demo features you want to keep/adapt/remove
2. **Implement** backend for features you keep (follow patterns above)
3. **Test** with real data
4. **Remove** demo headers from code once features are production-ready

For implementation help, see:
- [Contributing Guide](CONTRIBUTING.md)
- [Architecture Overview](ARCHITECTURE.md)
