# Projects Expansion - Implementation Plan

**Date:** 2025-11-13
**Feature:** Project Board
**Current State:** Single page with Kanban board (drag-and-drop)
**Target State:** 5 tabs (Board, List View, Timeline, Calendar View, Reports)
**Priority:** Tier 1 (Deep Feature)

---

## Overview

Expand the Projects feature into a comprehensive project management showcase with multiple views, timeline visualization, and reporting.

**New Tabs:**
1. **Board** - Enhance existing Kanban board
2. **List View** - NEW - Table view with sorting and bulk actions
3. **Timeline** - NEW - Gantt chart visualization
4. **Calendar View** - NEW - Tasks on calendar
5. **Reports** - NEW - Task analytics and team velocity

---

## Tab 1: Board (Enhance Existing)

### Current Components
- `KanbanBoard.tsx` - Drag-and-drop board
- `TaskCard.tsx` - Task card component
- `TaskDetailDialog.tsx` - Task detail modal

### Enhancements

#### Quick Filters
Add filter bar above board:
```tsx
<div className="flex gap-2 mb-4">
  <Select placeholder="Assignee">
    <SelectItem value="all">All Assignees</SelectItem>
    <SelectItem value="sarah">Sarah J.</SelectItem>
    <SelectItem value="michael">Michael C.</SelectItem>
    <SelectItem value="emily">Emily R.</SelectItem>
    <SelectItem value="david">David K.</SelectItem>
    <SelectItem value="lisa">Lisa A.</SelectItem>
  </Select>

  <Select placeholder="Priority">
    <SelectItem value="all">All Priorities</SelectItem>
    <SelectItem value="high">High</SelectItem>
    <SelectItem value="medium">Medium</SelectItem>
    <SelectItem value="low">Low</SelectItem>
  </Select>

  <Select placeholder="Tags">
    <SelectItem value="all">All Tags</SelectItem>
    <SelectItem value="design">Design</SelectItem>
    <SelectItem value="backend">Backend</SelectItem>
    <SelectItem value="frontend">Frontend</SelectItem>
    <SelectItem value="bug">Bug</SelectItem>
  </Select>

  <Input
    type="search"
    placeholder="Search tasks..."
    className="w-64"
  />

  <Button variant="ghost" onClick={clearFilters}>
    <XIcon className="w-4 h-4" />
  </Button>
</div>
```

#### Enhanced Task Cards
Add more details to task cards:
```tsx
export function TaskCard({ task, onClick }: Props) {
  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={onClick}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <CardTitle className="text-sm font-medium">{task.title}</CardTitle>
          <Badge variant={priorityVariant[task.priority]}>
            {task.priority}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {/* Tags */}
        <div className="flex flex-wrap gap-1">
          {task.tags.map(tag => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>

        {/* Assignee */}
        <div className="flex items-center gap-2">
          <Avatar className="w-6 h-6">
            <AvatarFallback className="text-xs">
              {task.assignee.substring(0, 2)}
            </AvatarFallback>
          </Avatar>
          <span className="text-xs text-muted-foreground">{task.assignee}</span>
        </div>

        {/* Due Date */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <CalendarIcon className="w-3 h-3" />
          <span>{formatDate(task.dueDate)}</span>
          {isOverdue(task.dueDate) && (
            <Badge variant="destructive" className="text-xs">Overdue</Badge>
          )}
        </div>

        {/* Progress/Subtasks (if applicable) */}
        {task.subtasks && (
          <div className="flex items-center gap-2">
            <Progress value={task.completedSubtasks / task.subtasks * 100} className="h-1" />
            <span className="text-xs text-muted-foreground">
              {task.completedSubtasks}/{task.subtasks}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
```

### Mock Data (extend existing)
```tsx
export interface Task {
  id: string;
  title: string;
  description: string;
  status: "todo" | "in-progress" | "review" | "done";
  priority: "low" | "medium" | "high";
  assignee: string;
  assigneeId: string;
  dueDate: string;
  startDate?: string; // NEW - for timeline
  tags: string[];
  subtasks?: number; // NEW
  completedSubtasks?: number; // NEW
  estimatedHours?: number; // NEW
  actualHours?: number; // NEW
  attachments?: number; // NEW
  comments?: number; // NEW
  createdAt: string; // NEW
  updatedAt: string; // NEW
}

const MOCK_TASKS: Task[] = [
  // ... existing 6 tasks
  // Add 24-30 more tasks with variety across all statuses
  {
    id: "7",
    title: "Implement user authentication flow",
    description: "Add OAuth integration with Google and GitHub",
    status: "todo",
    priority: "high",
    assignee: "Michael C.",
    assigneeId: "michael",
    dueDate: "2025-11-20",
    startDate: "2025-11-15",
    tags: ["backend", "security"],
    subtasks: 5,
    completedSubtasks: 0,
    estimatedHours: 16,
    actualHours: 0,
    attachments: 2,
    comments: 3,
    createdAt: "2025-11-01",
    updatedAt: "2025-11-13"
  },
  // ... 23 more tasks
];
```

---

## Tab 2: List View (NEW)

### Component Structure
```
projects/
├── components/
│   ├── TaskListView.tsx (new)
│   ├── TaskRow.tsx (new)
│   └── BulkActionsBar.tsx (new)
```

### TaskListView Component
```tsx
export function TaskListView() {
  const [tasks, setTasks] = useState<Task[]>(MOCK_TASKS);
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<keyof Task>("dueDate");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [filters, setFilters] = useState({
    status: "all",
    priority: "all",
    assignee: "all",
  });

  const filteredTasks = useMemo(() => {
    let result = [...tasks];

    // Apply filters
    if (filters.status !== "all") {
      result = result.filter(t => t.status === filters.status);
    }
    if (filters.priority !== "all") {
      result = result.filter(t => t.priority === filters.priority);
    }
    if (filters.assignee !== "all") {
      result = result.filter(t => t.assigneeId === filters.assignee);
    }

    // Apply sorting
    result.sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      if (sortOrder === "asc") {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });

    return result;
  }, [tasks, filters, sortBy, sortOrder]);

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex gap-2">
        <Select
          value={filters.status}
          onValueChange={(v) => setFilters({...filters, status: v})}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="todo">To Do</SelectItem>
            <SelectItem value="in-progress">In Progress</SelectItem>
            <SelectItem value="review">Review</SelectItem>
            <SelectItem value="done">Done</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.priority}
          onValueChange={(v) => setFilters({...filters, priority: v})}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priority</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.assignee}
          onValueChange={(v) => setFilters({...filters, assignee: v})}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Assignee" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Assignees</SelectItem>
            <SelectItem value="sarah">Sarah J.</SelectItem>
            <SelectItem value="michael">Michael C.</SelectItem>
            <SelectItem value="emily">Emily R.</SelectItem>
            <SelectItem value="david">David K.</SelectItem>
            <SelectItem value="lisa">Lisa A.</SelectItem>
          </SelectContent>
        </Select>

        <Input
          type="search"
          placeholder="Search tasks..."
          className="flex-1"
        />
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={selectedTasks.length === filteredTasks.length}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setSelectedTasks(filteredTasks.map(t => t.id));
                      } else {
                        setSelectedTasks([]);
                      }
                    }}
                  />
                </TableHead>
                <TableHead
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => toggleSort("title")}
                >
                  <div className="flex items-center gap-2">
                    Task
                    {sortBy === "title" && (
                      <ArrowUpDownIcon className="w-4 h-4" />
                    )}
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => toggleSort("status")}
                >
                  <div className="flex items-center gap-2">
                    Status
                    {sortBy === "status" && (
                      <ArrowUpDownIcon className="w-4 h-4" />
                    )}
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => toggleSort("priority")}
                >
                  <div className="flex items-center gap-2">
                    Priority
                    {sortBy === "priority" && (
                      <ArrowUpDownIcon className="w-4 h-4" />
                    )}
                  </div>
                </TableHead>
                <TableHead>Assignee</TableHead>
                <TableHead
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => toggleSort("dueDate")}
                >
                  <div className="flex items-center gap-2">
                    Due Date
                    {sortBy === "dueDate" && (
                      <ArrowUpDownIcon className="w-4 h-4" />
                    )}
                  </div>
                </TableHead>
                <TableHead>Progress</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTasks.map(task => (
                <TaskRow
                  key={task.id}
                  task={task}
                  selected={selectedTasks.includes(task.id)}
                  onSelect={(checked) => {
                    if (checked) {
                      setSelectedTasks([...selectedTasks, task.id]);
                    } else {
                      setSelectedTasks(selectedTasks.filter(id => id !== task.id));
                    }
                  }}
                />
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Bulk Actions Bar */}
      {selectedTasks.length > 0 && (
        <BulkActionsBar
          selectedCount={selectedTasks.length}
          onChangeStatus={() => {/* mock */}}
          onAssign={() => {/* mock */}}
          onDelete={() => {/* mock */}}
        />
      )}
    </div>
  );
}
```

### TaskRow Component
```tsx
export function TaskRow({ task, selected, onSelect }: Props) {
  const [detailOpen, setDetailOpen] = useState(false);

  return (
    <>
      <TableRow
        className="cursor-pointer hover:bg-muted/50"
        onClick={() => setDetailOpen(true)}
      >
        <TableCell onClick={(e) => e.stopPropagation()}>
          <Checkbox
            checked={selected}
            onCheckedChange={onSelect}
          />
        </TableCell>

        <TableCell>
          <div>
            <p className="font-medium">{task.title}</p>
            <div className="flex gap-1 mt-1">
              {task.tags.slice(0, 2).map(tag => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
              {task.tags.length > 2 && (
                <Badge variant="secondary" className="text-xs">
                  +{task.tags.length - 2}
                </Badge>
              )}
            </div>
          </div>
        </TableCell>

        <TableCell>
          <Badge variant={statusVariant[task.status]}>
            {statusLabel[task.status]}
          </Badge>
        </TableCell>

        <TableCell>
          <Badge variant={priorityVariant[task.priority]}>
            {task.priority}
          </Badge>
        </TableCell>

        <TableCell>
          <div className="flex items-center gap-2">
            <Avatar className="w-6 h-6">
              <AvatarFallback className="text-xs">
                {task.assignee.substring(0, 2)}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm">{task.assignee}</span>
          </div>
        </TableCell>

        <TableCell>
          <div className="flex items-center gap-2">
            <span className="text-sm">{formatDate(task.dueDate)}</span>
            {isOverdue(task.dueDate) && task.status !== "done" && (
              <Badge variant="destructive" className="text-xs">Overdue</Badge>
            )}
          </div>
        </TableCell>

        <TableCell>
          {task.subtasks && (
            <div className="flex items-center gap-2">
              <Progress
                value={task.completedSubtasks / task.subtasks * 100}
                className="w-16 h-2"
              />
              <span className="text-xs text-muted-foreground">
                {task.completedSubtasks}/{task.subtasks}
              </span>
            </div>
          )}
        </TableCell>

        <TableCell onClick={(e) => e.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreHorizontalIcon className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Edit</DropdownMenuItem>
              <DropdownMenuItem>Duplicate</DropdownMenuItem>
              <DropdownMenuItem>Change Status</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </TableCell>
      </TableRow>

      <TaskDetailDialog
        task={task}
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
      />
    </>
  );
}
```

### BulkActionsBar Component
```tsx
export function BulkActionsBar({ selectedCount, onChangeStatus, onAssign, onDelete }: Props) {
  return (
    <div className="fixed bottom-4 right-4 bg-card border rounded-lg shadow-lg p-4 flex items-center gap-4">
      <p className="text-sm font-medium">{selectedCount} tasks selected</p>
      <Separator orientation="vertical" className="h-6" />
      <div className="flex gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm" variant="outline">
              Change Status
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => onChangeStatus("todo")}>
              To Do
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onChangeStatus("in-progress")}>
              In Progress
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onChangeStatus("review")}>
              Review
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onChangeStatus("done")}>
              Done
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm" variant="outline">
              Assign To
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => onAssign("sarah")}>
              Sarah J.
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAssign("michael")}>
              Michael C.
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAssign("emily")}>
              Emily R.
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAssign("david")}>
              David K.
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAssign("lisa")}>
              Lisa A.
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button size="sm" variant="outline">
          Export
        </Button>

        <Button
          size="sm"
          variant="destructive"
          onClick={onDelete}
        >
          Delete
        </Button>
      </div>
    </div>
  );
}
```

---

## Tab 3: Timeline (NEW)

### Component Structure
```
projects/
├── components/
│   ├── TimelineView.tsx (new)
│   ├── GanttChart.tsx (new)
│   ├── TimelineTask.tsx (new)
│   └── MilestoneMarker.tsx (new)
```

### TimelineView Component
Simple Gantt chart visualization:

```tsx
export function TimelineView() {
  const [viewMode, setViewMode] = useState<"month" | "week">("month");
  const [tasks] = useState<Task[]>(MOCK_TASKS);

  // Filter tasks that have startDate and dueDate
  const timelineTasks = tasks.filter(t => t.startDate && t.dueDate);

  // Calculate date range
  const startDate = new Date(Math.min(...timelineTasks.map(t => new Date(t.startDate!).getTime())));
  const endDate = new Date(Math.max(...timelineTasks.map(t => new Date(t.dueDate).getTime())));

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">Timeline View</h2>
          <p className="text-muted-foreground">
            Gantt chart showing task timeline and dependencies
          </p>
        </div>

        <div className="flex gap-2">
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as any)}>
            <TabsList>
              <TabsTrigger value="week">Week</TabsTrigger>
              <TabsTrigger value="month">Month</TabsTrigger>
            </TabsList>
          </Tabs>

          <Button variant="outline">
            <DownloadIcon className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-blue-500" />
          <span>To Do</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-orange-500" />
          <span>In Progress</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-purple-500" />
          <span>Review</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-green-500" />
          <span>Done</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-1 h-4 bg-red-500" />
          <span>Milestone</span>
        </div>
      </div>

      {/* Gantt Chart */}
      <Card>
        <CardContent className="p-0">
          <GanttChart
            tasks={timelineTasks}
            startDate={startDate}
            endDate={endDate}
            viewMode={viewMode}
          />
        </CardContent>
      </Card>
    </div>
  );
}
```

### GanttChart Component
Simplified Gantt chart (no complex library needed):

```tsx
export function GanttChart({ tasks, startDate, endDate, viewMode }: Props) {
  // Calculate time units (weeks or months)
  const timeUnits = useMemo(() => {
    if (viewMode === "week") {
      return getWeeksBetween(startDate, endDate);
    } else {
      return getMonthsBetween(startDate, endDate);
    }
  }, [startDate, endDate, viewMode]);

  const getTaskPosition = (task: Task) => {
    const taskStart = new Date(task.startDate!);
    const taskEnd = new Date(task.dueDate);
    const totalDays = differenceInDays(endDate, startDate);
    const startDays = differenceInDays(taskStart, startDate);
    const durationDays = differenceInDays(taskEnd, taskStart);

    return {
      left: `${(startDays / totalDays) * 100}%`,
      width: `${(durationDays / totalDays) * 100}%`,
    };
  };

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[1200px]">
        {/* Header - Time Units */}
        <div className="flex border-b bg-muted/30">
          <div className="w-64 flex-shrink-0 p-3 border-r font-medium">
            Task
          </div>
          <div className="flex-1 flex">
            {timeUnits.map((unit, index) => (
              <div
                key={index}
                className="flex-1 p-2 text-center text-sm border-r last:border-r-0"
              >
                {unit.label}
              </div>
            ))}
          </div>
        </div>

        {/* Task Rows */}
        <div>
          {tasks.map(task => (
            <div key={task.id} className="flex border-b hover:bg-muted/30 relative">
              {/* Task Name */}
              <div className="w-64 flex-shrink-0 p-3 border-r">
                <div className="flex items-center gap-2">
                  <Avatar className="w-6 h-6">
                    <AvatarFallback className="text-xs">
                      {task.assignee.substring(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{task.title}</p>
                    <div className="flex gap-1 mt-1">
                      <Badge variant={priorityVariant[task.priority]} className="text-xs">
                        {task.priority}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              {/* Timeline Bar */}
              <div className="flex-1 relative p-2">
                <div
                  className={`absolute top-1/2 -translate-y-1/2 h-6 rounded ${statusColor[task.status]} cursor-pointer hover:opacity-80 transition-opacity`}
                  style={getTaskPosition(task)}
                >
                  <div className="h-full flex items-center justify-center text-xs text-white font-medium px-2 truncate">
                    {task.title}
                  </div>
                </div>

                {/* Milestone Marker (if any) */}
                {task.milestone && (
                  <div
                    className="absolute top-1/2 -translate-y-1/2 w-2 h-8 bg-red-500"
                    style={{ left: getTaskPosition(task).left }}
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Today Marker */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-red-500 pointer-events-none"
          style={{ left: getTodayPosition() }}
        >
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-xs text-red-500 font-medium whitespace-nowrap">
            Today
          </div>
        </div>
      </div>
    </div>
  );
}

const statusColor = {
  "todo": "bg-blue-500",
  "in-progress": "bg-orange-500",
  "review": "bg-purple-500",
  "done": "bg-green-500",
};
```

---

## Tab 4: Calendar View (NEW)

### Component Structure
```
projects/
├── components/
│   ├── TaskCalendarView.tsx (new)
│   └── CalendarTaskPopover.tsx (new)
```

### TaskCalendarView Component
Reuse Calendar component from Calendar feature:

```tsx
import { Calendar } from "@/shared/components/ui/calendar";

export function TaskCalendarView() {
  const [date, setDate] = useState<Date>(new Date());
  const [tasks] = useState<Task[]>(MOCK_TASKS);

  // Group tasks by date
  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    tasks.forEach(task => {
      const dateKey = format(new Date(task.dueDate), 'yyyy-MM-dd');
      if (!map.has(dateKey)) {
        map.set(dateKey, []);
      }
      map.get(dateKey)!.push(task);
    });
    return map;
  }, [tasks]);

  const getTasksForDate = (date: Date) => {
    const dateKey = format(date, 'yyyy-MM-dd');
    return tasksByDate.get(dateKey) || [];
  };

  return (
    <div className="grid grid-cols-[300px_1fr] gap-6">
      {/* Left: Calendar */}
      <div>
        <Calendar
          mode="single"
          selected={date}
          onSelect={(d) => d && setDate(d)}
          className="rounded-lg border"
          modifiers={{
            hasTasks: (date) => getTasksForDate(date).length > 0,
            today: new Date(),
          }}
          modifiersClassNames={{
            hasTasks: "font-bold",
          }}
        />

        {/* Legend */}
        <div className="mt-4 space-y-2">
          <h3 className="text-sm font-medium">Legend</h3>
          <div className="space-y-1 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <span>High Priority</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-orange-500" />
              <span>Medium Priority</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              <span>Low Priority</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Tasks for selected date */}
      <div>
        <div className="mb-4">
          <h2 className="text-2xl font-semibold">
            {format(date, 'MMMM d, yyyy')}
          </h2>
          <p className="text-muted-foreground">
            {getTasksForDate(date).length} tasks due
          </p>
        </div>

        <div className="space-y-3">
          {getTasksForDate(date).length === 0 ? (
            <Card className="p-8">
              <div className="text-center text-muted-foreground">
                <CalendarIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No tasks due on this date</p>
              </div>
            </Card>
          ) : (
            getTasksForDate(date).map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onClick={() => {/* open detail */}}
              />
            ))
          )}
        </div>

        {/* Upcoming tasks in next 7 days */}
        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-3">Upcoming Tasks</h3>
          <div className="space-y-2">
            {getUpcomingTasks(tasks, 7).map(task => (
              <div
                key={task.id}
                className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer"
              >
                <div className={`w-2 h-2 rounded-full ${priorityColor[task.priority]}`} />
                <div className="flex-1">
                  <p className="text-sm font-medium">{task.title}</p>
                  <p className="text-xs text-muted-foreground">
                    Due {formatDistanceToNow(new Date(task.dueDate), { addSuffix: true })}
                  </p>
                </div>
                <Badge variant={statusVariant[task.status]} className="text-xs">
                  {statusLabel[task.status]}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const priorityColor = {
  high: "bg-red-500",
  medium: "bg-orange-500",
  low: "bg-blue-500",
};
```

---

## Tab 5: Reports (NEW)

### Component Structure
```
projects/
├── components/
│   ├── ProjectReports.tsx (new)
│   ├── CompletionChart.tsx (new)
│   ├── TasksByStatusChart.tsx (new)
│   ├── TeamVelocityChart.tsx (new)
│   ├── BurndownChart.tsx (new)
│   └── OverdueTasksTable.tsx (new)
```

### ProjectReports Component
```tsx
export function ProjectReports() {
  const [timeRange, setTimeRange] = useState("30");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">Project Reports</h2>
          <p className="text-muted-foreground">
            Track progress and team performance
          </p>
        </div>

        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Last 7 days</SelectItem>
            <SelectItem value="30">Last 30 days</SelectItem>
            <SelectItem value="90">Last 90 days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Completion Rate</CardDescription>
            <CardTitle className="text-3xl">76%</CardTitle>
            <p className="text-xs text-green-600">+5% from last period</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Tasks Completed</CardDescription>
            <CardTitle className="text-3xl">24/32</CardTitle>
            <p className="text-xs text-muted-foreground">8 remaining</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Avg. Completion Time</CardDescription>
            <CardTitle className="text-3xl">3.2 days</CardTitle>
            <p className="text-xs text-green-600">-0.5 days faster</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Overdue Tasks</CardDescription>
            <CardTitle className="text-3xl">3</CardTitle>
            <p className="text-xs text-red-600">Needs attention</p>
          </CardHeader>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-6">
        <CompletionChart />
        <TasksByStatusChart />
      </div>

      <TeamVelocityChart />
      <BurndownChart />
      <OverdueTasksTable />
    </div>
  );
}
```

### CompletionChart Component
```tsx
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function CompletionChart() {
  const data = [
    { date: 'Nov 1', completed: 5, total: 30 },
    { date: 'Nov 5', completed: 9, total: 31 },
    { date: 'Nov 10', completed: 14, total: 32 },
    { date: 'Nov 15', completed: 18, total: 32 },
    { date: 'Nov 20', completed: 22, total: 33 },
    { date: 'Nov 25', completed: 24, total: 32 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Task Completion Over Time</CardTitle>
        <CardDescription>Cumulative completed tasks</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Area
              type="monotone"
              dataKey="completed"
              stroke="hsl(var(--primary))"
              fill="hsl(var(--primary))"
              fillOpacity={0.2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
```

### TasksByStatusChart Component
```tsx
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

export function TasksByStatusChart() {
  const data = [
    { name: 'To Do', value: 8, color: '#3b82f6' },
    { name: 'In Progress', value: 7, color: '#f97316' },
    { name: 'Review', value: 5, color: '#a855f7' },
    { name: 'Done', value: 12, color: '#22c55e' },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tasks by Status</CardTitle>
        <CardDescription>Current distribution</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={(entry) => `${entry.name}: ${entry.value}`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
```

### TeamVelocityChart Component
```tsx
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export function TeamVelocityChart() {
  const data = [
    { week: 'Week 1', completed: 4, planned: 6 },
    { week: 'Week 2', completed: 7, planned: 8 },
    { week: 'Week 3', completed: 6, planned: 7 },
    { week: 'Week 4', completed: 8, planned: 9 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Team Velocity</CardTitle>
        <CardDescription>Completed vs planned tasks per week</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="week" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="planned" fill="#94a3b8" name="Planned" />
            <Bar dataKey="completed" fill="hsl(var(--primary))" name="Completed" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
```

### BurndownChart Component
```tsx
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export function BurndownChart() {
  const data = [
    { day: 'Day 1', remaining: 30, ideal: 30 },
    { day: 'Day 5', remaining: 26, ideal: 24 },
    { day: 'Day 10', remaining: 20, ideal: 18 },
    { day: 'Day 15', remaining: 14, ideal: 12 },
    { day: 'Day 20', remaining: 8, ideal: 6 },
    { day: 'Day 25', remaining: 3, ideal: 0 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sprint Burndown</CardTitle>
        <CardDescription>Remaining tasks vs ideal burndown (mock sprint)</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="ideal"
              stroke="#94a3b8"
              strokeDasharray="5 5"
              name="Ideal"
            />
            <Line
              type="monotone"
              dataKey="remaining"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              name="Actual"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
```

### OverdueTasksTable Component
```tsx
export function OverdueTasksTable() {
  const overdueTasks = MOCK_TASKS.filter(task =>
    new Date(task.dueDate) < new Date() && task.status !== 'done'
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Overdue Tasks</CardTitle>
        <CardDescription>{overdueTasks.length} tasks need attention</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Task</TableHead>
              <TableHead>Assignee</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Days Overdue</TableHead>
              <TableHead>Priority</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {overdueTasks.map(task => {
              const daysOverdue = differenceInDays(new Date(), new Date(task.dueDate));

              return (
                <TableRow key={task.id}>
                  <TableCell>
                    <p className="font-medium">{task.title}</p>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="w-6 h-6">
                        <AvatarFallback className="text-xs">
                          {task.assignee.substring(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm">{task.assignee}</span>
                    </div>
                  </TableCell>
                  <TableCell>{format(new Date(task.dueDate), 'MMM d, yyyy')}</TableCell>
                  <TableCell>
                    <Badge variant="destructive">{daysOverdue} days</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={priorityVariant[task.priority]}>
                      {task.priority}
                    </Badge>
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

---

## Implementation Steps

### Step 1: Update Projects.tsx with Tabs
```tsx
// client/src/app/features/projects/Projects.tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";

export default function Projects() {
  const [tasks, setTasks] = useState<Task[]>(MOCK_TASKS);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  return (
    <>
      <div className="mb-6">
        <h1 className="text-3xl font-semibold mb-2">Project Board</h1>
        <p className="text-muted-foreground">
          Manage tasks and track project progress
        </p>
      </div>

      <Tabs defaultValue="board" className="space-y-6">
        <TabsList>
          <TabsTrigger value="board">Board</TabsTrigger>
          <TabsTrigger value="list">List</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="calendar">Calendar</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="board">
          <KanbanBoard
            tasks={tasks}
            onTaskMove={handleTaskMove}
            onTaskClick={setSelectedTask}
          />
        </TabsContent>

        <TabsContent value="list">
          <TaskListView tasks={tasks} />
        </TabsContent>

        <TabsContent value="timeline">
          <TimelineView tasks={tasks} />
        </TabsContent>

        <TabsContent value="calendar">
          <TaskCalendarView tasks={tasks} />
        </TabsContent>

        <TabsContent value="reports">
          <ProjectReports tasks={tasks} />
        </TabsContent>
      </Tabs>

      <TaskDetailDialog
        task={selectedTask}
        open={!!selectedTask}
        onClose={() => setSelectedTask(null)}
      />
    </>
  );
}
```

### Step 2: Create New Components
1. List View components (TaskListView, TaskRow, BulkActionsBar)
2. Timeline components (TimelineView, GanttChart)
3. Calendar components (TaskCalendarView)
4. Reports components (all chart components)

### Step 3: Extend Mock Data
Add 24-30 more tasks with:
- startDate for timeline view
- subtasks/completedSubtasks for progress
- More variety in assignees, priorities, tags

### Step 4: Enhance Board Tab
- Add filters
- Enhance task cards with more details

### Step 5: Testing
- [ ] All 5 tabs navigate correctly
- [ ] Mock data displays properly in all views
- [ ] Timeline/Gantt renders correctly
- [ ] Calendar shows tasks on correct dates
- [ ] Charts render with proper data
- [ ] Responsive on mobile
- [ ] Dark mode support

---

## Component Dependencies

**Already Available:**
- @dnd-kit/* (for Board drag-and-drop)
- recharts (for all charts)
- date-fns (for date calculations)
- Calendar component from Calendar feature (reuse)
- All shadcn/ui components

**No new dependencies needed!**

---

## Success Criteria

- ✅ 5 tabs implemented and functional
- ✅ 30+ tasks in mock data with realistic variety
- ✅ List view with sortable columns and bulk actions
- ✅ Timeline view with Gantt chart visualization
- ✅ Calendar view showing tasks by due date
- ✅ Reports with 5 chart components
- ✅ Enhanced Board with filters
- ✅ Responsive design
- ✅ Dark mode support
- ✅ No TypeScript errors

---

## Estimated Effort

- Tab structure setup: 1 hour
- List View tab: 3-4 hours
- Timeline tab (Gantt): 4-5 hours
- Calendar tab: 2-3 hours
- Reports tab: 4-5 hours
- Board enhancements: 2 hours
- Mock data extension: 1-2 hours
- Testing and polish: 2-3 hours

**Total: ~20-25 hours**
