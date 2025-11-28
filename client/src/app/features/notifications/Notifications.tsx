import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { Switch } from "@/shared/components/ui/switch";
import { Label } from "@/shared/components/ui/label";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { Bell, Check, Trash2, User, DollarSign, AlertCircle, Settings as SettingsIcon, Filter } from "lucide-react";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  category: "system" | "billing" | "user";
  isRead: boolean;
  timestamp: string;
}

// Mock notifications - hardcoded for demonstration
const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "1",
    title: "New user signup",
    message: "Sarah Johnson just created an account",
    type: "info",
    category: "user",
    isRead: false,
    timestamp: "2025-11-13T10:30:00"
  },
  {
    id: "2",
    title: "Payment received",
    message: "Successfully charged $29.00 for Pro plan",
    type: "success",
    category: "billing",
    isRead: false,
    timestamp: "2025-11-13T09:15:00"
  },
  {
    id: "3",
    title: "System update",
    message: "Scheduled maintenance on Nov 15 at 2:00 AM",
    type: "warning",
    category: "system",
    isRead: false,
    timestamp: "2025-11-12T16:45:00"
  },
  {
    id: "4",
    title: "Payment failed",
    message: "Card declined for customer #1234",
    type: "error",
    category: "billing",
    isRead: true,
    timestamp: "2025-11-12T14:20:00"
  },
  {
    id: "5",
    title: "User upgraded",
    message: "Michael Chen upgraded to Enterprise plan",
    type: "success",
    category: "user",
    isRead: true,
    timestamp: "2025-11-11T11:00:00"
  },
  {
    id: "6",
    title: "New team member",
    message: "Emily Rodriguez joined your team",
    type: "info",
    category: "user",
    isRead: true,
    timestamp: "2025-11-11T09:30:00"
  },
  {
    id: "7",
    title: "Invoice generated",
    message: "Invoice #2025-001 has been generated for $99.00",
    type: "info",
    category: "billing",
    isRead: true,
    timestamp: "2025-11-10T15:00:00"
  },
  {
    id: "8",
    title: "System backup completed",
    message: "Daily backup completed successfully",
    type: "success",
    category: "system",
    isRead: true,
    timestamp: "2025-11-10T03:00:00"
  },
  {
    id: "9",
    title: "Trial ending soon",
    message: "Your trial will end in 3 days",
    type: "warning",
    category: "billing",
    isRead: true,
    timestamp: "2025-11-09T12:00:00"
  },
  {
    id: "10",
    title: "Security alert",
    message: "New login from unusual location detected",
    type: "warning",
    category: "system",
    isRead: true,
    timestamp: "2025-11-08T18:45:00"
  },
];

export default function Notifications() {
  const { t } = useTranslation();
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [categoryFilter, setCategoryFilter] = useState<Notification["category"] | "all">("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const filteredNotifications = notifications.filter(n => {
    if (filter === "unread" && n.isRead) return false;
    if (categoryFilter !== "all" && n.category !== categoryFilter) return false;
    return true;
  });

  const markAsRead = (id: string) => {
    setNotifications(notifications.map(n =>
      n.id === id ? { ...n, isRead: true } : n
    ));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, isRead: true })));
  };

  const markSelectedAsRead = () => {
    setNotifications(notifications.map(n =>
      selectedIds.includes(n.id) ? { ...n, isRead: true } : n
    ));
    setSelectedIds([]);
  };

  const deleteNotification = (id: string) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  const deleteSelected = () => {
    setNotifications(notifications.filter(n => !selectedIds.includes(n.id)));
    setSelectedIds([]);
  };

  const toggleSelection = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    setSelectedIds(filteredNotifications.map(n => n.id));
  };

  const deselectAll = () => {
    setSelectedIds([]);
  };

  const getNotificationIcon = (category: Notification["category"]) => {
    switch (category) {
      case "user": return <User className="h-4 w-4" />;
      case "billing": return <DollarSign className="h-4 w-4" />;
      case "system": return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getNotificationColor = (type: Notification["type"]) => {
    switch (type) {
      case "success": return "text-green-600 dark:text-green-400";
      case "warning": return "text-yellow-600 dark:text-yellow-400";
      case "error": return "text-red-600 dark:text-red-400";
      default: return "text-primary";
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <>
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold mb-2 flex items-center gap-3">
              <Bell className="h-8 w-8" />
              {t("notifications.title")}
              {unreadCount > 0 && (
                <Badge variant="destructive">{unreadCount}</Badge>
              )}
            </h1>
            <p className="text-muted-foreground">
              {t("notifications.description")}
            </p>
          </div>
          {unreadCount > 0 && (
            <Button onClick={markAllAsRead} variant="outline">
              <Check className="h-4 w-4 mr-2" />
              {t("notifications.markAllRead")}
            </Button>
          )}
        </div>
      </div>

      <Tabs defaultValue="all" className="w-full space-y-6">
        <TabsList>
          <TabsTrigger value="all">{t("notifications.tabs.allNotifications")}</TabsTrigger>
          <TabsTrigger value="preferences">{t("notifications.tabs.preferences")}</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          {/* Filter Bar */}
          <div className="flex items-center justify-between gap-4">
            <Card className="flex-1">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{t("notifications.filter")}:</span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant={filter === "all" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFilter("all")}
                    >
                      {t("notifications.all")} ({notifications.length})
                    </Button>
                    <Button
                      variant={filter === "unread" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFilter("unread")}
                    >
                      {t("notifications.unread")} ({unreadCount})
                    </Button>
                  </div>
                  <div className="h-4 w-px bg-border" />
                  <div className="flex gap-2">
                    <Button
                      variant={categoryFilter === "all" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCategoryFilter("all")}
                    >
                      {t("notifications.all")}
                    </Button>
                    <Button
                      variant={categoryFilter === "system" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCategoryFilter("system")}
                    >
                      {t("notifications.categories.system")}
                    </Button>
                    <Button
                      variant={categoryFilter === "billing" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCategoryFilter("billing")}
                    >
                      {t("notifications.categories.billing")}
                    </Button>
                    <Button
                      variant={categoryFilter === "user" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCategoryFilter("user")}
                    >
                      {t("notifications.categories.users")}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Bulk Actions */}
          {selectedIds.length > 0 && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {t("notifications.selected", { count: selectedIds.length })}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={markSelectedAsRead}
                    >
                      <Check className="w-4 h-4 mr-2" />
                      {t("notifications.markAsRead")}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={deleteSelected}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      {t("notifications.delete")}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={deselectAll}
                    >
                      {t("notifications.clearSelection")}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Select All */}
          {filteredNotifications.length > 0 && (
            <div className="flex items-center gap-2">
              <Checkbox
                checked={selectedIds.length === filteredNotifications.length && filteredNotifications.length > 0}
                onCheckedChange={(checked) => checked ? selectAll() : deselectAll()}
              />
              <span className="text-sm text-muted-foreground">
                {t("notifications.selectAll")} ({filteredNotifications.length})
              </span>
            </div>
          )}

          {/* Notifications List */}
          <div className="space-y-2">
            {filteredNotifications.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  {t("notifications.noNotificationsFound")}
                </CardContent>
              </Card>
            ) : (
              filteredNotifications.map((notification) => (
                <Card
                  key={notification.id}
                  className={!notification.isRead ? "border-l-4 border-l-primary" : ""}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <Checkbox
                        checked={selectedIds.includes(notification.id)}
                        onCheckedChange={() => toggleSelection(notification.id)}
                      />

                      <div className={`p-2 rounded-lg bg-muted ${getNotificationColor(notification.type)}`}>
                        {getNotificationIcon(notification.category)}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <h4 className="font-semibold mb-1">{notification.title}</h4>
                            <p className="text-sm text-muted-foreground">
                              {notification.message}
                            </p>
                          </div>
                          <div className="flex gap-1">
                            {!notification.isRead && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => markAsRead(notification.id)}
                                title={t("notifications.markAsRead")}
                              >
                                <Check className="h-4 w-4" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteNotification(notification.id)}
                              title={t("notifications.delete")}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="outline" className="capitalize text-xs">
                            {notification.category}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatTimestamp(notification.timestamp)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="preferences">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <SettingsIcon className="w-5 h-5" />
                {t("notifications.notificationPreferences")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold mb-4">{t("notifications.emailNotifications")}</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="email-system">{t("notifications.systemAlerts")}</Label>
                      <p className="text-sm text-muted-foreground">
                        {t("notifications.systemAlertsDesc")}
                      </p>
                    </div>
                    <Switch id="email-system" defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="email-billing">{t("notifications.billingUpdates")}</Label>
                      <p className="text-sm text-muted-foreground">
                        {t("notifications.billingUpdatesDesc")}
                      </p>
                    </div>
                    <Switch id="email-billing" defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="email-user">{t("notifications.userActivity")}</Label>
                      <p className="text-sm text-muted-foreground">
                        {t("notifications.userActivityDesc")}
                      </p>
                    </div>
                    <Switch id="email-user" defaultChecked />
                  </div>
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="font-semibold mb-4">{t("notifications.pushNotifications")}</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="push-critical">{t("notifications.criticalAlertsOnly")}</Label>
                      <p className="text-sm text-muted-foreground">
                        {t("notifications.criticalAlertsDesc")}
                      </p>
                    </div>
                    <Switch id="push-critical" />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="push-all">{t("notifications.allNotificationsOption")}</Label>
                      <p className="text-sm text-muted-foreground">
                        {t("notifications.allNotificationsDesc")}
                      </p>
                    </div>
                    <Switch id="push-all" defaultChecked />
                  </div>
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="font-semibold mb-4">{t("notifications.notificationFrequency")}</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="digest">{t("notifications.dailyDigest")}</Label>
                      <p className="text-sm text-muted-foreground">
                        {t("notifications.dailyDigestDesc")}
                      </p>
                    </div>
                    <Switch id="digest" />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="instant">{t("notifications.instantNotifications")}</Label>
                      <p className="text-sm text-muted-foreground">
                        {t("notifications.instantNotificationsDesc")}
                      </p>
                    </div>
                    <Switch id="instant" defaultChecked />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
