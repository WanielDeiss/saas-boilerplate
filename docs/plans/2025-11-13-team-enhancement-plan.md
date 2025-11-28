# Team Enhancement - Implementation Plan

**Date:** 2025-11-13
**Feature:** Team Members
**Current State:** Member cards and invite dialog
**Target State:** Enhanced single page with more features
**Priority:** Tier 3 (Simple Feature)

---

## Enhancements (Single Page)

### Member Stats Cards

```tsx
<div className="grid grid-cols-3 gap-4 mb-6">
  <Card>
    <CardHeader className="pb-2">
      <CardDescription>Total Members</CardDescription>
      <CardTitle className="text-3xl">{members.length}</CardTitle>
    </CardHeader>
  </Card>

  <Card>
    <CardHeader className="pb-2">
      <CardDescription>Active Today</CardDescription>
      <CardTitle className="text-3xl">
        {members.filter(m => m.lastSeen === 'today').length}
      </CardTitle>
    </CardHeader>
  </Card>

  <Card>
    <CardHeader className="pb-2">
      <CardDescription>Pending Invites</CardDescription>
      <CardTitle className="text-3xl">{pendingInvites.length}</CardTitle>
    </CardHeader>
  </Card>
</div>
```

### Role Filter

```tsx
<Tabs value={roleFilter} onValueChange={setRoleFilter}>
  <TabsList>
    <TabsTrigger value="all">All ({members.length})</TabsTrigger>
    <TabsTrigger value="admin">Admins ({admins.length})</TabsTrigger>
    <TabsTrigger value="member">Members ({regularMembers.length})</TabsTrigger>
    <TabsTrigger value="viewer">Viewers ({viewers.length})</TabsTrigger>
  </TabsList>
</Tabs>
```

### Member Detail Sheet

Click member card → opens sheet:

```tsx
export interface TeamMember {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: "admin" | "member" | "viewer";
  department?: string;
  title?: string;
  location?: string;
  timezone?: string;
  lastSeen: string;
  joinedAt: string;
  tasksCompleted: number;
  projectsAssigned: number;
  recentActivity: Activity[];
}

<Sheet open={!!selectedMember} onOpenChange={() => setSelectedMember(null)}>
  <SheetContent>
    <SheetHeader>
      <div className="flex items-start gap-4">
        <Avatar className="w-16 h-16">
          <AvatarFallback className="text-lg">{selectedMember?.avatar}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <SheetTitle>{selectedMember?.name}</SheetTitle>
          <p className="text-sm text-muted-foreground">{selectedMember?.email}</p>
          <Badge className="mt-2">{selectedMember?.role}</Badge>
        </div>
      </div>
    </SheetHeader>

    <div className="space-y-6 mt-6">
      {/* Info */}
      <div>
        <h3 className="font-semibold mb-3">Information</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Title</span>
            <span>{selectedMember?.title}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Department</span>
            <span>{selectedMember?.department}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Location</span>
            <span>{selectedMember?.location}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Timezone</span>
            <span>{selectedMember?.timezone}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Joined</span>
            <span>{format(new Date(selectedMember?.joinedAt || ''), 'MMM d, yyyy')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Last Seen</span>
            <span>{selectedMember?.lastSeen}</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div>
        <h3 className="font-semibold mb-3">Activity</h3>
        <div className="grid grid-cols-2 gap-3">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Tasks Completed</CardDescription>
              <CardTitle className="text-2xl">{selectedMember?.tasksCompleted}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Projects</CardDescription>
              <CardTitle className="text-2xl">{selectedMember?.projectsAssigned}</CardTitle>
            </CardHeader>
          </Card>
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <h3 className="font-semibold mb-3">Recent Activity</h3>
        <div className="space-y-2">
          {selectedMember?.recentActivity.map(activity => (
            <div key={activity.id} className="text-sm">
              <p>{activity.description}</p>
              <p className="text-xs text-muted-foreground">{activity.time}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Button variant="outline" className="flex-1">
          Send Message
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <MoreHorizontalIcon className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Change Role</DropdownMenuItem>
            <DropdownMenuItem>View Profile</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive">
              Remove from Team
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  </SheetContent>
</Sheet>
```

### Bulk Actions

Select multiple members:

```tsx
{selectedMembers.length > 0 && (
  <div className="fixed bottom-4 right-4 bg-card p-4 rounded-lg shadow-lg border">
    <p className="text-sm mb-2">{selectedMembers.length} selected</p>
    <div className="flex gap-2">
      <Button size="sm">Change Role</Button>
      <Button size="sm" variant="outline">Send Email</Button>
      <Button size="sm" variant="destructive">Remove</Button>
    </div>
  </div>
)}
```

### Search Members

```tsx
<Input
  type="search"
  placeholder="Search members..."
  className="mb-4"
  value={searchQuery}
  onChange={(e) => setSearchQuery(e.target.value)}
/>
```

---

## Mock Data Extension

```tsx
const MOCK_MEMBERS: TeamMember[] = [
  {
    id: "u1",
    name: "Sarah Johnson",
    email: "sarah@example.com",
    avatar: "SJ",
    role: "admin",
    department: "Engineering",
    title: "Senior Developer",
    location: "San Francisco, CA",
    timezone: "PST (UTC-8)",
    lastSeen: "2 minutes ago",
    joinedAt: "2024-01-15",
    tasksCompleted: 127,
    projectsAssigned: 8,
    recentActivity: [
      { id: "1", description: "Completed task: API Integration", time: "2 hours ago" },
      { id: "2", description: "Updated project: Website Redesign", time: "5 hours ago" },
    ],
  },
  // Add 12-15 members total
];

const MOCK_PENDING_INVITES = [
  {
    id: "i1",
    email: "john.doe@example.com",
    role: "member",
    sentAt: "2025-11-10",
    sentBy: "Sarah Johnson",
  },
  // Add 2-3 pending invites
];
```

---

## Implementation Steps

1. Add stats cards
2. Add role filter tabs
3. Create member detail sheet
4. Add bulk selection + actions
5. Add search functionality
6. Extend mock data (12-15 members)
7. Add pending invites section

---

## Success Criteria

- ✅ Member stats displayed
- ✅ Role filtering works
- ✅ Detail sheet with full info
- ✅ Bulk actions functional
- ✅ Search works
- ✅ 12-15 diverse members

**Estimated Effort: ~4-5 hours**
