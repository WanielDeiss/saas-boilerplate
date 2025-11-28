import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Settings, Bot, CreditCard, TrendingUp } from "lucide-react";

export function DashboardWidgets() {
  const { t } = useTranslation();

  //todo: remove mock functionality
  const widgets = [
    {
      title: t("dashboard.apiCalls"),
      value: "1,234",
      subtitle: t("dashboard.thisMonth"),
      icon: TrendingUp,
      trend: "+12.5%",
    },
    {
      title: t("navigation.settings"),
      value: t("dashboard.manage"),
      subtitle: t("dashboard.updateProfile"),
      icon: Settings,
      action: t("dashboard.goToSettings"),
    },
    {
      title: t("dashboard.aiAgent"),
      value: t("dashboard.ready"),
      subtitle: t("dashboard.chatWithAI"),
      icon: Bot,
      action: t("dashboard.openAgent"),
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {widgets.map((widget, index) => (
        <Card key={index} className="hover-elevate" data-testid={`card-widget-${index}`}>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {widget.title}
            </CardTitle>
            <widget.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid={`text-widget-value-${index}`}>
              {widget.value}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {widget.subtitle}
            </p>
            {widget.trend && (
              <p className="text-xs text-primary mt-2">{widget.trend}</p>
            )}
            {widget.action && (
              <Button
                variant="ghost"
                size="sm"
                className="mt-4 w-full hover-elevate active-elevate-2"
                data-testid={`button-widget-action-${index}`}
              >
                {widget.action}
              </Button>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
