// client/src/app/features/crm/components/Pipeline.tsx
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { DollarSign, User } from "lucide-react";

interface Deal {
  id: string;
  name: string;
  company: string;
  value: number;
  stage: "lead" | "qualified" | "proposal" | "negotiation" | "closed";
  probability: number;
}

const MOCK_DEALS: Deal[] = [
  { id: "1", name: "Enterprise Plan Upgrade", company: "Acme Corp", value: 50000, stage: "negotiation", probability: 80 },
  { id: "2", name: "New Subscription", company: "TechStart", value: 12000, stage: "qualified", probability: 50 },
  { id: "3", name: "Annual Contract", company: "Innovate Co", value: 35000, stage: "proposal", probability: 60 },
  { id: "4", name: "SMB Deal", company: "Startup XYZ", value: 8000, stage: "lead", probability: 30 },
  { id: "5", name: "Consulting Package", company: "GlobalTech", value: 25000, stage: "closed", probability: 100 },
];

const STAGES = [
  { id: "lead", labelKey: "crm.stages.lead", color: "bg-gray-100 dark:bg-gray-900/20" },
  { id: "qualified", labelKey: "crm.stages.qualified", color: "bg-blue-100 dark:bg-blue-900/20" },
  { id: "proposal", labelKey: "crm.stages.proposal", color: "bg-purple-100 dark:bg-purple-900/20" },
  { id: "negotiation", labelKey: "crm.stages.negotiation", color: "bg-orange-100 dark:bg-orange-900/20" },
  { id: "closed", labelKey: "crm.stages.closedWon", color: "bg-green-100 dark:bg-green-900/20" },
];

export function Pipeline() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Pipeline Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">{t("crm.totalPipeline")}</p>
            <p className="text-2xl font-bold">${MOCK_DEALS.reduce((sum, d) => sum + d.value, 0).toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">{t("crm.weightedPipeline")}</p>
            <p className="text-2xl font-bold">
              ${MOCK_DEALS.reduce((sum, d) => sum + (d.value * d.probability / 100), 0).toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">{t("crm.totalDeals")}</p>
            <p className="text-2xl font-bold">{MOCK_DEALS.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">{t("crm.avgDealSize")}</p>
            <p className="text-2xl font-bold">
              ${(MOCK_DEALS.reduce((sum, d) => sum + d.value, 0) / MOCK_DEALS.length).toLocaleString()}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Kanban Board */}
      <div className="grid gap-4 md:grid-cols-5">
        {STAGES.map((stage) => {
          const stageDeals = MOCK_DEALS.filter(d => d.stage === stage.id);
          const stageValue = stageDeals.reduce((sum, d) => sum + d.value, 0);

          return (
            <Card key={stage.id} className={`${stage.color}`}>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                  <span>{t(stage.labelKey as any)}</span>
                  <Badge variant="secondary" className="text-xs">{stageDeals.length}</Badge>
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  ${(stageValue / 1000).toFixed(0)}k {t("crm.total")}
                </p>
              </CardHeader>
              <CardContent className="space-y-2">
                {stageDeals.map((deal) => (
                  <Card
                    key={deal.id}
                    className="hover:shadow-md transition-all duration-200 cursor-pointer hover:-translate-y-0.5"
                  >
                    <CardContent className="p-3">
                      <p className="font-semibold text-sm mb-1">{deal.name}</p>
                      <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {deal.company}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          {(deal.value / 1000).toFixed(0)}k
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {deal.probability}%
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
