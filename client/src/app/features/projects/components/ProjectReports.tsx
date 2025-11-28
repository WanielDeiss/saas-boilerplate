import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { StatCard } from "@/shared/components/patterns/StatCard";
import { ListTodo, CheckCircle2, Clock, TrendingUp, Flag, User } from "lucide-react";
import type { Task } from "../Projects";

interface ProjectReportsProps {
  tasks: Task[];
}

export function ProjectReports({ tasks }: ProjectReportsProps) {
  // Calculate stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === "done").length;
  const inProgressTasks = tasks.filter(t => t.status === "in-progress").length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Tasks by status for distribution
  const todoTasks = tasks.filter(t => t.status === "todo").length;
  const reviewTasks = tasks.filter(t => t.status === "review").length;

  // Tasks by priority
  const highPriorityTasks = tasks.filter(t => t.priority === "high").length;
  const mediumPriorityTasks = tasks.filter(t => t.priority === "medium").length;
  const lowPriorityTasks = tasks.filter(t => t.priority === "low").length;

  // Team performance - count tasks per assignee
  const tasksByAssignee = tasks.reduce((acc, task) => {
    acc[task.assignee] = (acc[task.assignee] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const teamPerformance = Object.entries(tasksByAssignee).map(([assignee, count]) => ({
    assignee,
    count,
    completed: tasks.filter(t => t.assignee === assignee && t.status === "done").length,
  }));

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Key Metrics - StatCard Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Tasks"
          value={totalTasks}
          icon={ListTodo}
          iconColor="text-blue-600 dark:text-blue-400"
        />
        <StatCard
          label="Completed Tasks"
          value={completedTasks}
          icon={CheckCircle2}
          iconColor="text-green-600 dark:text-green-400"
        />
        <StatCard
          label="In Progress"
          value={inProgressTasks}
          icon={Clock}
          iconColor="text-orange-600 dark:text-orange-400"
        />
        <StatCard
          label="Completion Rate"
          value={`${completionRate}%`}
          icon={TrendingUp}
          iconColor="text-purple-600 dark:text-purple-400"
        />
      </div>

      {/* Tasks by Status Section */}
      <Card className="animate-in fade-in duration-500" style={{ animationDelay: "100ms" }}>
        <CardHeader>
          <CardTitle>Tasks by Status</CardTitle>
          <CardDescription>Distribution of tasks across workflow stages</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* To Do */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">To Do</span>
              <span className="font-medium">{todoTasks} tasks</span>
            </div>
            <div className="h-2 bg-accent rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-500 ease-out"
                style={{ width: totalTasks > 0 ? `${(todoTasks / totalTasks) * 100}%` : '0%' }}
              />
            </div>
          </div>

          {/* In Progress */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">In Progress</span>
              <span className="font-medium">{inProgressTasks} tasks</span>
            </div>
            <div className="h-2 bg-accent rounded-full overflow-hidden">
              <div
                className="h-full bg-orange-600 dark:bg-orange-500 transition-all duration-500 ease-out"
                style={{ width: totalTasks > 0 ? `${(inProgressTasks / totalTasks) * 100}%` : '0%', animationDelay: "50ms" }}
              />
            </div>
          </div>

          {/* Review */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Review</span>
              <span className="font-medium">{reviewTasks} tasks</span>
            </div>
            <div className="h-2 bg-accent rounded-full overflow-hidden">
              <div
                className="h-full bg-purple-600 dark:bg-purple-500 transition-all duration-500 ease-out"
                style={{ width: totalTasks > 0 ? `${(reviewTasks / totalTasks) * 100}%` : '0%', animationDelay: "100ms" }}
              />
            </div>
          </div>

          {/* Done */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Done</span>
              <span className="font-medium">{completedTasks} tasks</span>
            </div>
            <div className="h-2 bg-accent rounded-full overflow-hidden">
              <div
                className="h-full bg-green-600 dark:bg-green-500 transition-all duration-500 ease-out"
                style={{ width: totalTasks > 0 ? `${(completedTasks / totalTasks) * 100}%` : '0%', animationDelay: "150ms" }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tasks by Priority Section */}
      <Card className="animate-in fade-in duration-500" style={{ animationDelay: "200ms" }}>
        <CardHeader>
          <CardTitle>Tasks by Priority</CardTitle>
          <CardDescription>Priority distribution of all tasks</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* High Priority */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Flag className="h-4 w-4 text-red-600 dark:text-red-400" />
                <span className="text-muted-foreground">High Priority</span>
              </div>
              <span className="font-medium">{highPriorityTasks} tasks</span>
            </div>
            <div className="h-2 bg-accent rounded-full overflow-hidden">
              <div
                className="h-full bg-red-600 dark:bg-red-500 transition-all duration-500 ease-out"
                style={{ width: totalTasks > 0 ? `${(highPriorityTasks / totalTasks) * 100}%` : '0%' }}
              />
            </div>
          </div>

          {/* Medium Priority */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Flag className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                <span className="text-muted-foreground">Medium Priority</span>
              </div>
              <span className="font-medium">{mediumPriorityTasks} tasks</span>
            </div>
            <div className="h-2 bg-accent rounded-full overflow-hidden">
              <div
                className="h-full bg-orange-600 dark:bg-orange-500 transition-all duration-500 ease-out"
                style={{ width: totalTasks > 0 ? `${(mediumPriorityTasks / totalTasks) * 100}%` : '0%', animationDelay: "50ms" }}
              />
            </div>
          </div>

          {/* Low Priority */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Flag className="h-4 w-4 text-green-600 dark:text-green-400" />
                <span className="text-muted-foreground">Low Priority</span>
              </div>
              <span className="font-medium">{lowPriorityTasks} tasks</span>
            </div>
            <div className="h-2 bg-accent rounded-full overflow-hidden">
              <div
                className="h-full bg-green-600 dark:bg-green-500 transition-all duration-500 ease-out"
                style={{ width: totalTasks > 0 ? `${(lowPriorityTasks / totalTasks) * 100}%` : '0%', animationDelay: "100ms" }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Team Performance Section */}
      <div className="animate-in fade-in duration-500" style={{ animationDelay: "300ms" }}>
        <h3 className="text-lg font-semibold mb-4">Team Performance</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {teamPerformance.map((member, index) => (
            <Card
              key={member.assignee}
              className="hover:shadow-md transition-all duration-300 hover:-translate-y-1"
              style={{ animationDelay: `${300 + index * 50}ms` }}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{member.assignee}</p>
                      <p className="text-xs text-muted-foreground">{member.count} tasks assigned</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Completed</span>
                    <span className="font-medium">
                      {member.completed} / {member.count}
                    </span>
                  </div>
                  <div className="h-2 bg-accent rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-500 ease-out"
                      style={{ width: member.count > 0 ? `${(member.completed / member.count) * 100}%` : '0%' }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {member.count > 0 ? Math.round((member.completed / member.count) * 100) : 0}% completion rate
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
