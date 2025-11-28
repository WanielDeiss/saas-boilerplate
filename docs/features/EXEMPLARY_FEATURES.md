# Exemplary SaaS Features

This document describes the frontend-only exemplary features included in the boilerplate to showcase UI patterns and common SaaS functionality.

## Overview

These features use **hardcoded mock data** and are **frontend-only** - no database tables or backend routes. They can be deleted individually without affecting the rest of the application.

## Purpose

- **Showcase UI Patterns**: Demonstrate shadcn/ui components and Radix UI primitives
- **Provide Examples**: Show how to build common SaaS features
- **Accelerate Development**: Give developers a starting point to customize

## Features Included

### Large Features (Complete Mini-SaaS Areas)

#### 1. CRM Dashboard (`/crm`)
**UI Patterns Demonstrated:**
- Table with sorting and filtering
- Search functionality
- Sheet (side panel) for details
- Avatar components
- Badge status indicators
- Stats cards

**Files:**
- `client/src/app/features/crm/Crm.tsx`
- `client/src/app/features/crm/components/ContactsTable.tsx`
- `client/src/app/features/crm/components/ContactDetailSheet.tsx`
- `client/src/app/features/crm/components/CrmStats.tsx`

**To Delete:**
```bash
rm -rf client/src/app/features/crm
# Remove route from client/src/app/App.tsx
# Remove nav link from DashboardLayout
```

---

#### 2. Project Board (`/projects`)
**UI Patterns Demonstrated:**
- Drag-and-drop Kanban board
- Task cards
- Dialog for details
- Date formatting
- Priority badges

**Dependencies:**
- `@dnd-kit/core`
- `@dnd-kit/sortable`
- `@dnd-kit/utilities`

**Files:**
- `client/src/app/features/projects/Projects.tsx`
- `client/src/app/features/projects/components/KanbanBoard.tsx`
- `client/src/app/features/projects/components/TaskCard.tsx`
- `client/src/app/features/projects/components/TaskDetailDialog.tsx`

**To Delete:**
```bash
rm -rf client/src/app/features/projects
npm uninstall @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
# Remove route from client/src/app/App.tsx
# Remove nav link from DashboardLayout
```

---

#### 3. Analytics Dashboard (`/analytics`)
**UI Patterns Demonstrated:**
- Charts (Area chart)
- KPI cards with trends
- Data table
- Date range selector

**Dependencies:**
- `recharts`

**Files:**
- `client/src/app/features/analytics/Analytics.tsx`
- `client/src/app/features/analytics/components/RevenueChart.tsx`
- `client/src/app/features/analytics/components/KpiCards.tsx`
- `client/src/app/features/analytics/components/DataTable.tsx`

**To Delete:**
```bash
rm -rf client/src/app/features/analytics
npm uninstall recharts
# Remove route from client/src/app/App.tsx
# Remove nav link from DashboardLayout
```

---

### Small Features (Focused UI Pattern Showcases)

#### 4. Content Calendar (`/calendar`)
**UI Patterns Demonstrated:**
- Calendar component
- Event popover
- Date selection
- Event badges

**Dependencies:**
- `date-fns` (for date formatting)

**Files:**
- `client/src/app/features/calendar/Calendar.tsx`

**To Delete:**
```bash
rm -rf client/src/app/features/calendar
# Remove route from client/src/app/App.tsx
# Remove nav link from DashboardLayout
```

---

#### 5. File Manager (`/files`)
**UI Patterns Demonstrated:**
- Grid/List view toggle
- File upload dropzone
- Context menu (dropdown)
- File type icons and badges

**Files:**
- `client/src/app/features/files/Files.tsx`

**To Delete:**
```bash
rm -rf client/src/app/features/files
# Remove route from client/src/app/App.tsx
# Remove nav link from DashboardLayout
```

---

#### 6. Notification Center (`/notifications`)
**UI Patterns Demonstrated:**
- Dropdown menu with notification bell
- Tabs for filtering
- Scroll area
- Notification badges
- Time formatting

**Files:**
- `client/src/app/features/notifications/Notifications.tsx`
- `client/src/shared/components/NotificationBell.tsx`

**To Delete:**
```bash
rm -rf client/src/app/features/notifications
rm client/src/shared/components/NotificationBell.tsx
# Remove route from client/src/app/App.tsx
# Remove nav link from DashboardLayout
# Remove NotificationBell from header if added
```

---

#### 7. Team Members (`/team`)
**UI Patterns Demonstrated:**
- Member cards grid
- Role selection (dropdown)
- Invite dialog
- Avatar groups
- Stats cards

**Files:**
- `client/src/app/features/team/Team.tsx`
- `client/src/app/features/team/components/InviteDialog.tsx`

**To Delete:**
```bash
rm -rf client/src/app/features/team
# Remove route from client/src/app/App.tsx
# Remove nav link from DashboardLayout
```

---

## Customization Guide

### Adapting Features for Your SaaS

1. **Replace Mock Data**: Replace hardcoded arrays with API calls
2. **Add Backend**: Create corresponding backend routes and database tables
3. **Customize UI**: Adjust colors, layouts, and components to match your brand
4. **Add Functionality**: Implement create/update/delete operations

### Example: Converting CRM to Real Feature

**Step 1: Add Database Schema**

Add to `shared/schema.ts`:

```typescript
import { pgTable, uuid, varchar, decimal, date, timestamp } from "drizzle-orm/pg-core";

export const contacts = pgTable("contacts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  company: varchar("company", { length: 255 }),
  status: varchar("status", { length: 50 }).notNull(),
  value: decimal("value", { precision: 10, scale: 2 }),
  lastContact: date("last_contact"),
  avatar: varchar("avatar", { length: 10 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
```

Run:
```bash
npm run db:push
```

**Step 2: Add Storage Methods**

Add to `server/shared/storage.ts`:

```typescript
interface IStorage {
  // ... existing methods
  getContactsByUserId(userId: string): Promise<Contact[]>;
  createContact(userId: string, data: InsertContact): Promise<Contact>;
  updateContact(id: string, data: Partial<InsertContact>): Promise<Contact>;
  deleteContact(id: string): Promise<void>;
}

class DatabaseStorage implements IStorage {
  // ... existing methods

  async getContactsByUserId(userId: string) {
    return this.db
      .select()
      .from(contacts)
      .where(eq(contacts.userId, userId));
  }

  async createContact(userId: string, data: InsertContact) {
    const [contact] = await this.db
      .insert(contacts)
      .values({ ...data, userId })
      .returning();
    return contact;
  }

  async updateContact(id: string, data: Partial<InsertContact>) {
    const [contact] = await this.db
      .update(contacts)
      .set(data)
      .where(eq(contacts.id, id))
      .returning();
    return contact;
  }

  async deleteContact(id: string) {
    await this.db.delete(contacts).where(eq(contacts.id, id));
  }
}
```

**Step 3: Create Backend Routes**

Create `server/features/contacts/contacts.routes.ts`:

```typescript
import { Router } from 'express';
import { authenticate } from '../../shared/middleware/auth';
import { validate } from '../../shared/middleware/validate';
import * as handlers from './contacts.handlers';
import * as schemas from './contacts.schema';

export const contactsRouter = Router();

contactsRouter.get('/', authenticate, handlers.getContacts);
contactsRouter.post('/', authenticate, validate(schemas.create), handlers.createContact);
contactsRouter.put('/:id', authenticate, validate(schemas.update), handlers.updateContact);
contactsRouter.delete('/:id', authenticate, handlers.deleteContact);
```

Create `server/features/contacts/contacts.handlers.ts`:

```typescript
import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { storage } from '../../shared/storage';

export async function getContacts(req: AuthRequest, res: Response) {
  const contacts = await storage.getContactsByUserId(req.userId);
  res.json(contacts);
}

export async function createContact(req: AuthRequest, res: Response) {
  const contact = await storage.createContact(req.userId, req.body);
  res.status(201).json(contact);
}

export async function updateContact(req: AuthRequest, res: Response) {
  const contact = await storage.updateContact(req.params.id, req.body);
  res.json(contact);
}

export async function deleteContact(req: AuthRequest, res: Response) {
  await storage.deleteContact(req.params.id);
  res.status(204).send();
}
```

Create `server/features/contacts/contacts.schema.ts`:

```typescript
import { z } from 'zod';

export const create = z.object({
  name: z.string().min(1).max(255),
  email: z.string().email().max(255),
  company: z.string().max(255).optional(),
  status: z.enum(['lead', 'customer', 'inactive']),
  value: z.number().optional(),
  lastContact: z.string().optional(),
  avatar: z.string().max(10).optional(),
});

export const update = create.partial();
```

Register in `server/routes.ts`:

```typescript
import { contactsRouter } from './features/contacts/contacts.routes';

app.use('/api/contacts', contactsRouter);
```

**Step 4: Replace Mock Data with API Calls**

Update `client/src/app/features/crm/Crm.tsx`:

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export default function Crm() {
  const queryClient = useQueryClient();

  // Replace MOCK_CONTACTS with API call
  const { data: contacts = [], isLoading } = useQuery({
    queryKey: ['contacts'],
    queryFn: async () => {
      const res = await fetch('/api/contacts', {
        credentials: 'include'
      });
      if (!res.ok) throw new Error('Failed to fetch contacts');
      return res.json();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/contacts/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (!res.ok) throw new Error('Failed to delete contact');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
    }
  });

  // ... rest of component
}
```

---

## UI Components Reference

All features use components from:
- `client/src/shared/components/ui/` (shadcn/ui)
- Radix UI primitives
- lucide-react icons

### Most Used Components

**Layout & Structure:**
- `Card`, `CardHeader`, `CardTitle`, `CardContent`, `CardDescription`, `CardFooter`
- `Separator`

**Data Display:**
- `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableCell`, `TableHead`
- `Badge`
- `Avatar`, `AvatarImage`, `AvatarFallback`

**Form Controls:**
- `Button`
- `Input`
- `Label`
- `Select`, `SelectTrigger`, `SelectContent`, `SelectItem`, `SelectValue`
- `Calendar`
- `Checkbox`

**Overlays:**
- `Dialog`, `DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`
- `Sheet`, `SheetTrigger`, `SheetContent`, `SheetHeader`, `SheetTitle`, `SheetDescription`
- `Popover`, `PopoverTrigger`, `PopoverContent`
- `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuSeparator`

**Navigation:**
- `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`

**Feedback:**
- `ScrollArea`
- `Progress`

### Component Documentation

For full component API documentation, see the individual component files in `client/src/shared/components/ui/`.

---

## Dark Mode Support

All features use semantic color tokens for automatic dark mode support:

**Background Colors:**
- `bg-background` - Main background
- `bg-card` - Card backgrounds
- `bg-accent` - Accent backgrounds
- `bg-muted` - Muted backgrounds
- `bg-popover` - Popover backgrounds

**Text Colors:**
- `text-foreground` - Primary text
- `text-muted-foreground` - Secondary text
- `text-card-foreground` - Text on cards
- `text-accent-foreground` - Text on accents

**Border Colors:**
- `border` - Default borders
- `border-input` - Input borders

**Interactive States:**
- `hover:bg-accent` - Hover states
- `hover:text-accent-foreground` - Hover text

**Status Colors:**
- `bg-destructive` / `text-destructive-foreground` - Errors and delete actions
- `bg-primary` / `text-primary-foreground` - Primary actions
- `bg-secondary` / `text-secondary-foreground` - Secondary actions

### Testing Dark Mode

Toggle dark mode by clicking the theme switcher in the header. All exemplary features should work seamlessly in both light and dark modes.

See `docs/DESIGN_SYSTEM.md` for complete color token documentation.

---

## Dependencies Added

```json
{
  "@dnd-kit/core": "^6.3.1",
  "@dnd-kit/sortable": "^10.0.0",
  "@dnd-kit/utilities": "^3.2.2",
  "recharts": "^2.15.4",
  "date-fns": "^3.6.0"
}
```

### Dependency Usage

**@dnd-kit/** - Used by:
- Projects feature (Kanban board drag-and-drop)

**recharts** - Used by:
- Analytics feature (Revenue charts)

**date-fns** - Used by:
- Calendar feature (Date formatting and manipulation)
- Analytics feature (Date range formatting)
- Multiple features for timestamp formatting

### To Remove All Feature-Specific Dependencies

```bash
npm uninstall @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities recharts
```

Note: `date-fns` is useful for many SaaS applications and is recommended to keep unless you're using a different date library.

---

## Feature Organization

All exemplary features follow the project's feature-first architecture:

### File Structure

**Small Features (1-2 components):**
```
feature-name/
└── FeatureName.tsx  # Page with inline components
```

**Medium Features (3-5 components):**
```
feature-name/
├── FeatureName.tsx  # Main page
└── components/      # Feature-specific components
    ├── Component1.tsx
    └── Component2.tsx
```

**Large Features (6+ components):**
```
feature-name/
├── FeatureName.tsx  # Main page
└── components/      # Feature-specific components
    ├── Component1.tsx
    ├── Component2.tsx
    ├── Component3.tsx
    └── Component4.tsx
```

### Mock Data Location

All mock data is defined **inline at the top of the main feature file**, not in separate files:

```typescript
// ✅ Correct: Mock data in main feature file
// client/src/app/features/crm/Crm.tsx
const MOCK_CONTACTS: Contact[] = [
  { id: "1", name: "John Doe", ... },
  // ...
];

export default function Crm() {
  // Component logic using MOCK_CONTACTS
}
```

This makes features easy to delete and understand at a glance.

---

## Deletion Checklist

When removing an exemplary feature, follow these steps:

1. **Delete feature folder:**
   ```bash
   rm -rf client/src/app/features/[feature-name]
   ```

2. **Remove route from `client/src/app/App.tsx`:**
   ```typescript
   // Remove line like:
   <Route path="/feature-name" component={lazy(() => import('./features/feature-name/FeatureName'))} />
   ```

3. **Remove nav link from `client/src/shared/components/layouts/DashboardLayout.tsx`:**
   ```typescript
   // Remove nav item from navItems array
   ```

4. **Uninstall dependencies (if applicable):**
   ```bash
   # For Projects:
   npm uninstall @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities

   # For Analytics:
   npm uninstall recharts
   ```

5. **Remove shared components (if applicable):**
   ```bash
   # For Notifications:
   rm client/src/shared/components/NotificationBell.tsx
   # And remove from header if added
   ```

6. **Run type check:**
   ```bash
   npm run check
   ```

7. **Test the application:**
   ```bash
   npm run dev
   ```

---

## Questions?

- **Architecture**: See `docs/ARCHITECTURE.md`
- **Adding Features**: See `docs/CONTRIBUTING.md`
- **Design System**: See `docs/DESIGN_SYSTEM.md`
- **Design Patterns**: See `docs/DESIGN_PATTERNS.md`

---

## Summary

These 7 exemplary features demonstrate:
- **3 Large Features**: CRM, Projects, Analytics (multi-component features)
- **4 Small Features**: Calendar, Files, Notifications, Team (focused UI showcases)
- **20+ UI Patterns**: Tables, forms, charts, dialogs, sheets, drag-and-drop, etc.
- **All shadcn/ui Components**: Complete showcase of available UI primitives
- **Dark Mode**: Full support using semantic tokens
- **Easy Deletion**: Self-contained features with clear removal instructions

Use these as references when building your own features, or customize them to fit your SaaS needs.
