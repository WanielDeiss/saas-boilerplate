# Exemplary Features Expansion - Meta Plan

**Date:** 2025-11-13
**Status:** Design Phase
**Goal:** Transform the boilerplate into a comprehensive SaaS showcase with 10 feature-rich exemplary features

---

## Overview

This meta-plan outlines the expansion of exemplary features in the SaaS boilerplate template. All features are **frontend-only with mock data** to showcase UI patterns, common SaaS functionality, and best practices.

### Target Outcome
- **10 exemplary features** total (7 existing enhanced + 2 new)
- **3 "deep" features** with 4-5 sub-pages each (CRM, Projects, Analytics)
- **4 "medium" features** with 2-4 sub-pages each (Expenses, Knowledge Base, Files, Dashboard)
- **3 "simple" features** with enhanced single pages (Calendar, Team, Notifications)

### Design Principles
1. **Generic & Deletable** - No domain-specific logic, each feature self-contained
2. **Mock Data Only** - Hardcoded data, no backend implementation
3. **Showcase UI Patterns** - Demonstrate shadcn/ui components and best practices
4. **Feature Independence** - Features can be deleted individually without breaking others
5. **Flat Navigation** - Top-level nav for all features, sub-navigation within features (tabs)

---

## Navigation Architecture

### Primary Navigation (Top Level)
Flat horizontal navigation with all 10 features:

```
Dashboard | CRM | Projects | Analytics | Calendar | Files | Expenses | Knowledge Base | Team | Notifications
```

### Secondary Navigation (Feature Tabs)
Each feature has its own tab navigation for sub-pages:

**Example - CRM:**
```
CRM > [Contacts | Pipeline | Reports | Email Templates]
```

**Implementation:**
- Top navigation remains unchanged (current DashboardLayout)
- Feature-level tabs implemented using shadcn/ui Tabs component
- Tabs placed below feature header, above main content area

---

## Feature Breakdown

### Tier 1: Deep Features (4-5 Tabs)

#### 1. CRM Dashboard (`/crm`)
**Current State:** Contacts table, stats, detail sheet
**Enhancement Level:** Maximum (Top 3)

**Tabs:**
1. **Contacts** (enhance existing)
   - Keep: Table, Search, Filter, Stats, Detail Sheet
   - Add: Advanced filters (by status, value range, date), Bulk actions (mock)

2. **Pipeline** (new)
   - Kanban board (similar to Projects)
   - Columns: Lead → Qualified → Proposal → Negotiation → Closed Won/Lost
   - Deal cards with value, company, contact, probability
   - Pipeline value stats

3. **Reports** (new)
   - Conversion funnel chart (Lead → Customer)
   - Revenue by stage (bar chart)
   - Win/Loss analysis
   - Top performers table
   - Activity timeline

4. **Email Templates** (new)
   - Template library (Welcome, Follow-up, Proposal, etc.)
   - Template preview
   - Variables/placeholders ({{name}}, {{company}})
   - Simple WYSIWYG-style display (no actual editor needed)

**Dependencies:**
- Existing: Table, Sheet, Badge, Avatar, Card
- New: Kanban (reuse from Projects), Charts (recharts)

**Mock Data:**
- 20-30 contacts
- 15-20 deals in various stages
- 5-7 email templates
- Report data (monthly conversions, revenue)

---

#### 2. Projects (`/projects`)
**Current State:** Kanban board with drag-and-drop
**Enhancement Level:** Maximum (Top 3)

**Tabs:**
1. **Board** (enhance existing)
   - Keep: Drag-and-drop Kanban
   - Add: Quick filters (by assignee, priority, tag), Card previews with more details

2. **List View** (new)
   - Table with all tasks (like CRM Contacts)
   - Sortable columns (Title, Status, Priority, Assignee, Due Date)
   - Bulk actions (Change status, Assign, Delete - mock)
   - Search and advanced filters

3. **Timeline** (new)
   - Gantt chart visualization
   - Tasks plotted over time (start date → due date)
   - Dependency lines (mock)
   - Milestone markers
   - Month/Week view toggle

4. **Calendar View** (new)
   - Tasks on calendar grid (by due date)
   - Color-coded by priority or status
   - Click to open task detail
   - Reuse Calendar component from Calendar feature

5. **Reports** (new)
   - Task completion rate (chart)
   - Tasks by status (pie chart)
   - Team velocity (tasks completed per week)
   - Burndown chart (mock sprint)
   - Overdue tasks table

**Dependencies:**
- Existing: @dnd-kit for drag-and-drop, Card, Dialog
- New: Table, Calendar component (reuse), Charts (recharts), Gantt library or custom SVG

**Mock Data:**
- 30-40 tasks across different statuses
- 4-5 team members
- Date ranges for timeline
- Historical data for reports

---

#### 3. Analytics (`/analytics`)
**Current State:** Basic charts and KPIs
**Enhancement Level:** Maximum (Top 3)

**Tabs:**
1. **Overview** (enhance existing)
   - KPI Cards: Revenue, Users, Growth %, Active Sessions
   - Revenue trend chart (area chart)
   - User growth chart (line chart)
   - Recent activity feed (mini version)

2. **Revenue** (new)
   - MRR/ARR trends (chart over 12 months)
   - Revenue by plan tier (bar chart: Free, Pro, Enterprise)
   - Churn rate chart
   - Customer LTV (table with top customers)
   - Revenue forecast (mock projection line)

3. **Users** (new)
   - DAU/WAU/MAU metrics (line charts)
   - User acquisition funnel (steps: Signup → Verified → Activated → Paid)
   - Retention cohorts (table or heatmap)
   - Geographic distribution (world map with pins or list by country)
   - User segments (pie chart: Free, Pro, Enterprise)

4. **Feature Usage** (new)
   - Most used features (bar chart)
   - Feature adoption over time (stacked area chart)
   - Session duration histogram
   - API call statistics (if applicable - mock)
   - User journey flow (mock Sankey diagram or simple flow)

**Dependencies:**
- Existing: recharts, Card
- New: More chart types (Pie, Heatmap, Map - can use recharts or simple SVG)

**Mock Data:**
- 12 months of revenue data
- User metrics over 6 months
- Feature usage statistics
- Geographic data (top 10 countries)

---

### Tier 2: Medium Features (2-4 Tabs)

#### 4. Expenses / Group Travel Tracker (`/expenses`) - NEW
**Purpose:** Showcase collaborative expense tracking for group trips (B2C use case)
**Enhancement Level:** Medium (New feature, full showcase)

**Tabs:**
1. **Trips**
   - Trip cards grid (Barcelona 2025, Ski Weekend, etc.)
   - Each card: Total spent, Members (avatars), Date range, Status
   - Create new trip button (opens dialog)
   - Filter: Active, Completed, Upcoming

2. **Expenses**
   - Active trip context (dropdown to switch trips)
   - Expense list (table or cards)
   - Each expense: Receipt thumbnail, Amount, Person, Category, Date
   - Upload receipt button (mock file upload with OCR simulation)
   - OCR extracted data: Amount, Vendor, Date, Category (auto-filled)
   - Filter by person, category, date

3. **Settlement**
   - "Who owes whom?" dashboard
   - Balance summary (list: "Alice owes Bob $45")
   - Split calculator (equal split or custom percentages)
   - Settlement suggestions (minimize transactions)
   - Charts: Spending by person (bar), by category (pie)
   - Export/Share button (mock)

4. **Receipts**
   - Gallery view of all receipt images
   - Filter by trip, person, category
   - PDF/Image preview (mock viewer)
   - Download button (mock)

**Dependencies:**
- Card, Table, Dialog, Sheet, Avatar, Badge
- File upload component (mock)
- Charts (recharts)

**Mock Data:**
- 3-4 trips with 2-5 members each
- 20-30 expenses across trips
- Receipt images (placeholder images or icons)
- Balance calculations

---

#### 5. Knowledge Base (`/kb` or `/knowledge-base`) - NEW
**Purpose:** Showcase content management and documentation features
**Enhancement Level:** Medium (New feature, full showcase)

**Tabs:**
1. **Articles**
   - Article list (table or card grid)
   - Columns: Title, Category, Status (Published/Draft), Views, Last Updated
   - Search bar
   - Filters: Category, Status, Author
   - Click article to open in Editor tab

2. **Categories**
   - Category tree view (hierarchical list)
   - Drag-and-drop reordering (mock)
   - Add/Edit/Delete category (dialogs)
   - Nested categories (max 2-3 levels)
   - Category with article count

3. **Editor**
   - Selected article in edit mode
   - Rich text editor or Markdown editor (use simple textarea with preview for mock)
   - Meta fields: Title, Slug, Category (dropdown), Tags (multi-select), Status toggle
   - Preview mode toggle
   - Save button (mock)

4. **Settings**
   - Public/Private toggle (for entire KB)
   - Search settings (fuzzy search, weight by title/content)
   - Appearance: Logo, Colors, Custom CSS (all mock fields)
   - SEO settings (meta description, etc.)

**Dependencies:**
- Table, Tree View (or nested list), Dialog, Tabs
- Simple text editor (textarea) with Markdown preview or rich text (optional: tiptap, but not required)
- Badge, Select, Input

**Mock Data:**
- 15-20 articles across 5-7 categories
- Markdown or HTML content for articles
- Category hierarchy

---

#### 6. Files (`/files`)
**Current State:** Grid/List view, upload dropzone
**Enhancement Level:** Medium (Add 2 more tabs)

**Tabs:**
1. **All Files** (enhance existing)
   - Keep: Grid/List toggle, Upload, Context menu
   - Add: Advanced filters (file type, size, date), Breadcrumb navigation (folders - mock)

2. **Recent** (new)
   - Recently viewed files (time-sorted)
   - Recently modified files
   - Quick access section
   - Same card/list view as All Files

3. **Shared** (new)
   - Files shared with team (mock)
   - Share management: Who has access, Permission level (View/Edit)
   - Share link generator (mock)
   - Revoke access button

**Dependencies:**
- Existing: Card, Grid, Dropdown, File icons
- New: Table for Shared tab, Dialog for share settings

**Mock Data:**
- 20-30 files (various types: PDF, Images, Docs)
- Timestamps for Recent
- Share data (shared with whom, permissions)

---

#### 7. Dashboard (`/dashboard`)
**Current State:** Welcome message, widgets, subscription card
**Enhancement Level:** Medium (Add 1 more tab)

**Tabs:**
1. **Overview** (enhance existing)
   - Keep: Widgets (feature shortcuts), Subscription card
   - Add: More widgets (Quick stats, Recent activity preview, Quick actions)
   - Reorganize layout for better visual hierarchy

2. **Activity Feed** (new)
   - Timeline of all user activities
   - Events: Task completed, File uploaded, Contact added, Email sent, etc.
   - Filterable by type (All, Tasks, Files, CRM, etc.)
   - Grouped by date (Today, Yesterday, This Week)
   - Infinite scroll (mock pagination)

**Dependencies:**
- Card, Badge, Avatar, ScrollArea
- Timeline component (custom or use list with styled markers)

**Mock Data:**
- 50-100 activity events with timestamps
- Mixed activity types across features

---

### Tier 3: Simple Features (Single Page, Enhanced)

#### 8. Calendar (`/calendar`)
**Current State:** Basic calendar with events
**Enhancement:** Add more features to single page

**Enhancements:**
- Multiple calendar views (Month, Week, Day)
- Event detail popover (more fields: Description, Attendees, Location)
- Event type badges (Meeting, Deadline, Personal)
- Filter by event type
- Today button, Date picker navigation
- Mini agenda sidebar (upcoming events)

**Dependencies:**
- Existing: Calendar component, Popover
- Enhancements: Tabs for views, Filter dropdown

**Mock Data:**
- 20-30 events across current month
- Various event types

---

#### 9. Team (`/team`)
**Current State:** Member cards, invite dialog
**Enhancement:** Add more features to single page

**Enhancements:**
- Member stats (Active, Pending Invites, Inactive)
- Role filter (All, Admin, Member, Viewer)
- Member detail sheet (click card → opens sheet with more info)
- Activity log per member (last seen, tasks completed)
- Bulk actions (Change role, Deactivate - mock)
- Member search

**Dependencies:**
- Existing: Card, Dialog, Avatar
- New: Sheet, Table (for activity log)

**Mock Data:**
- 10-15 team members
- Role distribution
- Activity data per member

---

#### 10. Notifications (`/notifications`)
**Current State:** Notification list with tabs
**Enhancement:** Add more features to single page

**Enhancements:**
- Notification categories (All, Mentions, Tasks, System)
- Mark as read/unread
- Bulk actions (Mark all as read, Delete all)
- Notification preferences section (mock settings)
- Search notifications
- Timestamp with "2 hours ago" formatting

**Dependencies:**
- Existing: Tabs, ScrollArea, Badge
- New: Checkbox for bulk selection, Settings section

**Mock Data:**
- 30-40 notifications of various types
- Read/unread states

---

## Implementation Priority

### Phase 1: Foundation (Week 1)
1. Set up tab navigation pattern (reusable component)
2. Create mock data generators for all features
3. Update navigation structure (flat top nav)

### Phase 2: Deep Features (Week 2-3)
1. **CRM** - 4 tabs (Pipeline, Reports, Email Templates + enhance Contacts)
2. **Projects** - 4 new tabs (List, Timeline, Calendar, Reports + enhance Board)
3. **Analytics** - 3 new tabs (Revenue, Users, Feature Usage + enhance Overview)

### Phase 3: Medium Features (Week 4)
1. **Expenses** - 4 tabs (new feature)
2. **Knowledge Base** - 4 tabs (new feature)
3. **Files** - 2 new tabs (Recent, Shared)
4. **Dashboard** - 1 new tab (Activity Feed)

### Phase 4: Simple Features (Week 5)
1. **Calendar** - Enhancements
2. **Team** - Enhancements
3. **Notifications** - Enhancements

### Phase 5: Polish (Week 6)
1. Consistency pass (colors, spacing, patterns)
2. Dark mode testing
3. Responsive testing
4. Documentation updates

---

## Technical Decisions

### Tab Navigation Pattern
Create reusable `FeatureTabs` component:

```tsx
// client/src/shared/components/FeatureTabs.tsx
interface FeatureTab {
  id: string;
  label: string;
  content: React.ReactNode;
}

export function FeatureTabs({ tabs, defaultTab }: { tabs: FeatureTab[], defaultTab?: string }) {
  return (
    <Tabs defaultValue={defaultTab || tabs[0].id}>
      <TabsList>
        {tabs.map(tab => (
          <TabsTrigger key={tab.id} value={tab.id}>{tab.label}</TabsTrigger>
        ))}
      </TabsList>
      {tabs.map(tab => (
        <TabsContent key={tab.id} value={tab.id}>
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
```

### Mock Data Organization
- All mock data in feature file top (not separate files)
- Use TypeScript interfaces for type safety
- Data should be realistic and diverse

### Component Reuse
- Reuse components across features where possible
- Create shared components in `client/src/shared/components/` for common patterns
- Examples: EmptyState, StatCard, DataTable, FilterBar

### Dependencies
**Existing:**
- @dnd-kit/* (Projects Board)
- recharts (Charts in Analytics, CRM, Projects, Expenses)
- date-fns (Date formatting)
- lucide-react (Icons)

**New (if needed):**
- None required - all can be built with existing dependencies

---

## Individual Feature Plans

Each feature will get its own detailed implementation plan in separate documents:

1. `2025-11-13-crm-expansion-plan.md`
2. `2025-11-13-projects-expansion-plan.md`
3. `2025-11-13-analytics-expansion-plan.md`
4. `2025-11-13-expenses-feature-plan.md`
5. `2025-11-13-knowledge-base-feature-plan.md`
6. `2025-11-13-files-expansion-plan.md`
7. `2025-11-13-dashboard-expansion-plan.md`
8. `2025-11-13-calendar-enhancement-plan.md`
9. `2025-11-13-team-enhancement-plan.md`
10. `2025-11-13-notifications-enhancement-plan.md`

Each plan will include:
- Detailed component breakdown
- Mock data structures
- UI wireframes (text descriptions)
- Implementation steps
- Testing checklist

---

## Success Criteria

**Feature Completeness:**
- ✅ All 10 features implemented
- ✅ All sub-pages/tabs functional
- ✅ Mock data realistic and comprehensive

**UI Quality:**
- ✅ Consistent design patterns across features
- ✅ Dark mode support
- ✅ Responsive on mobile/tablet/desktop
- ✅ All shadcn/ui components showcased

**Code Quality:**
- ✅ TypeScript strict mode (no errors)
- ✅ Feature independence (deletable without breaking)
- ✅ Documented mock data
- ✅ Consistent file structure

**Documentation:**
- ✅ Updated EXEMPLARY_FEATURES.md
- ✅ Individual feature deletion instructions
- ✅ Screenshots or descriptions for each feature

---

## Next Steps

1. Review and approve this meta-plan
2. Create individual feature implementation plans (10 documents)
3. Begin Phase 1 implementation
4. Iterate based on feedback

---

**Questions or feedback?** This is the design phase - now is the time to adjust before implementation begins.
