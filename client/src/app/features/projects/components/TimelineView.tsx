import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { format, differenceInDays } from "date-fns";
import type { Task } from "../Projects";

interface TimelineViewProps {
  tasks: Task[];
}

export function TimelineView({ tasks }: TimelineViewProps) {
  // Simple timeline visualization
  const startDate = new Date();
  startDate.setDate(1); // First of current month
  const endDate = new Date();
  endDate.setMonth(endDate.getMonth() + 2); // 2 months from now

  const totalDays = differenceInDays(endDate, startDate);

  const getTaskPosition = (task: Task) => {
    const taskDate = new Date(task.dueDate);
    const daysFromStart = differenceInDays(taskDate, startDate);
    const left = (daysFromStart / totalDays) * 100;

    return {
      left: `${Math.max(0, Math.min(95, left))}%`,
    };
  };

  const statusColor: Record<string, string> = {
    "todo": "bg-blue-500",
    "in-progress": "bg-orange-500",
    "review": "bg-purple-500",
    "done": "bg-green-500",
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Timeline View</CardTitle>
          <CardDescription>
            Task timeline from {format(startDate, 'MMM d')} to {format(endDate, 'MMM d, yyyy')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Legend */}
          <div className="flex gap-4 mb-6 text-sm">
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
          </div>

          {/* Timeline */}
          <div className="space-y-4">
            {tasks.map(task => (
              <div key={task.id} className="relative">
                <div className="flex items-center gap-3 mb-2">
                  <Avatar className="w-6 h-6">
                    <AvatarFallback className="text-xs">
                      {task.assignee.substring(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{task.title}</p>
                    <p className="text-xs text-muted-foreground">
                      Due {format(new Date(task.dueDate), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {task.priority}
                  </Badge>
                </div>

                {/* Timeline bar */}
                <div className="relative h-8 bg-muted rounded-lg overflow-hidden">
                  <div
                    className={`absolute top-0 left-0 h-full w-2 ${statusColor[task.status]}`}
                    style={getTaskPosition(task)}
                  >
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-current border-2 border-background" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Today marker */}
          <div className="relative mt-4">
            <div className="text-xs text-muted-foreground text-center">
              Today: {format(new Date(), 'MMM d, yyyy')}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
