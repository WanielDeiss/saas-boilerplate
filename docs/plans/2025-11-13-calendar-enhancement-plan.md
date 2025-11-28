# Calendar Enhancement - Implementation Plan

**Date:** 2025-11-13
**Feature:** Calendar
**Current State:** Basic calendar with events
**Target State:** Enhanced single page with multiple views
**Priority:** Tier 3 (Simple Feature)

---

## Enhancements (Single Page)

### Multiple Views

Add view switcher:

```tsx
<Tabs value={viewMode} onValueChange={setViewMode}>
  <TabsList>
    <TabsTrigger value="month">Month</TabsTrigger>
    <TabsTrigger value="week">Week</TabsTrigger>
    <TabsTrigger value="day">Day</TabsTrigger>
  </TabsList>
</Tabs>
```

### Enhanced Event Popover

More details in popover:

```tsx
export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  startTime?: string;
  endTime?: string;
  type: "meeting" | "deadline" | "personal" | "holiday";
  location?: string;
  attendees?: {
    id: string;
    name: string;
    avatar: string;
  }[];
  color: string;
  reminders?: string[];
}

<Popover>
  <PopoverContent className="w-80">
    <div className="space-y-3">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold">{event.title}</h3>
          <Badge>{event.type}</Badge>
        </div>
        <Button variant="ghost" size="sm">Edit</Button>
      </div>

      {event.description && (
        <p className="text-sm text-muted-foreground">{event.description}</p>
      )}

      {event.startTime && (
        <div className="flex items-center gap-2 text-sm">
          <ClockIcon className="w-4 h-4" />
          <span>{event.startTime} - {event.endTime}</span>
        </div>
      )}

      {event.location && (
        <div className="flex items-center gap-2 text-sm">
          <MapPinIcon className="w-4 h-4" />
          <span>{event.location}</span>
        </div>
      )}

      {event.attendees && event.attendees.length > 0 && (
        <div>
          <p className="text-sm font-medium mb-2">Attendees</p>
          <div className="flex -space-x-2">
            {event.attendees.map(attendee => (
              <Avatar key={attendee.id} className="w-6 h-6 border-2 border-background">
                <AvatarFallback className="text-xs">{attendee.avatar}</AvatarFallback>
              </Avatar>
            ))}
          </div>
        </div>
      )}
    </div>
  </PopoverContent>
</Popover>
```

### Event Type Badges & Colors

```tsx
const eventTypeStyles = {
  meeting: { color: "bg-blue-500", icon: <UsersIcon /> },
  deadline: { color: "bg-red-500", icon: <AlertCircleIcon /> },
  personal: { color: "bg-green-500", icon: <UserIcon /> },
  holiday: { color: "bg-purple-500", icon: <CalendarIcon /> },
};

// On calendar day
{getEventsForDate(date).map(event => (
  <div key={event.id} className={`text-xs p-1 rounded ${eventTypeStyles[event.type].color}`}>
    {event.title}
  </div>
))}
```

### Filter by Event Type

```tsx
<div className="flex gap-2 mb-4">
  {Object.entries(eventTypeStyles).map(([type, style]) => (
    <Button
      key={type}
      variant={activeFilter === type ? "default" : "outline"}
      size="sm"
      onClick={() => setActiveFilter(type)}
    >
      {style.icon}
      <span className="ml-2">{type}</span>
    </Button>
  ))}
</div>
```

### Mini Agenda Sidebar

```tsx
<div className="grid grid-cols-[300px_1fr_250px] gap-6">
  {/* Calendar */}
  <Calendar />

  {/* Main View */}
  <div>...</div>

  {/* Mini Agenda */}
  <Card>
    <CardHeader>
      <CardTitle>Upcoming</CardTitle>
    </CardHeader>
    <CardContent>
      <ScrollArea className="h-[500px]">
        <div className="space-y-3">
          {upcomingEvents.map(event => (
            <div key={event.id} className="flex gap-2">
              <div className={`w-1 rounded ${eventTypeStyles[event.type].color}`} />
              <div className="flex-1">
                <p className="text-sm font-medium">{event.title}</p>
                <p className="text-xs text-muted-foreground">
                  {format(new Date(event.date), 'MMM d')} • {event.startTime}
                </p>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </CardContent>
  </Card>
</div>
```

---

## Mock Data Extension

```tsx
const MOCK_EVENTS: CalendarEvent[] = [
  {
    id: "e1",
    title: "Team Standup",
    description: "Daily sync with the team",
    date: "2025-11-13",
    startTime: "09:00",
    endTime: "09:30",
    type: "meeting",
    location: "Conference Room A",
    attendees: [
      { id: "u2", name: "Sarah J.", avatar: "SJ" },
      { id: "u3", name: "Michael C.", avatar: "MC" },
    ],
    color: "bg-blue-500",
    reminders: ["15 minutes before"],
  },
  // Add 20-30 events across the month
];
```

---

## Implementation Steps

1. Add view mode tabs (Month/Week/Day)
2. Enhance event popover with more details
3. Add event type filtering
4. Add mini agenda sidebar
5. Extend mock data (20-30 events)
6. Add "Today" button for quick navigation

---

## Success Criteria

- ✅ Multiple view modes (Month/Week/Day)
- ✅ Enhanced event details
- ✅ Event type filtering
- ✅ Mini agenda sidebar
- ✅ 20-30 diverse events

**Estimated Effort: ~4-5 hours**
