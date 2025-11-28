import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Badge } from "@/shared/components/ui/badge";
import { ScrollArea } from "@/shared/components/ui/scroll-area";
import { formatDistanceToNow } from "date-fns";
import { FileText, CheckCircle, Upload, UserPlus, Mail } from "lucide-react";

const activityIcons = {
  task: CheckCircle,
  file: Upload,
  contact: UserPlus,
  email: Mail,
};

const activityColors = {
  task: "bg-green-500",
  file: "bg-blue-500",
  contact: "bg-purple-500",
  email: "bg-orange-500",
};

export function ActivityFeed() {
  const { t } = useTranslation();

  const MOCK_ACTIVITIES = [
    { id: "1", type: "task", description: t("dashboard.completedTask", { task: "Design new landing page" }), user: "You", timestamp: new Date(Date.now() - 1000 * 60 * 30) },
    { id: "2", type: "file", description: t("dashboard.uploadedFile", { file: "presentation.pdf" }), user: "Sarah J.", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2) },
    { id: "3", type: "contact", description: t("dashboard.addedContact", { contact: "James Wilson" }), user: "Michael C.", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4) },
    { id: "4", type: "email", description: t("dashboard.sentEmailTemplate", { template: "Welcome New Lead" }), user: "You", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6) },
    { id: "5", type: "task", description: t("dashboard.createdTask", { task: "API documentation" }), user: "Emily R.", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8) },
    { id: "6", type: "file", description: t("dashboard.sharedFile", { file: "Q4-report.xlsx" }), user: "David K.", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12) },
    { id: "7", type: "contact", description: t("dashboard.updatedContact", { contact: "Acme Corp" }), user: "Lisa A.", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24) },
    { id: "8", type: "task", description: t("dashboard.completedTask", { task: "Fix mobile navigation bug" }), user: "You", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 30) },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("dashboard.activityFeed")}</CardTitle>
        <CardDescription>{t("dashboard.timelineActivities")}</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[600px] pr-4">
          <div className="space-y-4">
            {MOCK_ACTIVITIES.map((activity, index) => {
              const Icon = activityIcons[activity.type as keyof typeof activityIcons];
              const colorClass = activityColors[activity.type as keyof typeof activityColors];

              return (
                <div key={activity.id} className="flex gap-4">
                  {/* Timeline marker */}
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 ${colorClass} rounded-full flex items-center justify-center flex-shrink-0`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    {index < MOCK_ACTIVITIES.length - 1 && (
                      <div className="w-0.5 h-full bg-border mt-2" />
                    )}
                  </div>

                  {/* Activity content */}
                  <div className="flex-1 pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium">{activity.description}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Avatar className="w-5 h-5">
                            <AvatarFallback className="text-xs">
                              {activity.user.substring(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs text-muted-foreground">{activity.user}</span>
                          <span className="text-xs text-muted-foreground">•</span>
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
                          </span>
                        </div>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {activity.type}
                      </Badge>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
