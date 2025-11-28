import { useTranslation } from "react-i18next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { DashboardWidgets } from "./components/DashboardWidgets";
import { SubscriptionCard } from "./components/SubscriptionCard";
import { ActivityFeed } from "./components/ActivityFeed";
import { useAuth } from "@/shared/hooks/use-auth";

export default function Dashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const userName = user?.firstName || "there";

  return (
    <>
      <div className="mb-4">
        <h1 className="text-3xl font-semibold mb-2" data-testid="text-welcome">
          {t("dashboard.welcomeBack", { userName })}
        </h1>
        <p className="text-muted-foreground">
          {t("dashboard.subtitle")}
        </p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">{t("dashboard.overview")}</TabsTrigger>
          <TabsTrigger value="activity">{t("dashboard.activityFeed")}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <DashboardWidgets />
          <SubscriptionCard />
        </TabsContent>

        <TabsContent value="activity">
          <ActivityFeed />
        </TabsContent>
      </Tabs>
    </>
  );
}
