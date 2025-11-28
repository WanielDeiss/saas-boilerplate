/**
 * Projects / Kanban Board - DEMO FEATURE
 *
 * Demonstrates drag-and-drop task management with multiple views.
 * UI complete with mock data. Add backend API for production use.
 */

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { arrayMove } from "@dnd-kit/sortable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { KanbanBoard } from "./components/KanbanBoard";
import { TaskDetailDialog } from "./components/TaskDetailDialog";
import { TaskListView } from "./components/TaskListView";
import { TimelineView } from "./components/TimelineView";
import { TaskCalendarView } from "./components/TaskCalendarView";
import { ProjectReports } from "./components/ProjectReports";

export interface Task {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: "low" | "medium" | "high";
  assignee: string;
  dueDate: string;
  tags: string[];
}

export interface Column {
  id: string;
  title: string;
  color: string;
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

const INITIAL_COLUMNS: Column[] = [
  { id: "todo", title: "projects.kanban.todo", color: "bg-gray-100 dark:bg-gray-900/20" },
  { id: "in-progress", title: "projects.kanban.inProgress", color: "bg-blue-100 dark:bg-blue-900/20" },
  { id: "review", title: "projects.kanban.review", color: "bg-purple-100 dark:bg-purple-900/20" },
  { id: "done", title: "projects.kanban.done", color: "bg-green-100 dark:bg-green-900/20" },
];

export default function Projects() {
  const { t } = useTranslation();
  const [tasks, setTasks] = useState<Task[]>(MOCK_TASKS);
  const [columns, setColumns] = useState<Column[]>(INITIAL_COLUMNS);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const handleTaskMove = (taskId: string, newStatus: string) => {
    setTasks(tasks.map(task =>
      task.id === taskId ? { ...task, status: newStatus } : task
    ));
  };

  const handleColumnMove = (oldIndex: number, newIndex: number) => {
    setColumns((items) => arrayMove(items, oldIndex, newIndex));
  };

  const handleAddColumn = (title: string) => {
    const baseId = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    let newId = baseId || 'column';
    let counter = 1;
    
    while (columns.some(c => c.id === newId)) {
      newId = `${baseId}-${counter}`;
      counter++;
    }

    const newColumn: Column = {
      id: newId,
      title,
      color: "bg-gray-100 dark:bg-gray-900/20"
    };
    
    setColumns([...columns, newColumn]);
  };

  const handleDeleteColumn = (columnId: string) => {
    // Remove column and all tasks within it
    setColumns(columns.filter(c => c.id !== columnId));
    setTasks(tasks.filter(t => t.status !== columnId));
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(tasks.filter(t => t.id !== taskId));
    setSelectedTask(null);
  };

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col">
      <div className="mb-6 flex-shrink-0">
        <h1 className="text-3xl font-semibold mb-2">{t("projects.title")}</h1>
        <p className="text-muted-foreground">
          {t("projects.description")}
        </p>
      </div>

      <Tabs defaultValue="board" className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="flex-shrink-0 mb-4">
          <TabsTrigger value="board">{t("projects.tabs.board")}</TabsTrigger>
          <TabsTrigger value="list">{t("projects.tabs.list")}</TabsTrigger>
          <TabsTrigger value="timeline">{t("projects.tabs.timeline")}</TabsTrigger>
          <TabsTrigger value="calendar">{t("projects.tabs.calendar")}</TabsTrigger>
          <TabsTrigger value="reports">{t("projects.tabs.reports")}</TabsTrigger>
        </TabsList>

        <TabsContent value="board" className="flex-1 overflow-hidden mt-0 data-[state=inactive]:hidden">
          <KanbanBoard
            tasks={tasks}
            columns={columns}
            onTaskMove={handleTaskMove}
            onColumnMove={handleColumnMove}
            onTaskClick={setSelectedTask}
            onAddColumn={handleAddColumn}
            onDeleteColumn={handleDeleteColumn}
          />
        </TabsContent>

        <TabsContent value="list" className="overflow-auto mt-0">
          <TaskListView tasks={tasks} onTaskClick={setSelectedTask} />
        </TabsContent>

        <TabsContent value="timeline" className="overflow-auto mt-0">
          <TimelineView tasks={tasks} />
        </TabsContent>

        <TabsContent value="calendar" className="overflow-auto mt-0">
          <TaskCalendarView tasks={tasks} onTaskClick={setSelectedTask} />
        </TabsContent>

        <TabsContent value="reports" className="overflow-auto mt-0">
          <ProjectReports tasks={tasks} />
        </TabsContent>
      </Tabs>

      <TaskDetailDialog
        task={selectedTask}
        open={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        onDelete={(taskId) => handleDeleteTask(taskId)}
      />
    </div>
  );
}
