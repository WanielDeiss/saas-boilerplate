import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Progress } from "@/shared/components/ui/progress";
import { Calendar, CreditCard } from "lucide-react";

export function SubscriptionCard() {
  const { t } = useTranslation();

  //todo: remove mock functionality
  const subscription = {
    tier: "Pro",
    status: "active",
    nextBilling: "Nov 30, 2025",
    usage: 1234,
    limit: 50000,
  };

  const usagePercentage = (subscription.usage / subscription.limit) * 100;

  return (
    <Card data-testid="card-subscription">
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>{t("dashboard.subscriptionStatus")}</CardTitle>
          <Badge variant="default" data-testid="badge-subscription-tier">
            {subscription.tier}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{t("common.status")}</span>
            <Badge
              variant={subscription.status === "active" ? "default" : "secondary"}
              data-testid="badge-subscription-status"
            >
              {subscription.status}
            </Badge>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">{t("dashboard.nextBilling")}</span>
            <span data-testid="text-next-billing">{subscription.nextBilling}</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{t("dashboard.apiUsage")}</span>
            <span data-testid="text-usage">
              {subscription.usage.toLocaleString()} / {subscription.limit.toLocaleString()}
            </span>
          </div>
          <Progress value={usagePercentage} className="h-2" data-testid="progress-usage" />
          <p className="text-xs text-muted-foreground">
            {usagePercentage.toFixed(1)}{t("dashboard.usedThisMonth")}
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1 hover-elevate active-elevate-2"
            data-testid="button-manage-subscription"
          >
            <CreditCard className="mr-2 h-4 w-4" />
            {t("dashboard.manageSubscription")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
