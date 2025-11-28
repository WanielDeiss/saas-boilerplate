import { useState, useMemo } from "react";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Calendar } from "@/shared/components/ui/calendar";
import { format } from "date-fns";
import type { Task } from "../Projects";

interface TaskCalendarViewProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

export function TaskCalendarView({ tasks, onTaskClick }: TaskCalendarViewProps) {
  const [date, setDate] = useState<Date>(new Date());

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

  const tasksForSelectedDate = getTasksForDate(date);

  const priorityColor = {
    high: "bg-red-500",
    medium: "bg-orange-500",
    low: "bg-blue-500",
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
        />

        {/* Legend */}
        <Card className="mt-4">
          <CardContent className="p-4 space-y-2">
            <h3 className="text-sm font-medium mb-2">Priority</h3>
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
          </CardContent>
        </Card>
      </div>

      {/* Right: Tasks for selected date */}
      <div>
        <div className="mb-4">
          <h2 className="text-2xl font-semibold">
            {format(date, 'MMMM d, yyyy')}
          </h2>
          <p className="text-muted-foreground">
            {tasksForSelectedDate.length} task{tasksForSelectedDate.length !== 1 ? 's' : ''} due
          </p>
        </div>

        <div className="space-y-3">
          {tasksForSelectedDate.length === 0 ? (
            <Card className="p-8">
              <div className="text-center text-muted-foreground">
                <p>No tasks due on this date</p>
              </div>
            </Card>
          ) : (
            tasksForSelectedDate.map(task => (
              <Card
                key={task.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => onTaskClick(task)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-2 ${priorityColor[task.priority]}`} />
                    <div className="flex-1">
                      <p className="font-medium">{task.title}</p>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {task.description}
                      </p>
                      <div className="flex gap-2 mt-2">
                        <Badge variant="secondary" className="text-xs">
                          {task.assignee}
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          {task.priority}
                        </Badge>
                        {task.tags.slice(0, 2).map(tag => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
