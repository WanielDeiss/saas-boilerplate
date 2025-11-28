// client/src/app/features/projects/components/KanbanBoard.tsx
import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  DndContext,
  DragOverlay,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  TouchSensor,
  MouseSensor,
  PointerSensor,
  useDroppable,
  defaultDropAnimationSideEffects,
  DropAnimation,
  closestCorners,
  pointerWithin,
  MeasuringStrategy,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  horizontalListSortingStrategy,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/shared/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/shared/components/ui/dropdown-menu";
import { Calendar, Flag, Plus, MoreHorizontal, Trash2, ArrowLeft, ArrowRight } from "lucide-react";
import { format, isBefore, isToday } from "date-fns";
import type { Task, Column } from "../Projects";

interface KanbanBoardProps {
  tasks: Task[];
  columns: Column[];
  onTaskMove: (taskId: string, newStatus: string) => void;
  onColumnMove: (oldIndex: number, newIndex: number) => void;
  onTaskClick: (task: Task) => void;
  onAddColumn: (title: string) => void;
  onDeleteColumn: (columnId: string) => void;
}

export function KanbanBoard({
  tasks,
  columns,
  onTaskMove,
  onColumnMove,
  onTaskClick,
  onAddColumn,
  onDeleteColumn,
}: KanbanBoardProps) {
  const { t } = useTranslation();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeType, setActiveType] = useState<"Task" | "Column" | null>(null);
  const [isAddColumnOpen, setIsAddColumnOpen] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor),
    useSensor(MouseSensor)
  );

  const columnIds = useMemo(() => columns.map((c) => c.id), [columns]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
    setActiveType(event.active.data.current?.type || null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) {
      setActiveId(null);
      setActiveType(null);
      return;
    }

    // Handling Column Drag
    if (activeType === "Column") {
      if (active.id !== over.id) {
        const oldIndex = columns.findIndex((c) => c.id === active.id);
        const newIndex = columns.findIndex((c) => c.id === over.id);
        onColumnMove(oldIndex, newIndex);
      }
    }
    
    // Handling Task Drag
    if (activeType === "Task") {
      const activeTask = tasks.find((t) => t.id === active.id);
      if (!activeTask) return;

      // Find the target column ID
      let targetColumnId = over.id as string;
      
      // Check if over.id is a task ID (dropped on another task)
      const overTask = tasks.find((t) => t.id === over.id);
      if (overTask) {
        targetColumnId = overTask.status;
      }

      // Check if dropping into a column container
      if (activeTask.status !== targetColumnId) {
        // Verify targetColumnId is a valid column
        if (columns.some((c) => c.id === targetColumnId)) {
          onTaskMove(activeTask.id, targetColumnId);
        }
      }
    }

    setActiveId(null);
    setActiveType(null);
  };

  const handleAddColumnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newColumnTitle.trim()) {
      onAddColumn(newColumnTitle.trim());
      setNewColumnTitle("");
      setIsAddColumnOpen(false);
    }
  };

  const handleMoveColumn = (columnId: string, direction: 'left' | 'right') => {
    const currentIndex = columns.findIndex(c => c.id === columnId);
    if (currentIndex === -1) return;

    const newIndex = direction === 'left' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= columns.length) return;

    onColumnMove(currentIndex, newIndex);
  };

  const activeTask = activeType === "Task" && activeId ? tasks.find((t) => t.id === activeId) : null;
  const activeColumn = activeType === "Column" && activeId ? columns.find((c) => c.id === activeId) : null;

  const dropAnimation: DropAnimation = {
    sideEffects: defaultDropAnimationSideEffects({
      styles: {
        active: {
          opacity: '0.5',
        },
      },
    }),
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      measuring={{
        droppable: {
          strategy: MeasuringStrategy.Always,
        },
      }}
    >
      {/* 
          Remove specific height calculation to avoid double scrollbars.
          Instead, we rely on the parent container or use h-full if the parent has a defined height.
          'h-full' will take the available space in the TabsContent.
          We use 'overflow-x-auto' to scroll horizontally only when needed.
      */}
      <div className="flex h-full gap-4 items-start overflow-x-auto pb-2 px-1 snap-x snap-mandatory">
        <SortableContext items={columnIds} strategy={horizontalListSortingStrategy}>
          {columns.map((column, index) => (
            <KanbanColumn
              key={column.id}
              column={column}
              tasks={tasks.filter((t) => t.status === column.id)}
              onTaskClick={onTaskClick}
              onDeleteColumn={onDeleteColumn}
              onMoveLeft={() => handleMoveColumn(column.id, 'left')}
              onMoveRight={() => handleMoveColumn(column.id, 'right')}
              isFirst={index === 0}
              isLast={index === columns.length - 1}
            />
          ))}
        </SortableContext>
        
        {/* Add Column Button */}
        <div className="min-w-[280px] max-w-[280px] shrink-0 snap-center">
          <Button
            variant="outline"
            className="w-full h-[50px] border-dashed"
            onClick={() => setIsAddColumnOpen(true)}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Column
          </Button>
        </div>
      </div>

      <DragOverlay dropAnimation={dropAnimation}>
        {activeTask && <TaskCard task={activeTask} />}
        {activeColumn && (
            <div className="w-[280px] opacity-80 cursor-grabbing">
               <Card className={`border-none shadow-lg ${activeColumn.color}`}>
                 <CardHeader className="p-3">
                    <CardTitle className="text-sm font-semibold flex items-center justify-between">
                        <span>{t(activeColumn.title as any)}</span>
                        <Badge variant="secondary">{tasks.filter(t => t.status === activeColumn.id).length}</Badge>
                    </CardTitle>
                 </CardHeader>
               </Card>
            </div>
        )}
      </DragOverlay>

      {/* Add Column Dialog */}
      <Dialog open={isAddColumnOpen} onOpenChange={setIsAddColumnOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Column</DialogTitle>
            <DialogDescription>
              Create a new lane for your Kanban board.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddColumnSubmit}>
            <div className="grid gap-4 py-4">
              <Input
                id="name"
                placeholder="Column Name (e.g. Q&A)"
                value={newColumnTitle}
                onChange={(e) => setNewColumnTitle(e.target.value)}
                autoFocus
              />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={!newColumnTitle.trim()}>
                Add Column
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DndContext>
  );
}

interface KanbanColumnProps {
  column: Column;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onDeleteColumn: (columnId: string) => void;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  isFirst: boolean;
  isLast: boolean;
}

function KanbanColumn({ 
  column, 
  tasks, 
  onTaskClick, 
  onDeleteColumn,
  onMoveLeft,
  onMoveRight,
  isFirst,
  isLast
}: KanbanColumnProps) {
  const { t } = useTranslation();
  
  // Sortable hook for the column itself
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.id,
    data: { type: "Column", column },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div 
        ref={setNodeRef} 
        style={style} 
        className="flex flex-col min-w-[280px] max-w-[280px] shrink-0 gap-2 h-full snap-center"
    >
      <Card className={`border-none shadow-none ${column.color} flex flex-col h-full max-h-full`}>
        {/* Drag Handle is on the Header */}
        <CardHeader className="p-3 pb-0 shrink-0 cursor-grab active:cursor-grabbing" {...attributes} {...listeners}>
          <CardTitle className="text-sm font-semibold flex items-center justify-between">
            <span className="truncate pr-2">{t(column.title as any)}</span>
            <div className="flex items-center gap-1">
              <Badge variant="secondary" className="text-xs bg-background/50">
                {tasks.length}
              </Badge>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6 hover:bg-background/50"
                        onPointerDown={(e) => e.stopPropagation()} // Prevent drag start
                        onClick={(e) => e.stopPropagation()} 
                    >
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem disabled={isFirst} onClick={onMoveLeft}>
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Move Left
                    </DropdownMenuItem>
                    <DropdownMenuItem disabled={isLast} onClick={onMoveRight}>
                      <ArrowRight className="mr-2 h-4 w-4" />
                      Move Right
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                        className="text-red-600 focus:text-red-600 cursor-pointer"
                        onClick={() => onDeleteColumn(column.id)}
                    >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete Column
                    </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </CardTitle>
        </CardHeader>
        
        {/* Content Area - Scrollable */}
        <CardContent className="p-3 flex flex-col gap-2 overflow-y-auto flex-1 min-h-0">
          <SortableContext
            items={tasks.map((t) => t.id)}
            strategy={verticalListSortingStrategy}
          >
            {tasks.map((task) => (
              <SortableTask
                key={task.id}
                task={task}
                onClick={() => onTaskClick(task)}
              />
            ))}
          </SortableContext>
          
          {tasks.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground/50 text-xs border-2 border-dashed border-muted/20 rounded-md m-1">
              <span>Drop items here</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

interface SortableTaskProps {
  task: Task;
  onClick: () => void;
}

function SortableTask({ task, onClick }: SortableTaskProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: { type: "Task", task },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <TaskCard task={task} onClick={onClick} />
    </div>
  );
}

function TaskCard({ task, onClick }: { task: Task; onClick?: () => void }) {
  const { t } = useTranslation();
  
  const getPriorityColor = (priority: Task["priority"]) => {
    switch (priority) {
      case "high": return "text-red-600 dark:text-red-400";
      case "medium": return "text-orange-600 dark:text-orange-400";
      case "low": return "text-green-600 dark:text-green-400";
    }
  };

  const getDueDateStatus = (dueDate: string) => {
    const date = new Date(dueDate);
    if (isToday(date)) return { label: t("projects.kanban.dueToday"), color: "text-orange-600 dark:text-orange-400" };
    if (isBefore(date, new Date())) return { label: t("projects.kanban.overdue"), color: "text-red-600 dark:text-red-400" };
    return { label: format(date, "MMM d"), color: "text-muted-foreground" };
  };

  const dueStatus = getDueDateStatus(task.dueDate);

  return (
    <Card
      className="hover:shadow-md transition-all duration-200 cursor-grab active:cursor-grabbing group bg-card shrink-0"
      onClick={onClick}
    >
      <CardContent className="p-3 space-y-2">
        {/* Priority & Tags */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
             <Flag className={`h-3 w-3 ${getPriorityColor(task.priority)}`} />
             <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">{task.priority}</span>
          </div>
        </div>

        {/* Title */}
        <h4 className="font-medium text-sm leading-snug group-hover:text-primary transition-colors">
          {task.title}
        </h4>
        
        {/* Tags */}
         <div className="flex flex-wrap gap-1">
            {task.tags.slice(0, 2).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-[10px] px-1.5 h-5 font-normal text-muted-foreground bg-muted/50">
                {tag}
              </Badge>
            ))}
            {task.tags.length > 2 && (
               <Badge variant="secondary" className="text-[10px] px-1.5 h-5 font-normal text-muted-foreground bg-muted/50">
                 +{task.tags.length - 2}
               </Badge>
            )}
          </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-xs pt-1">
          <div className="flex items-center gap-1.5">
            <Avatar className="h-5 w-5 border">
              <AvatarFallback className="text-[9px] bg-muted">
                {task.assignee.substring(0, 2)}
              </AvatarFallback>
            </Avatar>
            <span className="text-muted-foreground truncate max-w-[80px]">{task.assignee.split(' ')[0]}</span>
          </div>
          <div className={`flex items-center gap-1 ${dueStatus.color}`}>
            <Calendar className="h-3 w-3" />
            <span className="text-[10px]">{dueStatus.label}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
