import { Card, CardContent } from "@/shared/components/ui/card";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Badge } from "@/shared/components/ui/badge";
import {
  UserPlus,
  UserMinus,
  Shield,
  CheckCircle,
  FileText,
  FolderOpen,
  Settings,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useTranslation } from "react-i18next";

interface Activity {
  id: string;
  type: "member_added" | "member_removed" | "role_changed" | "task_completed" | "file_uploaded" | "project_created" | "settings_changed";
  user: {
    name: string;
    avatar: string;
  };
  description: string;
  timestamp: Date;
  metadata?: {
    role?: string;
    projectName?: string;
    fileName?: string;
  };
}

const MOCK_ACTIVITIES: Activity[] = [
  {
    id: "a1",
    type: "member_added",
    user: { name: "You", avatar: "YO" },
    description: "invited David Kim to the team",
    timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
  },
  {
    id: "a2",
    type: "task_completed",
    user: { name: "Sarah Johnson", avatar: "SJ" },
    description: "completed task 'Design new landing page'",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
  },
  {
    id: "a3",
    type: "project_created",
    user: { name: "Michael Chen", avatar: "MC" },
    description: "created project 'Mobile App Redesign'",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4), // 4 hours ago
    metadata: { projectName: "Mobile App Redesign" },
  },
  {
    id: "a4",
    type: "role_changed",
    user: { name: "You", avatar: "YO" },
    description: "changed Sarah Johnson's role to Admin",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8), // 8 hours ago
    metadata: { role: "Admin" },
  },
  {
    id: "a5",
    type: "file_uploaded",
    user: { name: "Emily Rodriguez", avatar: "ER" },
    description: "uploaded file 'Q4-report.pdf'",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12), // 12 hours ago
    metadata: { fileName: "Q4-report.pdf" },
  },
  {
    id: "a6",
    type: "task_completed",
    user: { name: "Michael Chen", avatar: "MC" },
    description: "completed task 'API documentation'",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 18), // 18 hours ago
  },
  {
    id: "a7",
    type: "settings_changed",
    user: { name: "You", avatar: "YO" },
    description: "updated team settings",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
  },
  {
    id: "a8",
    type: "member_added",
    user: { name: "You", avatar: "YO" },
    description: "invited Emily Rodriguez to the team",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 36), // 1.5 days ago
  },
  {
    id: "a9",
    type: "project_created",
    user: { name: "Sarah Johnson", avatar: "SJ" },
    description: "created project 'Customer Dashboard'",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48), // 2 days ago
    metadata: { projectName: "Customer Dashboard" },
  },
  {
    id: "a10",
    type: "task_completed",
    user: { name: "Emily Rodriguez", avatar: "ER" },
    description: "completed task 'User research interviews'",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 60), // 2.5 days ago
  },
];

export function ActivityLog() {
  const { t } = useTranslation();

  const getActivityIcon = (type: Activity["type"]) => {
    switch (type) {
      case "member_added": return <UserPlus className="w-4 h-4" />;
      case "member_removed": return <UserMinus className="w-4 h-4" />;
      case "role_changed": return <Shield className="w-4 h-4" />;
      case "task_completed": return <CheckCircle className="w-4 h-4" />;
      case "file_uploaded": return <FileText className="w-4 h-4" />;
      case "project_created": return <FolderOpen className="w-4 h-4" />;
      case "settings_changed": return <Settings className="w-4 h-4" />;
    }
  };

  const getActivityColor = (type: Activity["type"]) => {
    switch (type) {
      case "member_added": return "bg-green-500";
      case "member_removed": return "bg-red-500";
      case "role_changed": return "bg-purple-500";
      case "task_completed": return "bg-blue-500";
      case "file_uploaded": return "bg-orange-500";
      case "project_created": return "bg-indigo-500";
      case "settings_changed": return "bg-gray-500";
    }
  };

  const getActivityBadge = (type: Activity["type"]) => {
    switch (type) {
      case "member_added": return t("team.memberAdded");
      case "member_removed": return t("team.memberRemoved");
      case "role_changed": return t("team.roleChanged");
      case "task_completed": return t("team.task");
      case "file_uploaded": return t("team.file");
      case "project_created": return t("team.project");
      case "settings_changed": return t("team.settings");
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-4">
          {MOCK_ACTIVITIES.map((activity, index) => (
            <div key={activity.id} className="flex gap-4">
              {/* Timeline marker */}
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 ${getActivityColor(activity.type)} rounded-full flex items-center justify-center flex-shrink-0`}>
                  {getActivityIcon(activity.type)}
                  {getActivityIcon(activity.type) && (
                    <span className="text-white">
                      {getActivityIcon(activity.type)}
                    </span>
                  )}
                </div>
                {index < MOCK_ACTIVITIES.length - 1 && (
                  <div className="w-0.5 h-full bg-border mt-2" />
                )}
              </div>

              {/* Activity content */}
              <div className="flex-1 pb-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Avatar className="w-6 h-6">
                      <AvatarFallback className="text-xs">
                        {activity.user.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-sm">{activity.user.name}</span>
                      <span className="text-sm text-muted-foreground">{activity.description}</span>
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-xs whitespace-nowrap">
                    {getActivityBadge(activity.type)}
                  </Badge>
                </div>

                {/* Metadata */}
                {activity.metadata && (
                  <div className="flex flex-wrap gap-2 mb-2">
                    {activity.metadata.role && (
                      <Badge variant="outline" className="text-xs">
                        {activity.metadata.role}
                      </Badge>
                    )}
                    {activity.metadata.projectName && (
                      <Badge variant="outline" className="text-xs">
                        {activity.metadata.projectName}
                      </Badge>
                    )}
                    {activity.metadata.fileName && (
                      <Badge variant="outline" className="text-xs">
                        {activity.metadata.fileName}
                      </Badge>
                    )}
                  </div>
                )}

                <p className="text-xs text-muted-foreground">
                  {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
