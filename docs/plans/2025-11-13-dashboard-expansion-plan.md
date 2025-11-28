# Dashboard Expansion - Implementation Plan

**Date:** 2025-11-13
**Feature:** Dashboard
**Current State:** Single page with widgets and subscription card
**Target State:** 2 tabs (Overview, Activity Feed)
**Priority:** Tier 2 (Medium Feature)

---

## Tab 1: Overview (Enhance Existing)

**Keep:**
- DashboardWidgets component
- SubscriptionCard component
- SupportChatWidget

**Add:**
- More widget types:
  - Quick Stats (tasks, files, notifications)
  - Recent Activity preview (3-5 items)
  - Quick Actions buttons
  - Shortcuts to key features
- Better layout (3-column grid)

```tsx
export function OverviewTab() {
  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Open Tasks</CardDescription>
            <CardTitle className="text-3xl">12</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Files Uploaded</CardDescription>
            <CardTitle className="text-3xl">48</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Unread Notifications</CardDescription>
            <CardTitle className="text-3xl">5</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Team Members</CardDescription>
            <CardTitle className="text-3xl">8</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3">
            <Button variant="outline" className="h-24 flex-col gap-2">
              <PlusIcon className="w-6 h-6" />
              <span>New Project</span>
            </Button>
            <Button variant="outline" className="h-24 flex-col gap-2">
              <UploadIcon className="w-6 h-6" />
              <span>Upload File</span>
            </Button>
            <Button variant="outline" className="h-24 flex-col gap-2">
              <UserPlusIcon className="w-6 h-6" />
              <span>Invite Member</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-6">
        {/* Recent Activity Preview */}
        <Card>
          <CardHeader>
            <div className="flex justify-between">
              <CardTitle>Recent Activity</CardTitle>
              <Button variant="link" size="sm">View All</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {RECENT_ACTIVITIES.slice(0, 5).map(activity => (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-muted">
                    {activity.icon}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm">{activity.description}</p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Subscription Card */}
        <SubscriptionCard />
      </div>

      {/* Feature Shortcuts */}
      <DashboardWidgets />
    </div>
  );
}
```

---

## Tab 2: Activity Feed (NEW)

Complete activity timeline:

```tsx
export interface Activity {
  id: string;
  type: "task" | "file" | "contact" | "member" | "comment" | "project";
  icon: React.ReactNode;
  description: string;
  details?: string;
  user: {
    name: string;
    avatar: string;
  };
  timestamp: string;
}

export function ActivityFeedTab() {
  const [activities] = useState<Activity[]>(MOCK_ACTIVITIES);
  const [filterType, setFilterType] = useState<string>("all");

  const filteredActivities = filterType === "all"
    ? activities
    : activities.filter(a => a.type === filterType);

  // Group by date
  const groupedActivities = groupBy(filteredActivities, (a) =>
    format(new Date(a.timestamp), 'yyyy-MM-dd')
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Activity Feed</h2>

        <Tabs value={filterType} onValueChange={setFilterType}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="task">Tasks</TabsTrigger>
            <TabsTrigger value="file">Files</TabsTrigger>
            <TabsTrigger value="contact">CRM</TabsTrigger>
            <TabsTrigger value="member">Team</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <ScrollArea className="h-[700px]">
        <div className="space-y-6">
          {Object.entries(groupedActivities).map(([date, activities]) => (
            <div key={date}>
              <h3 className="text-sm font-semibold text-muted-foreground mb-3">
                {formatDateGroup(date)}
              </h3>

              <div className="space-y-3">
                {activities.map(activity => (
                  <Card key={activity.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-muted">
                          {activity.icon}
                        </div>

                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Avatar className="w-5 h-5">
                              <AvatarFallback className="text-xs">
                                {activity.user.avatar}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium text-sm">
                              {activity.user.name}
                            </span>
                            <Badge variant="secondary" className="text-xs">
                              {activity.type}
                            </Badge>
                          </div>

                          <p className="text-sm">{activity.description}</p>

                          {activity.details && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {activity.details}
                            </p>
                          )}

                          <p className="text-xs text-muted-foreground mt-2">
                            {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

function formatDateGroup(date: string): string {
  const today = format(new Date(), 'yyyy-MM-dd');
  const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd');

  if (date === today) return "Today";
  if (date === yesterday) return "Yesterday";
  return format(new Date(date), 'MMMM d, yyyy');
}
```

---

## Mock Data

```tsx
const MOCK_ACTIVITIES: Activity[] = [
  {
    id: "a1",
    type: "task",
    icon: <CheckCircleIcon className="w-4 h-4" />,
    description: "Completed task: Design new landing page",
    details: "Project: Website Redesign",
    user: { name: "Sarah J.", avatar: "SJ" },
    timestamp: "2025-11-13T10:30:00Z",
  },
  {
    id: "a2",
    type: "file",
    icon: <UploadIcon className="w-4 h-4" />,
    description: "Uploaded file: Q4_Report.pdf",
    details: "2.4 MB • PDF Document",
    user: { name: "Michael C.", avatar: "MC" },
    timestamp: "2025-11-13T09:15:00Z",
  },
  {
    id: "a3",
    type: "contact",
    icon: <UserPlusIcon className="w-4 h-4" />,
    description: "Added new contact: Emily Rodriguez",
    details: "Company: Innovate Co",
    user: { name: "You", avatar: "YO" },
    timestamp: "2025-11-12T16:45:00Z",
  },
  // Add 40-50 activities across different types and dates
];
```

---

## Implementation Steps

1. Add tabs to Dashboard.tsx
2. Enhance Overview with quick stats and actions
3. Create Activity Feed tab with filtering
4. Group activities by date
5. Add comprehensive mock data
6. Test infinite scroll (mock)

---

## Success Criteria

- ✅ 2 tabs functional
- ✅ Enhanced overview with stats and quick actions
- ✅ Activity feed with type filtering
- ✅ Date grouping (Today, Yesterday, etc.)
- ✅ 40-50 mock activities

**Estimated Effort: ~6-8 hours**
