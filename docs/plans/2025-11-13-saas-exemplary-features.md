# SaaS Exemplary Features Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add 7 frontend-only exemplary SaaS features (2-3 large, 3-4 small) with mock data to showcase UI patterns from shadcn/ui without backend database dependencies.

**Architecture:** Frontend-only features with hardcoded mock data in components. Each feature is self-contained in `/client/src/app/features/[feature]/` and can be deleted independently without affecting other parts of the application. Uses existing shadcn/ui components, Radix UI primitives, and semantic color tokens for dark mode support.

**Tech Stack:** React, TypeScript, Tailwind CSS, shadcn/ui, Radix UI, lucide-react icons, @dnd-kit (for drag-and-drop), recharts (for charts)

---

## Overview of Features

### Large Features (Complete Mini-SaaS Areas)
1. **CRM Dashboard** - Contact management with table, filtering, detail views
2. **Project Board** - Kanban board with drag-and-drop
3. **Analytics Dashboard** - Charts, KPIs, data visualization

### Small Features (Focused UI Pattern Showcases)
4. **Content Calendar** - Calendar view for content planning
5. **File Manager** - File grid/list with upload dropzone
6. **Notification Center** - Bell icon with dropdown notifications
7. **Team Members** - Team grid with invite dialog

---

## Task 1: Install Required Dependencies

**Files:**
- Modify: `package.json`

**Step 1: Install dnd-kit for drag-and-drop**

Run:
```bash
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
```

Expected: Dependencies added to package.json

**Step 2: Install recharts for data visualization**

Run:
```bash
npm install recharts
```

Expected: Recharts added to package.json

**Step 3: Install date-fns for date formatting**

Run:
```bash
npm install date-fns
```

Expected: date-fns added to package.json

**Step 4: Verify installation**

Run:
```bash
npm install
```

Expected: All dependencies installed successfully

**Step 5: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: add dependencies for exemplary features (dnd-kit, recharts, date-fns)"
```

---

## Task 2: Create CRM Dashboard Feature (Large Feature #1)

**Files:**
- Create: `client/src/app/features/crm/Crm.tsx`
- Create: `client/src/app/features/crm/components/ContactsTable.tsx`
- Create: `client/src/app/features/crm/components/ContactDetailSheet.tsx`
- Create: `client/src/app/features/crm/components/CrmStats.tsx`

**Step 1: Create CRM main page**

Create `client/src/app/features/crm/Crm.tsx`:

```tsx
import { useState } from "react";
import { ContactsTable } from "./components/ContactsTable";
import { ContactDetailSheet } from "./components/ContactDetailSheet";
import { CrmStats } from "./components/CrmStats";

export interface Contact {
  id: string;
  name: string;
  email: string;
  company: string;
  status: "lead" | "customer" | "inactive";
  value: number;
  lastContact: string;
  avatar: string;
}

// Mock data - hardcoded for demonstration
const MOCK_CONTACTS: Contact[] = [
  {
    id: "1",
    name: "Sarah Johnson",
    email: "sarah.j@acmecorp.com",
    company: "Acme Corp",
    status: "customer",
    value: 15000,
    lastContact: "2025-11-10",
    avatar: "SJ"
  },
  {
    id: "2",
    name: "Michael Chen",
    email: "mchen@techstart.io",
    company: "TechStart",
    status: "lead",
    value: 8500,
    lastContact: "2025-11-08",
    avatar: "MC"
  },
  {
    id: "3",
    name: "Emily Rodriguez",
    email: "e.rodriguez@innovate.co",
    company: "Innovate Co",
    status: "customer",
    value: 25000,
    lastContact: "2025-11-12",
    avatar: "ER"
  },
  {
    id: "4",
    name: "David Kim",
    email: "dkim@startupxyz.com",
    company: "Startup XYZ",
    status: "inactive",
    value: 3000,
    lastContact: "2025-10-15",
    avatar: "DK"
  },
  {
    id: "5",
    name: "Lisa Anderson",
    email: "lisa@globaltech.com",
    company: "GlobalTech",
    status: "lead",
    value: 12000,
    lastContact: "2025-11-11",
    avatar: "LA"
  }
];

export default function Crm() {
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  return (
    <>
      <div className="mb-6">
        <h1 className="text-3xl font-semibold mb-2">CRM Dashboard</h1>
        <p className="text-muted-foreground">
          Manage your customer relationships and track sales pipeline
        </p>
      </div>

      <div className="space-y-6">
        <CrmStats contacts={MOCK_CONTACTS} />
        <ContactsTable
          contacts={MOCK_CONTACTS}
          onSelectContact={setSelectedContact}
        />
      </div>

      <ContactDetailSheet
        contact={selectedContact}
        open={!!selectedContact}
        onClose={() => setSelectedContact(null)}
      />
    </>
  );
}
```

**Step 2: Create CRM stats cards**

Create `client/src/app/features/crm/components/CrmStats.tsx`:

```tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Users, DollarSign, TrendingUp } from "lucide-react";
import type { Contact } from "../Crm";

interface CrmStatsProps {
  contacts: Contact[];
}

export function CrmStats({ contacts }: CrmStatsProps) {
  const totalCustomers = contacts.filter(c => c.status === "customer").length;
  const totalLeads = contacts.filter(c => c.status === "lead").length;
  const totalValue = contacts.reduce((sum, c) => sum + c.value, 0);

  const stats = [
    {
      title: "Total Contacts",
      value: contacts.length,
      icon: Users,
      description: `${totalCustomers} customers, ${totalLeads} leads`
    },
    {
      title: "Pipeline Value",
      value: `$${(totalValue / 1000).toFixed(1)}k`,
      icon: DollarSign,
      description: "Total potential revenue"
    },
    {
      title: "Conversion Rate",
      value: `${Math.round((totalCustomers / contacts.length) * 100)}%`,
      icon: TrendingUp,
      description: "Leads to customers"
    }
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
```

**Step 3: Create contacts table component**

Create `client/src/app/features/crm/components/ContactsTable.tsx`:

```tsx
import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Search, ArrowUpDown } from "lucide-react";
import type { Contact } from "../Crm";

interface ContactsTableProps {
  contacts: Contact[];
  onSelectContact: (contact: Contact) => void;
}

export function ContactsTable({ contacts, onSelectContact }: ContactsTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<keyof Contact>("name");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Filter contacts
  const filteredContacts = contacts.filter(contact =>
    contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Sort contacts
  const sortedContacts = [...filteredContacts].sort((a, b) => {
    const aVal = a[sortField];
    const bVal = b[sortField];

    if (typeof aVal === "string" && typeof bVal === "string") {
      return sortDirection === "asc"
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }

    if (typeof aVal === "number" && typeof bVal === "number") {
      return sortDirection === "asc" ? aVal - bVal : bVal - aVal;
    }

    return 0;
  });

  const handleSort = (field: keyof Contact) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const getStatusVariant = (status: Contact["status"]) => {
    switch (status) {
      case "customer": return "default";
      case "lead": return "secondary";
      case "inactive": return "outline";
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search contacts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Contact</TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("company")}
                  className="-ml-3"
                >
                  Company
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("status")}
                  className="-ml-3"
                >
                  Status
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("value")}
                  className="-ml-3"
                >
                  Value
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>Last Contact</TableHead>
              <TableHead className="w-[100px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedContacts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No contacts found
                </TableCell>
              </TableRow>
            ) : (
              sortedContacts.map((contact) => (
                <TableRow key={contact.id} className="hover:bg-accent cursor-pointer">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">
                          {contact.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{contact.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {contact.email}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{contact.company}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusVariant(contact.status)}>
                      {contact.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    ${contact.value.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(contact.lastContact).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onSelectContact(contact)}
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
```

**Step 4: Create contact detail sheet**

Create `client/src/app/features/crm/components/ContactDetailSheet.tsx`:

```tsx
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Separator } from "@/shared/components/ui/separator";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Mail, Building2, DollarSign, Calendar, Phone, MapPin } from "lucide-react";
import type { Contact } from "../Crm";

interface ContactDetailSheetProps {
  contact: Contact | null;
  open: boolean;
  onClose: () => void;
}

export function ContactDetailSheet({ contact, open, onClose }: ContactDetailSheetProps) {
  if (!contact) return null;

  const getStatusVariant = (status: Contact["status"]) => {
    switch (status) {
      case "customer": return "default";
      case "lead": return "secondary";
      case "inactive": return "outline";
    }
  };

  // Mock activity timeline
  const activities = [
    { date: "2025-11-12", action: "Email sent", description: "Follow-up on proposal" },
    { date: "2025-11-08", action: "Meeting scheduled", description: "Product demo" },
    { date: "2025-11-01", action: "Call completed", description: "Initial consultation" },
  ];

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="text-lg">
                {contact.avatar}
              </AvatarFallback>
            </Avatar>
            <div>
              <SheetTitle>{contact.name}</SheetTitle>
              <SheetDescription>{contact.company}</SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Status Badge */}
          <div>
            <Badge variant={getStatusVariant(contact.status)} className="capitalize">
              {contact.status}
            </Badge>
          </div>

          {/* Contact Information */}
          <div className="space-y-3">
            <h3 className="font-semibold">Contact Information</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="h-4 w-4" />
                <span>{contact.email}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Building2 className="h-4 w-4" />
                <span>{contact.company}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="h-4 w-4" />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>San Francisco, CA</span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Deal Information */}
          <div className="space-y-3">
            <h3 className="font-semibold">Deal Information</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Potential Value</span>
                <span className="font-medium">${contact.value.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Last Contact</span>
                <span className="font-medium">
                  {new Date(contact.lastContact).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Next Follow-up</span>
                <span className="font-medium">Nov 15, 2025</span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Activity Timeline */}
          <div className="space-y-3">
            <h3 className="font-semibold">Recent Activity</h3>
            <div className="space-y-4">
              {activities.map((activity, index) => (
                <div key={index} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                    {index < activities.length - 1 && (
                      <div className="w-px h-full bg-border mt-1" />
                    )}
                  </div>
                  <div className="flex-1 pb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-3 w-3 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        {new Date(activity.date).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="font-medium text-sm mt-1">{activity.action}</p>
                    <p className="text-sm text-muted-foreground">{activity.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-4">
            <Button className="flex-1">Send Email</Button>
            <Button variant="outline" className="flex-1">Schedule Call</Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
```

**Step 5: Commit**

```bash
git add client/src/app/features/crm/
git commit -m "feat(crm): add CRM dashboard with contacts table, stats, and detail view"
```

---

## Task 3: Add CRM Route to App

**Files:**
- Modify: `client/src/app/App.tsx`

**Step 1: Import CRM component**

Add import at top of `client/src/app/App.tsx`:

```tsx
import Crm from "./features/crm/Crm";
```

**Step 2: Add CRM route**

Add route in the authenticated routes section (after existing routes):

```tsx
<Route path="/crm" component={Crm} />
```

**Step 3: Verify route works**

Run:
```bash
npm run dev
```

Expected: Navigate to `/crm` shows CRM dashboard

**Step 4: Commit**

```bash
git add client/src/app/App.tsx
git commit -m "feat(crm): add /crm route to app"
```

---

## Task 4: Create Project Board Feature (Large Feature #2)

**Files:**
- Create: `client/src/app/features/projects/Projects.tsx`
- Create: `client/src/app/features/projects/components/KanbanBoard.tsx`
- Create: `client/src/app/features/projects/components/TaskCard.tsx`
- Create: `client/src/app/features/projects/components/TaskDetailDialog.tsx`

**Step 1: Create Projects main page**

Create `client/src/app/features/projects/Projects.tsx`:

```tsx
import { useState } from "react";
import { KanbanBoard } from "./components/KanbanBoard";
import { TaskDetailDialog } from "./components/TaskDetailDialog";

export interface Task {
  id: string;
  title: string;
  description: string;
  status: "todo" | "in-progress" | "review" | "done";
  priority: "low" | "medium" | "high";
  assignee: string;
  dueDate: string;
  tags: string[];
}

// Mock data - hardcoded for demonstration
export const MOCK_TASKS: Task[] = [
  {
    id: "1",
    title: "Design new landing page",
    description: "Create mockups for the new homepage redesign",
    status: "in-progress",
    priority: "high",
    assignee: "Sarah J.",
    dueDate: "2025-11-15",
    tags: ["design", "ui"]
  },
  {
    id: "2",
    title: "Implement authentication",
    description: "Add OAuth integration with Google and GitHub",
    status: "todo",
    priority: "high",
    assignee: "Michael C.",
    dueDate: "2025-11-20",
    tags: ["backend", "security"]
  },
  {
    id: "3",
    title: "Write API documentation",
    description: "Document all REST endpoints with examples",
    status: "review",
    priority: "medium",
    assignee: "Emily R.",
    dueDate: "2025-11-12",
    tags: ["docs"]
  },
  {
    id: "4",
    title: "Fix mobile navigation bug",
    description: "Hamburger menu not closing on iOS devices",
    status: "in-progress",
    priority: "high",
    assignee: "David K.",
    dueDate: "2025-11-14",
    tags: ["bug", "mobile"]
  },
  {
    id: "5",
    title: "Database migration script",
    description: "Create migration for new user preferences table",
    status: "done",
    priority: "medium",
    assignee: "Lisa A.",
    dueDate: "2025-11-10",
    tags: ["database"]
  },
  {
    id: "6",
    title: "Performance optimization",
    description: "Optimize image loading and lazy loading",
    status: "todo",
    priority: "low",
    assignee: "Sarah J.",
    dueDate: "2025-11-25",
    tags: ["performance"]
  }
];

export default function Projects() {
  const [tasks, setTasks] = useState<Task[]>(MOCK_TASKS);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const handleTaskMove = (taskId: string, newStatus: Task["status"]) => {
    setTasks(tasks.map(task =>
      task.id === taskId ? { ...task, status: newStatus } : task
    ));
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-3xl font-semibold mb-2">Project Board</h1>
        <p className="text-muted-foreground">
          Manage tasks and track project progress with drag-and-drop
        </p>
      </div>

      <KanbanBoard
        tasks={tasks}
        onTaskMove={handleTaskMove}
        onTaskClick={setSelectedTask}
      />

      <TaskDetailDialog
        task={selectedTask}
        open={!!selectedTask}
        onClose={() => setSelectedTask(null)}
      />
    </>
  );
}
```

**Step 2: Create Kanban board component**

Create `client/src/app/features/projects/components/KanbanBoard.tsx`:

```tsx
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { TaskCard } from "./TaskCard";
import type { Task } from "../Projects";

interface KanbanBoardProps {
  tasks: Task[];
  onTaskMove: (taskId: string, newStatus: Task["status"]) => void;
  onTaskClick: (task: Task) => void;
}

const COLUMNS: { id: Task["status"]; title: string }[] = [
  { id: "todo", title: "To Do" },
  { id: "in-progress", title: "In Progress" },
  { id: "review", title: "Review" },
  { id: "done", title: "Done" }
];

export function KanbanBoard({ tasks, onTaskMove, onTaskClick }: KanbanBoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find(t => t.id === event.active.id);
    if (task) {
      setActiveTask(task);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const taskId = active.id as string;
      const newStatus = over.id as Task["status"];
      onTaskMove(taskId, newStatus);
    }

    setActiveTask(null);
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="grid gap-4 md:grid-cols-4">
        {COLUMNS.map((column) => {
          const columnTasks = tasks.filter(task => task.status === column.id);

          return (
            <Card key={column.id} className="flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-semibold">
                    {column.title}
                  </CardTitle>
                  <Badge variant="secondary" className="text-xs">
                    {columnTasks.length}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-1 space-y-2">
                {columnTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onClick={() => onTaskClick(task)}
                  />
                ))}
                {columnTasks.length === 0 && (
                  <div className="text-center py-8 text-sm text-muted-foreground">
                    No tasks
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <DragOverlay>
        {activeTask ? (
          <div className="opacity-50">
            <TaskCard task={activeTask} onClick={() => {}} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
```

**Step 3: Create task card component**

Create `client/src/app/features/projects/components/TaskCard.tsx`:

```tsx
import { useDraggable } from "@dnd-kit/core";
import { Card, CardContent, CardHeader } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Calendar, GripVertical } from "lucide-react";
import type { Task } from "../Projects";

interface TaskCardProps {
  task: Task;
  onClick: () => void;
}

export function TaskCard({ task, onClick }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  const getPriorityColor = (priority: Task["priority"]) => {
    switch (priority) {
      case "high": return "destructive";
      case "medium": return "secondary";
      case "low": return "outline";
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={isDragging ? "opacity-50" : ""}
    >
      <Card
        className="cursor-pointer hover:shadow-md transition-shadow"
        onClick={onClick}
      >
        <CardHeader className="p-3 pb-2">
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-medium text-sm leading-tight flex-1">
              {task.title}
            </h4>
            <button
              {...listeners}
              {...attributes}
              className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground"
              onClick={(e) => e.stopPropagation()}
            >
              <GripVertical className="h-4 w-4" />
            </button>
          </div>
        </CardHeader>
        <CardContent className="p-3 pt-0 space-y-2">
          <p className="text-xs text-muted-foreground line-clamp-2">
            {task.description}
          </p>

          <div className="flex flex-wrap gap-1">
            {task.tags.map((tag) => (
              <Badge key={tag} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>

          <div className="flex items-center justify-between pt-1">
            <Badge variant={getPriorityColor(task.priority)} className="text-xs capitalize">
              {task.priority}
            </Badge>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                <span>{new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
              </div>
              <Avatar className="h-6 w-6">
                <AvatarFallback className="text-[10px]">
                  {task.assignee.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
```

**Step 4: Create task detail dialog**

Create `client/src/app/features/projects/components/TaskDetailDialog.tsx`:

```tsx
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Separator } from "@/shared/components/ui/separator";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Calendar, Flag, User, Tag } from "lucide-react";
import type { Task } from "../Projects";

interface TaskDetailDialogProps {
  task: Task | null;
  open: boolean;
  onClose: () => void;
}

export function TaskDetailDialog({ task, open, onClose }: TaskDetailDialogProps) {
  if (!task) return null;

  const getPriorityColor = (priority: Task["priority"]) => {
    switch (priority) {
      case "high": return "destructive";
      case "medium": return "secondary";
      case "low": return "outline";
    }
  };

  const getStatusColor = (status: Task["status"]) => {
    switch (status) {
      case "done": return "default";
      case "in-progress": return "secondary";
      default: return "outline";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{task.title}</DialogTitle>
          <DialogDescription>
            Task details and activity
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Status and Priority */}
          <div className="flex gap-2">
            <Badge variant={getStatusColor(task.status)} className="capitalize">
              {task.status.replace('-', ' ')}
            </Badge>
            <Badge variant={getPriorityColor(task.priority)} className="capitalize">
              {task.priority} priority
            </Badge>
          </div>

          {/* Description */}
          <div>
            <h4 className="font-semibold mb-2">Description</h4>
            <p className="text-sm text-muted-foreground">{task.description}</p>
          </div>

          <Separator />

          {/* Task Details */}
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Assignee:</span>
              <div className="flex items-center gap-2">
                <Avatar className="h-6 w-6">
                  <AvatarFallback className="text-xs">
                    {task.assignee.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <span className="font-medium">{task.assignee}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Due date:</span>
              <span className="font-medium">
                {new Date(task.dueDate).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </span>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <Flag className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Priority:</span>
              <span className="font-medium capitalize">{task.priority}</span>
            </div>

            <div className="flex items-start gap-3 text-sm">
              <Tag className="h-4 w-4 text-muted-foreground mt-0.5" />
              <span className="text-muted-foreground">Tags:</span>
              <div className="flex flex-wrap gap-1">
                {task.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <Separator />

          {/* Actions */}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button>Edit Task</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
```

**Step 5: Commit**

```bash
git add client/src/app/features/projects/
git commit -m "feat(projects): add project board with drag-and-drop kanban"
```

---

## Task 5: Add Projects Route to App

**Files:**
- Modify: `client/src/app/App.tsx`

**Step 1: Import Projects component**

Add import:

```tsx
import Projects from "./features/projects/Projects";
```

**Step 2: Add route**

```tsx
<Route path="/projects" component={Projects} />
```

**Step 3: Commit**

```bash
git add client/src/app/App.tsx
git commit -m "feat(projects): add /projects route to app"
```

---

## Task 6: Create Analytics Dashboard Feature (Large Feature #3)

**Files:**
- Create: `client/src/app/features/analytics/Analytics.tsx`
- Create: `client/src/app/features/analytics/components/RevenueChart.tsx`
- Create: `client/src/app/features/analytics/components/KpiCards.tsx`
- Create: `client/src/app/features/analytics/components/DataTable.tsx`

**Step 1: Create Analytics main page**

Create `client/src/app/features/analytics/Analytics.tsx`:

```tsx
import { useState } from "react";
import { KpiCards } from "./components/KpiCards";
import { RevenueChart } from "./components/RevenueChart";
import { DataTable } from "./components/DataTable";
import { Button } from "@/shared/components/ui/button";
import { Calendar } from "lucide-react";

export interface AnalyticsData {
  revenue: { month: string; value: number }[];
  kpis: {
    totalRevenue: number;
    growth: number;
    customers: number;
    churnRate: number;
  };
  topProducts: {
    id: string;
    name: string;
    revenue: number;
    sales: number;
    growth: number;
  }[];
}

// Mock data - hardcoded for demonstration
const MOCK_ANALYTICS: AnalyticsData = {
  revenue: [
    { month: "Jan", value: 45000 },
    { month: "Feb", value: 52000 },
    { month: "Mar", value: 48000 },
    { month: "Apr", value: 61000 },
    { month: "May", value: 55000 },
    { month: "Jun", value: 67000 },
    { month: "Jul", value: 72000 },
    { month: "Aug", value: 68000 },
    { month: "Sep", value: 75000 },
    { month: "Oct", value: 82000 },
    { month: "Nov", value: 79000 },
    { month: "Dec", value: 88000 },
  ],
  kpis: {
    totalRevenue: 792000,
    growth: 24.5,
    customers: 1234,
    churnRate: 2.8,
  },
  topProducts: [
    { id: "1", name: "Pro Plan", revenue: 156000, sales: 520, growth: 18.2 },
    { id: "2", name: "Enterprise Plan", revenue: 324000, sales: 108, growth: 32.1 },
    { id: "3", name: "Starter Plan", revenue: 78000, sales: 1560, growth: 12.5 },
    { id: "4", name: "Add-ons", revenue: 124000, sales: 2480, growth: 45.3 },
    { id: "5", name: "Consulting", revenue: 110000, sales: 22, growth: -5.2 },
  ],
};

export default function Analytics() {
  const [data] = useState<AnalyticsData>(MOCK_ANALYTICS);
  const [dateRange, setDateRange] = useState("Last 12 months");

  return (
    <>
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold mb-2">Analytics Dashboard</h1>
            <p className="text-muted-foreground">
              Track revenue, growth, and key performance indicators
            </p>
          </div>
          <Button variant="outline" className="gap-2">
            <Calendar className="h-4 w-4" />
            {dateRange}
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        <KpiCards kpis={data.kpis} />
        <RevenueChart data={data.revenue} />
        <DataTable products={data.topProducts} />
      </div>
    </>
  );
}
```

**Step 2: Create KPI cards component**

Create `client/src/app/features/analytics/components/KpiCards.tsx`:

```tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { DollarSign, TrendingUp, Users, TrendingDown } from "lucide-react";
import type { AnalyticsData } from "../Analytics";

interface KpiCardsProps {
  kpis: AnalyticsData["kpis"];
}

export function KpiCards({ kpis }: KpiCardsProps) {
  const cards = [
    {
      title: "Total Revenue",
      value: `$${(kpis.totalRevenue / 1000).toFixed(0)}k`,
      change: `+${kpis.growth}%`,
      trend: "up" as const,
      icon: DollarSign,
      description: "vs. last year"
    },
    {
      title: "Revenue Growth",
      value: `${kpis.growth}%`,
      change: "+2.1%",
      trend: "up" as const,
      icon: TrendingUp,
      description: "month over month"
    },
    {
      title: "Total Customers",
      value: kpis.customers.toLocaleString(),
      change: "+12.3%",
      trend: "up" as const,
      icon: Users,
      description: "vs. last month"
    },
    {
      title: "Churn Rate",
      value: `${kpis.churnRate}%`,
      change: "-0.4%",
      trend: "down" as const,
      icon: TrendingDown,
      description: "vs. last month"
    }
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const isPositive = card.trend === "up";

        return (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {card.title}
              </CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <div className="flex items-center gap-2 mt-1">
                <Badge
                  variant={isPositive ? "default" : "secondary"}
                  className="text-xs"
                >
                  {card.change}
                </Badge>
                <p className="text-xs text-muted-foreground">
                  {card.description}
                </p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
```

**Step 3: Create revenue chart component**

Create `client/src/app/features/analytics/components/RevenueChart.tsx`:

```tsx
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/shared/components/ui/card";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { AnalyticsData } from "../Analytics";

interface RevenueChartProps {
  data: AnalyticsData["revenue"];
}

export function RevenueChart({ data }: RevenueChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenue Overview</CardTitle>
        <CardDescription>Monthly revenue for the past year</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="month"
                className="text-xs"
                tick={{ fill: "hsl(var(--muted-foreground))" }}
              />
              <YAxis
                className="text-xs"
                tick={{ fill: "hsl(var(--muted-foreground))" }}
                tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--popover))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "0.5rem",
                }}
                labelStyle={{ color: "hsl(var(--foreground))" }}
                formatter={(value: number) => [`$${value.toLocaleString()}`, "Revenue"]}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorRevenue)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
```

**Step 4: Create data table component**

Create `client/src/app/features/analytics/components/DataTable.tsx`:

```tsx
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/shared/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { Badge } from "@/shared/components/ui/badge";
import { TrendingUp, TrendingDown } from "lucide-react";
import type { AnalyticsData } from "../Analytics";

interface DataTableProps {
  products: AnalyticsData["topProducts"];
}

export function DataTable({ products }: DataTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Products</CardTitle>
        <CardDescription>Best performing products by revenue</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead className="text-right">Revenue</TableHead>
              <TableHead className="text-right">Sales</TableHead>
              <TableHead className="text-right">Growth</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => {
              const isPositiveGrowth = product.growth > 0;

              return (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell className="text-right">
                    ${product.revenue.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {product.sales.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      {isPositiveGrowth ? (
                        <TrendingUp className="h-3 w-3 text-green-600" />
                      ) : (
                        <TrendingDown className="h-3 w-3 text-red-600" />
                      )}
                      <span className={isPositiveGrowth ? "text-green-600" : "text-red-600"}>
                        {isPositiveGrowth ? "+" : ""}{product.growth}%
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
```

**Step 5: Commit**

```bash
git add client/src/app/features/analytics/
git commit -m "feat(analytics): add analytics dashboard with charts and KPIs"
```

---

## Task 7: Add Analytics Route to App

**Files:**
- Modify: `client/src/app/App.tsx`

**Step 1: Import Analytics**

```tsx
import Analytics from "./features/analytics/Analytics";
```

**Step 2: Add route**

```tsx
<Route path="/analytics" component={Analytics} />
```

**Step 3: Commit**

```bash
git add client/src/app/App.tsx
git commit -m "feat(analytics): add /analytics route to app"
```

---

## Task 8: Create Content Calendar Feature (Small Feature #1)

**Files:**
- Create: `client/src/app/features/calendar/Calendar.tsx`

**Step 1: Create Calendar page with events**

Create `client/src/app/features/calendar/Calendar.tsx`:

```tsx
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Calendar as CalendarUI } from "@/shared/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/components/ui/popover";
import { format, isSameDay } from "date-fns";
import { CalendarDays } from "lucide-react";

interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  type: "blog" | "social" | "video" | "newsletter";
}

// Mock events - hardcoded for demonstration
const MOCK_EVENTS: CalendarEvent[] = [
  {
    id: "1",
    title: "Launch Product Announcement",
    date: new Date(2025, 10, 15), // Nov 15
    type: "blog"
  },
  {
    id: "2",
    title: "Social Media Campaign",
    date: new Date(2025, 10, 15),
    type: "social"
  },
  {
    id: "3",
    title: "Tutorial Video Release",
    date: new Date(2025, 10, 18),
    type: "video"
  },
  {
    id: "4",
    title: "Monthly Newsletter",
    date: new Date(2025, 10, 20),
    type: "newsletter"
  },
  {
    id: "5",
    title: "Case Study Publication",
    date: new Date(2025, 10, 22),
    type: "blog"
  },
  {
    id: "6",
    title: "Twitter Thread",
    date: new Date(2025, 10, 25),
    type: "social"
  }
];

export default function Calendar() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [events] = useState<CalendarEvent[]>(MOCK_EVENTS);

  const getEventsForDate = (date: Date) => {
    return events.filter(event => isSameDay(event.date, date));
  };

  const selectedDayEvents = date ? getEventsForDate(date) : [];

  const getEventTypeColor = (type: CalendarEvent["type"]) => {
    switch (type) {
      case "blog": return "default";
      case "social": return "secondary";
      case "video": return "outline";
      case "newsletter": return "default";
    }
  };

  const modifiers = {
    hasEvent: events.map(e => e.date),
  };

  const modifiersStyles = {
    hasEvent: {
      fontWeight: "bold" as const,
      textDecoration: "underline",
    },
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-3xl font-semibold mb-2">Content Calendar</h1>
        <p className="text-muted-foreground">
          Plan and schedule your content across all channels
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Calendar */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5" />
              Schedule
            </CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center">
            <CalendarUI
              mode="single"
              selected={date}
              onSelect={setDate}
              modifiers={modifiers}
              modifiersStyles={modifiersStyles}
              className="rounded-md border"
            />
          </CardContent>
        </Card>

        {/* Events for selected day */}
        <Card>
          <CardHeader>
            <CardTitle>
              {date ? format(date, "MMMM d, yyyy") : "Select a date"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selectedDayEvents.length > 0 ? (
              <div className="space-y-3">
                {selectedDayEvents.map((event) => (
                  <div
                    key={event.id}
                    className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent cursor-pointer"
                  >
                    <div>
                      <p className="font-medium">{event.title}</p>
                      <p className="text-sm text-muted-foreground capitalize">
                        {event.type}
                      </p>
                    </div>
                    <Badge variant={getEventTypeColor(event.type)}>
                      {event.type}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No events scheduled</p>
                <Button variant="outline" className="mt-4">
                  Add Event
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Events */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Upcoming Events</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {events
              .sort((a, b) => a.date.getTime() - b.date.getTime())
              .slice(0, 5)
              .map((event) => (
                <div
                  key={event.id}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-accent"
                >
                  <div className="flex items-center gap-3">
                    <div className="text-sm">
                      <p className="font-medium">{event.title}</p>
                      <p className="text-muted-foreground">
                        {format(event.date, "MMM d, yyyy")}
                      </p>
                    </div>
                  </div>
                  <Badge variant={getEventTypeColor(event.type)}>
                    {event.type}
                  </Badge>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </>
  );
}
```

**Step 2: Add route to App**

In `client/src/app/App.tsx`:

```tsx
import Calendar from "./features/calendar/Calendar";
```

```tsx
<Route path="/calendar" component={Calendar} />
```

**Step 3: Commit**

```bash
git add client/src/app/features/calendar/ client/src/app/App.tsx
git commit -m "feat(calendar): add content calendar with event scheduling"
```

---

## Task 9: Create File Manager Feature (Small Feature #2)

**Files:**
- Create: `client/src/app/features/files/Files.tsx`

**Step 1: Create Files page**

Create `client/src/app/features/files/Files.tsx`:

```tsx
import { useState } from "react";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Badge } from "@/shared/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import {
  File,
  FileText,
  Image,
  Video,
  Music,
  Grid3x3,
  List,
  Upload,
  Search,
  MoreVertical,
  Download,
  Trash2,
} from "lucide-react";

interface FileItem {
  id: string;
  name: string;
  type: "image" | "video" | "audio" | "document" | "other";
  size: string;
  uploadedAt: string;
}

// Mock files - hardcoded for demonstration
const MOCK_FILES: FileItem[] = [
  {
    id: "1",
    name: "product-screenshot.png",
    type: "image",
    size: "2.4 MB",
    uploadedAt: "2025-11-10"
  },
  {
    id: "2",
    name: "demo-video.mp4",
    type: "video",
    size: "45.2 MB",
    uploadedAt: "2025-11-08"
  },
  {
    id: "3",
    name: "presentation.pdf",
    type: "document",
    size: "1.8 MB",
    uploadedAt: "2025-11-12"
  },
  {
    id: "4",
    name: "logo-design.svg",
    type: "image",
    size: "234 KB",
    uploadedAt: "2025-11-11"
  },
  {
    id: "5",
    name: "background-music.mp3",
    type: "audio",
    size: "3.6 MB",
    uploadedAt: "2025-11-09"
  },
  {
    id: "6",
    name: "user-guide.docx",
    type: "document",
    size: "512 KB",
    uploadedAt: "2025-11-07"
  }
];

export default function Files() {
  const [files] = useState<FileItem[]>(MOCK_FILES);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredFiles = files.filter(file =>
    file.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getFileIcon = (type: FileItem["type"]) => {
    switch (type) {
      case "image": return <Image className="h-8 w-8 text-blue-500" />;
      case "video": return <Video className="h-8 w-8 text-purple-500" />;
      case "audio": return <Music className="h-8 w-8 text-green-500" />;
      case "document": return <FileText className="h-8 w-8 text-orange-500" />;
      default: return <File className="h-8 w-8 text-muted-foreground" />;
    }
  };

  const getFileTypeColor = (type: FileItem["type"]) => {
    switch (type) {
      case "image": return "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400";
      case "video": return "bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400";
      case "audio": return "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400";
      case "document": return "bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-3xl font-semibold mb-2">File Manager</h1>
        <p className="text-muted-foreground">
          Upload, organize, and manage your files
        </p>
      </div>

      {/* Upload Zone */}
      <Card className="mb-6">
        <CardContent className="p-8">
          <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
            <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="font-semibold mb-1">Drop files to upload</h3>
            <p className="text-sm text-muted-foreground mb-4">
              or click to browse from your computer
            </p>
            <Button>Choose Files</Button>
          </div>
        </CardContent>
      </Card>

      {/* Toolbar */}
      <div className="flex items-center justify-between mb-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search files..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === "grid" ? "default" : "outline"}
            size="icon"
            onClick={() => setViewMode("grid")}
          >
            <Grid3x3 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === "list" ? "default" : "outline"}
            size="icon"
            onClick={() => setViewMode("list")}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Files Grid/List */}
      {viewMode === "grid" ? (
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
          {filteredFiles.map((file) => (
            <Card key={file.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-2 rounded-lg ${getFileTypeColor(file.type)}`}>
                    {getFileIcon(file.type)}
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <h4 className="font-medium text-sm mb-1 truncate" title={file.name}>
                  {file.name}
                </h4>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{file.size}</span>
                  <span>{new Date(file.uploadedAt).toLocaleDateString()}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
              {filteredFiles.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between p-4 hover:bg-accent"
                >
                  <div className="flex items-center gap-3 flex-1">
                    {getFileIcon(file.type)}
                    <div className="flex-1">
                      <p className="font-medium">{file.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {file.size} • Uploaded {new Date(file.uploadedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="capitalize">
                      {file.type}
                    </Badge>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
```

**Step 2: Add route to App**

In `client/src/app/App.tsx`:

```tsx
import Files from "./features/files/Files";
```

```tsx
<Route path="/files" component={Files} />
```

**Step 3: Commit**

```bash
git add client/src/app/features/files/ client/src/app/App.tsx
git commit -m "feat(files): add file manager with grid/list views and upload zone"
```

---

## Task 10: Create Notification Center Feature (Small Feature #3)

**Files:**
- Create: `client/src/app/features/notifications/Notifications.tsx`
- Create: `client/src/shared/components/NotificationBell.tsx`

**Step 1: Create Notifications page**

Create `client/src/app/features/notifications/Notifications.tsx`:

```tsx
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { Bell, Check, Trash2, User, DollarSign, AlertCircle } from "lucide-react";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  category: "system" | "billing" | "user";
  isRead: boolean;
  timestamp: string;
}

// Mock notifications - hardcoded for demonstration
const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "1",
    title: "New user signup",
    message: "Sarah Johnson just created an account",
    type: "info",
    category: "user",
    isRead: false,
    timestamp: "2025-11-13T10:30:00"
  },
  {
    id: "2",
    title: "Payment received",
    message: "Successfully charged $29.00 for Pro plan",
    type: "success",
    category: "billing",
    isRead: false,
    timestamp: "2025-11-13T09:15:00"
  },
  {
    id: "3",
    title: "System update",
    message: "Scheduled maintenance on Nov 15 at 2:00 AM",
    type: "warning",
    category: "system",
    isRead: false,
    timestamp: "2025-11-12T16:45:00"
  },
  {
    id: "4",
    title: "Payment failed",
    message: "Card declined for customer #1234",
    type: "error",
    category: "billing",
    isRead: true,
    timestamp: "2025-11-12T14:20:00"
  },
  {
    id: "5",
    title: "User upgraded",
    message: "Michael Chen upgraded to Enterprise plan",
    type: "success",
    category: "user",
    isRead: true,
    timestamp: "2025-11-11T11:00:00"
  }
];

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const filteredNotifications = filter === "unread"
    ? notifications.filter(n => !n.isRead)
    : notifications;

  const markAsRead = (id: string) => {
    setNotifications(notifications.map(n =>
      n.id === id ? { ...n, isRead: true } : n
    ));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, isRead: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  const getNotificationIcon = (category: Notification["category"]) => {
    switch (category) {
      case "user": return <User className="h-4 w-4" />;
      case "billing": return <DollarSign className="h-4 w-4" />;
      case "system": return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getNotificationColor = (type: Notification["type"]) => {
    switch (type) {
      case "success": return "text-green-600 dark:text-green-400";
      case "warning": return "text-yellow-600 dark:text-yellow-400";
      case "error": return "text-red-600 dark:text-red-400";
      default: return "text-primary";
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <>
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold mb-2 flex items-center gap-3">
              <Bell className="h-8 w-8" />
              Notifications
              {unreadCount > 0 && (
                <Badge variant="destructive">{unreadCount}</Badge>
              )}
            </h1>
            <p className="text-muted-foreground">
              Stay updated with system alerts and user activity
            </p>
          </div>
          {unreadCount > 0 && (
            <Button onClick={markAllAsRead} variant="outline">
              <Check className="h-4 w-4 mr-2" />
              Mark all as read
            </Button>
          )}
        </div>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList>
          <TabsTrigger value="all" onClick={() => setFilter("all")}>
            All ({notifications.length})
          </TabsTrigger>
          <TabsTrigger value="unread" onClick={() => setFilter("unread")}>
            Unread ({unreadCount})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={filter} className="mt-6">
          <div className="space-y-2">
            {filteredNotifications.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  No {filter === "unread" ? "unread" : ""} notifications
                </CardContent>
              </Card>
            ) : (
              filteredNotifications.map((notification) => (
                <Card
                  key={notification.id}
                  className={!notification.isRead ? "border-l-4 border-l-primary" : ""}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <div className={`p-2 rounded-lg bg-muted ${getNotificationColor(notification.type)}`}>
                        {getNotificationIcon(notification.category)}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <h4 className="font-semibold mb-1">{notification.title}</h4>
                            <p className="text-sm text-muted-foreground">
                              {notification.message}
                            </p>
                          </div>
                          <div className="flex gap-1">
                            {!notification.isRead && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => markAsRead(notification.id)}
                                title="Mark as read"
                              >
                                <Check className="h-4 w-4" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteNotification(notification.id)}
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="outline" className="capitalize text-xs">
                            {notification.category}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatTimestamp(notification.timestamp)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </>
  );
}
```

**Step 2: Create NotificationBell component**

Create `client/src/shared/components/NotificationBell.tsx`:

```tsx
import { useState } from "react";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/shared/components/ui/dropdown-menu";
import { Badge } from "@/shared/components/ui/badge";
import { ScrollArea } from "@/shared/components/ui/scroll-area";
import { Bell, Check, Settings } from "lucide-react";
import { useNavigate } from "wouter";

interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
}

// Mock notifications - subset for bell dropdown
const MOCK_BELL_NOTIFICATIONS: Notification[] = [
  {
    id: "1",
    title: "New user signup",
    message: "Sarah Johnson just created an account",
    timestamp: "10m ago",
    isRead: false
  },
  {
    id: "2",
    title: "Payment received",
    message: "Successfully charged $29.00",
    timestamp: "1h ago",
    isRead: false
  },
  {
    id: "3",
    title: "System update",
    message: "Scheduled maintenance tonight",
    timestamp: "3h ago",
    isRead: false
  }
];

export function NotificationBell() {
  const [, navigate] = useNavigate();
  const [notifications] = useState<Notification[]>(MOCK_BELL_NOTIFICATIONS);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="flex items-center justify-between px-2 py-2">
          <h4 className="font-semibold">Notifications</h4>
          {unreadCount > 0 && (
            <Badge variant="secondary" className="text-xs">
              {unreadCount} new
            </Badge>
          )}
        </div>
        <DropdownMenuSeparator />
        <ScrollArea className="h-[300px]">
          {notifications.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              No notifications
            </div>
          ) : (
            notifications.map((notification) => (
              <DropdownMenuItem
                key={notification.id}
                className="flex flex-col items-start p-3 cursor-pointer"
              >
                <div className="flex items-start justify-between w-full gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">
                      {notification.title}
                    </p>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {notification.message}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {notification.timestamp}
                    </p>
                  </div>
                  {!notification.isRead && (
                    <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1" />
                  )}
                </div>
              </DropdownMenuItem>
            ))
          )}
        </ScrollArea>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="cursor-pointer"
          onClick={() => navigate("/notifications")}
        >
          View all notifications
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

**Step 3: Add route to App**

In `client/src/app/App.tsx`:

```tsx
import Notifications from "./features/notifications/Notifications";
```

```tsx
<Route path="/notifications" component={Notifications} />
```

**Step 4: Commit**

```bash
git add client/src/app/features/notifications/ client/src/shared/components/NotificationBell.tsx client/src/app/App.tsx
git commit -m "feat(notifications): add notification center with bell dropdown"
```

---

## Task 11: Create Team Members Feature (Small Feature #4)

**Files:**
- Create: `client/src/app/features/team/Team.tsx`
- Create: `client/src/app/features/team/components/InviteDialog.tsx`

**Step 1: Create Team page**

Create `client/src/app/features/team/Team.tsx`:

```tsx
import { useState } from "react";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { UserPlus, MoreVertical, Mail, Shield, User as UserIcon, Trash2 } from "lucide-react";
import { InviteDialog } from "./components/InviteDialog";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "owner" | "admin" | "member";
  avatar: string;
  status: "active" | "invited";
  joinedAt: string;
}

// Mock team members - hardcoded for demonstration
const MOCK_TEAM: TeamMember[] = [
  {
    id: "1",
    name: "You",
    email: "you@example.com",
    role: "owner",
    avatar: "YO",
    status: "active",
    joinedAt: "2025-01-15"
  },
  {
    id: "2",
    name: "Sarah Johnson",
    email: "sarah@example.com",
    role: "admin",
    avatar: "SJ",
    status: "active",
    joinedAt: "2025-03-22"
  },
  {
    id: "3",
    name: "Michael Chen",
    email: "michael@example.com",
    role: "member",
    avatar: "MC",
    status: "active",
    joinedAt: "2025-06-10"
  },
  {
    id: "4",
    name: "Emily Rodriguez",
    email: "emily@example.com",
    role: "member",
    avatar: "ER",
    status: "invited",
    joinedAt: "2025-11-12"
  }
];

export default function Team() {
  const [team, setTeam] = useState<TeamMember[]>(MOCK_TEAM);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);

  const updateMemberRole = (memberId: string, newRole: TeamMember["role"]) => {
    setTeam(team.map(member =>
      member.id === memberId ? { ...member, role: newRole } : member
    ));
  };

  const removeMember = (memberId: string) => {
    setTeam(team.filter(member => member.id !== memberId));
  };

  const getRoleBadgeVariant = (role: TeamMember["role"]) => {
    switch (role) {
      case "owner": return "default";
      case "admin": return "secondary";
      case "member": return "outline";
    }
  };

  const getRoleIcon = (role: TeamMember["role"]) => {
    switch (role) {
      case "owner": return <Shield className="h-3 w-3" />;
      case "admin": return <Shield className="h-3 w-3" />;
      case "member": return <UserIcon className="h-3 w-3" />;
    }
  };

  return (
    <>
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold mb-2">Team Members</h1>
            <p className="text-muted-foreground">
              Manage your team and control access permissions
            </p>
          </div>
          <Button onClick={() => setInviteDialogOpen(true)}>
            <UserPlus className="h-4 w-4 mr-2" />
            Invite Member
          </Button>
        </div>
      </div>

      {/* Team Stats */}
      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{team.length}</div>
            <p className="text-sm text-muted-foreground">Total Members</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">
              {team.filter(m => m.status === "active").length}
            </div>
            <p className="text-sm text-muted-foreground">Active</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">
              {team.filter(m => m.status === "invited").length}
            </div>
            <p className="text-sm text-muted-foreground">Pending Invites</p>
          </CardContent>
        </Card>
      </div>

      {/* Team Members Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {team.map((member) => (
          <Card key={member.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback>{member.avatar}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="font-semibold">{member.name}</h4>
                    <p className="text-sm text-muted-foreground">{member.email}</p>
                  </div>
                </div>
                {member.role !== "owner" && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {member.status === "invited" && (
                        <DropdownMenuItem>
                          <Mail className="h-4 w-4 mr-2" />
                          Resend Invite
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => removeMember(member.id)}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Remove
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Role</span>
                  {member.role === "owner" ? (
                    <Badge variant={getRoleBadgeVariant(member.role)} className="capitalize">
                      {getRoleIcon(member.role)}
                      <span className="ml-1">{member.role}</span>
                    </Badge>
                  ) : (
                    <Select
                      value={member.role}
                      onValueChange={(value) => updateMemberRole(member.id, value as TeamMember["role"])}
                    >
                      <SelectTrigger className="w-32 h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="member">Member</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <Badge variant={member.status === "active" ? "default" : "secondary"}>
                    {member.status}
                  </Badge>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    {member.status === "active" ? "Joined" : "Invited"}
                  </span>
                  <span className="text-sm font-medium">
                    {new Date(member.joinedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <InviteDialog
        open={inviteDialogOpen}
        onClose={() => setInviteDialogOpen(false)}
      />
    </>
  );
}
```

**Step 2: Create Invite Dialog component**

Create `client/src/app/features/team/components/InviteDialog.tsx`:

```tsx
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { useToast } from "@/shared/hooks/use-toast";

interface InviteDialogProps {
  open: boolean;
  onClose: () => void;
}

export function InviteDialog({ open, onClose }: InviteDialogProps) {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"admin" | "member">("member");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    toast({
      title: "Invitation sent!",
      description: `Invite sent to ${email}`,
    });

    setEmail("");
    setRole("member");
    setIsSubmitting(false);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite Team Member</DialogTitle>
          <DialogDescription>
            Send an invitation to join your team
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="colleague@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Select value={role} onValueChange={(value: "admin" | "member") => setRole(value)}>
                <SelectTrigger id="role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">
                    <div>
                      <div className="font-medium">Admin</div>
                      <div className="text-xs text-muted-foreground">
                        Can manage team and settings
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="member">
                    <div>
                      <div className="font-medium">Member</div>
                      <div className="text-xs text-muted-foreground">
                        Can access and use features
                      </div>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Sending..." : "Send Invitation"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
```

**Step 3: Add route to App**

In `client/src/app/App.tsx`:

```tsx
import Team from "./features/team/Team";
```

```tsx
<Route path="/team" component={Team} />
```

**Step 4: Commit**

```bash
git add client/src/app/features/team/ client/src/app/App.tsx
git commit -m "feat(team): add team members management with invite dialog"
```

---

## Task 12: Update Navigation to Include New Features

**Files:**
- Modify: `client/src/shared/components/layouts/DashboardLayout.tsx` (or wherever main nav is)

**Step 1: Find navigation component**

Run:
```bash
find client/src -name "*Nav*" -o -name "*Sidebar*" -o -name "*Header*"
```

Expected: Find the main navigation file

**Step 2: Add new routes to navigation**

Add menu items for:
- CRM (`/crm`)
- Projects (`/projects`)
- Analytics (`/analytics`)
- Calendar (`/calendar`)
- Files (`/files`)
- Notifications (`/notifications`)
- Team (`/team`)

**Step 3: Commit**

```bash
git add [navigation-file]
git commit -m "feat(nav): add navigation links for exemplary features"
```

---

## Task 13: Update Documentation

**Files:**
- Create: `docs/EXEMPLARY_FEATURES.md`

**Step 1: Create features documentation**

Create `docs/EXEMPLARY_FEATURES.md`:

```markdown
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
# Remove nav link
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
# Remove nav link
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
# Remove nav link
```

---

### Small Features (Focused UI Pattern Showcases)

#### 4. Content Calendar (`/calendar`)
**UI Patterns Demonstrated:**
- Calendar component
- Event popover
- Date selection
- Event badges

**Files:**
- `client/src/app/features/calendar/Calendar.tsx`

**To Delete:**
```bash
rm -rf client/src/app/features/calendar
# Remove route from client/src/app/App.tsx
# Remove nav link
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
# Remove nav link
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
# Remove nav link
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
# Remove nav link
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
```sql
CREATE TABLE contacts (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  name VARCHAR(255),
  email VARCHAR(255),
  company VARCHAR(255),
  status VARCHAR(50),
  value DECIMAL(10,2),
  last_contact DATE,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Step 2: Create Backend Routes**
```typescript
// server/features/contacts/contacts.routes.ts
router.get('/api/contacts', authenticate, handlers.getContacts);
router.post('/api/contacts', authenticate, handlers.createContact);
router.put('/api/contacts/:id', authenticate, handlers.updateContact);
router.delete('/api/contacts/:id', authenticate, handlers.deleteContact);
```

**Step 3: Replace Mock Data with API Calls**
```typescript
// client/src/app/features/crm/Crm.tsx
import { useQuery } from '@tanstack/react-query';

const { data: contacts } = useQuery({
  queryKey: ['contacts'],
  queryFn: () => fetch('/api/contacts').then(res => res.json())
});
```

---

## UI Components Reference

All features use components from:
- `client/src/shared/components/ui/` (shadcn/ui)
- Radix UI primitives
- lucide-react icons

### Most Used Components

- `Card`, `CardHeader`, `CardTitle`, `CardContent`
- `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableCell`
- `Button`, `Input`, `Label`
- `Dialog`, `Sheet`, `DropdownMenu`, `Popover`
- `Badge`, `Avatar`, `Separator`
- `Select`, `Calendar`, `Tabs`

---

## Dark Mode Support

All features use semantic color tokens for automatic dark mode support:
- `bg-background`, `bg-card`, `bg-accent`
- `text-foreground`, `text-muted-foreground`
- `border`, `border-input`

See `/docs/DESIGN_SYSTEM.md` for complete guide.

---

## Dependencies Added

```json
{
  "@dnd-kit/core": "^6.x",
  "@dnd-kit/sortable": "^8.x",
  "@dnd-kit/utilities": "^3.x",
  "recharts": "^2.x",
  "date-fns": "^3.x"
}
```

**To remove all feature-specific dependencies:**
```bash
npm uninstall @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities recharts
```

Note: `date-fns` is useful for many SaaS apps, consider keeping it.

---

## Questions?

See `/docs/CONTRIBUTING.md` for how to add features following the same patterns.
```

**Step 2: Commit**

```bash
git add docs/EXEMPLARY_FEATURES.md
git commit -m "docs: add exemplary features guide"
```

---

## Verification Checklist

After completing all tasks, verify:

- ✅ All 7 features are accessible via routes
- ✅ All features work in both light and dark mode
- ✅ No TypeScript errors (`npm run check`)
- ✅ No console errors in browser
- ✅ All features use semantic color tokens
- ✅ All features use shadcn/ui components
- ✅ Mock data is hardcoded in components (not separate files)
- ✅ Features can be deleted independently
- ✅ Navigation includes all new routes
- ✅ Documentation is complete

---

## Notes

**YAGNI Principle**: Features are minimal but complete showcases. No over-engineering.

**DRY Principle**: Common patterns (cards, tables, dialogs) reuse same components.

**Dark Mode**: All features tested in both light and dark mode using semantic tokens.

**Deletion**: Each feature is self-contained - deleting the folder and route is sufficient.

**No Backend**: Intentionally frontend-only to avoid database migrations and tech debt.

