# Notifications Enhancement - Implementation Plan

**Date:** 2025-11-13
**Feature:** Notifications
**Current State:** Basic notification list with tabs
**Target State:** Enhanced single page with more features
**Priority:** Tier 3 (Simple Feature)

---

## Enhancements (Single Page)

### Enhanced Categories

More specific filters:

```tsx
<Tabs value={activeCategory} onValueChange={setActiveCategory}>
  <TabsList>
    <TabsTrigger value="all">
      All ({notifications.length})
    </TabsTrigger>
    <TabsTrigger value="mentions">
      Mentions ({mentionCount})
    </TabsTrigger>
    <TabsTrigger value="tasks">
      Tasks ({taskCount})
    </TabsTrigger>
    <TabsTrigger value="projects">
      Projects ({projectCount})
    </TabsTrigger>
    <TabsTrigger value="system">
      System ({systemCount})
    </TabsTrigger>
  </TabsList>
</Tabs>
```

### Mark as Read/Unread

```tsx
export interface Notification {
  id: string;
  type: "mention" | "task" | "project" | "comment" | "system";
  title: string;
  message: string;
  read: boolean;
  actionUrl?: string;
  timestamp: string;
  icon: React.ReactNode;
  actor?: {
    name: string;
    avatar: string;
  };
}

// In list
<div className={`p-3 rounded-lg border ${notification.read ? 'opacity-60' : 'bg-primary/5'}`}>
  <div className="flex items-start gap-3">
    <div className="p-2 rounded-lg bg-muted">
      {notification.icon}
    </div>

    <div className="flex-1">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-medium text-sm">{notification.title}</p>
          <p className="text-sm text-muted-foreground">{notification.message}</p>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreHorizontalIcon className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => toggleRead(notification.id)}>
              {notification.read ? "Mark as Unread" : "Mark as Read"}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => deleteNotification(notification.id)}>
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {notification.actor && (
        <div className="flex items-center gap-2 mt-2">
          <Avatar className="w-5 h-5">
            <AvatarFallback className="text-xs">{notification.actor.avatar}</AvatarFallback>
          </Avatar>
          <span className="text-xs text-muted-foreground">{notification.actor.name}</span>
        </div>
      )}

      <p className="text-xs text-muted-foreground mt-2">
        {formatDistanceToNow(new Date(notification.timestamp), { addSuffix: true })}
      </p>
    </div>
  </div>
</div>
```

### Bulk Actions

Select multiple notifications:

```tsx
<div className="flex items-center justify-between mb-4">
  <div className="flex items-center gap-2">
    <Checkbox
      checked={selectedNotifications.length === filteredNotifications.length}
      onCheckedChange={(checked) => {
        if (checked) {
          setSelectedNotifications(filteredNotifications.map(n => n.id));
        } else {
          setSelectedNotifications([]);
        }
      }}
    />
    <span className="text-sm text-muted-foreground">
      {selectedNotifications.length > 0
        ? `${selectedNotifications.length} selected`
        : "Select all"}
    </span>
  </div>

  {selectedNotifications.length > 0 && (
    <div className="flex gap-2">
      <Button size="sm" variant="outline" onClick={markAllAsRead}>
        Mark as Read
      </Button>
      <Button size="sm" variant="outline" onClick={deleteSelected}>
        Delete
      </Button>
    </div>
  )}
</div>
```

### Notification Preferences

Settings section at bottom:

```tsx
<Card className="mt-6">
  <CardHeader>
    <CardTitle>Notification Preferences</CardTitle>
    <CardDescription>
      Choose what notifications you want to receive
    </CardDescription>
  </CardHeader>
  <CardContent className="space-y-4">
    <div className="flex items-center justify-between">
      <div>
        <p className="font-medium">Email Notifications</p>
        <p className="text-sm text-muted-foreground">
          Receive email for important updates
        </p>
      </div>
      <Switch defaultChecked />
    </div>

    <Separator />

    <div className="flex items-center justify-between">
      <div>
        <p className="font-medium">Task Assignments</p>
        <p className="text-sm text-muted-foreground">
          Notify when you're assigned a task
        </p>
      </div>
      <Switch defaultChecked />
    </div>

    <Separator />

    <div className="flex items-center justify-between">
      <div>
        <p className="font-medium">Mentions</p>
        <p className="text-sm text-muted-foreground">
          Notify when someone mentions you
        </p>
      </div>
      <Switch defaultChecked />
    </div>

    <Separator />

    <div className="flex items-center justify-between">
      <div>
        <p className="font-medium">Project Updates</p>
        <p className="text-sm text-muted-foreground">
          Notify about project changes
        </p>
      </div>
      <Switch />
    </div>

    <Separator />

    <div className="flex items-center justify-between">
      <div>
        <p className="font-medium">System Announcements</p>
        <p className="text-sm text-muted-foreground">
          Important platform updates
        </p>
      </div>
      <Switch defaultChecked />
    </div>
  </CardContent>
</Card>
```

### Search Notifications

```tsx
<Input
  type="search"
  placeholder="Search notifications..."
  className="mb-4"
  value={searchQuery}
  onChange={(e) => setSearchQuery(e.target.value)}
/>
```

### Timestamp Formatting

```tsx
// Use relative time
<span>
  {formatDistanceToNow(new Date(notification.timestamp), { addSuffix: true })}
</span>

// Or absolute for old notifications
{differenceInDays(new Date(), new Date(notification.timestamp)) > 7 ? (
  <span>{format(new Date(notification.timestamp), 'MMM d, yyyy')}</span>
) : (
  <span>{formatDistanceToNow(new Date(notification.timestamp), { addSuffix: true })}</span>
)}
```

---

## Mock Data Extension

```tsx
const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "n1",
    type: "mention",
    title: "You were mentioned in a comment",
    message: "Sarah Johnson mentioned you in 'Website Redesign' project",
    read: false,
    actionUrl: "/projects/p1/comments/c123",
    timestamp: "2025-11-13T10:30:00Z",
    icon: <AtSignIcon className="w-4 h-4" />,
    actor: {
      name: "Sarah Johnson",
      avatar: "SJ",
    },
  },
  {
    id: "n2",
    type: "task",
    title: "New task assigned",
    message: "You were assigned: 'Implement authentication flow'",
    read: false,
    actionUrl: "/projects/p2/tasks/t45",
    timestamp: "2025-11-13T09:15:00Z",
    icon: <CheckSquareIcon className="w-4 h-4" />,
    actor: {
      name: "Michael Chen",
      avatar: "MC",
    },
  },
  {
    id: "n3",
    type: "project",
    title: "Project status changed",
    message: "Project 'Mobile App' moved to 'In Review'",
    read: true,
    actionUrl: "/projects/p3",
    timestamp: "2025-11-12T16:45:00Z",
    icon: <FolderIcon className="w-4 h-4" />,
  },
  {
    id: "n4",
    type: "system",
    title: "System maintenance scheduled",
    message: "Platform will be down for maintenance on Nov 20, 2:00 AM",
    read: false,
    timestamp: "2025-11-11T12:00:00Z",
    icon: <AlertTriangleIcon className="w-4 h-4" />,
  },
  // Add 25-30 more notifications
];
```

---

## Implementation Steps

1. Add more notification categories
2. Implement mark as read/unread
3. Add bulk selection + actions
4. Add search functionality
5. Add notification preferences section
6. Improve timestamp formatting
7. Extend mock data (30-40 notifications)

---

## Success Criteria

- ✅ Enhanced category filtering
- ✅ Mark as read/unread works
- ✅ Bulk actions functional
- ✅ Search works
- ✅ Preferences section added
- ✅ 30-40 diverse notifications

**Estimated Effort: ~4-5 hours**
