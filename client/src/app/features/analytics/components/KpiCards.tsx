import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { DollarSign, TrendingUp, Users, TrendingDown } from "lucide-react";
import type { AnalyticsData } from "../Analytics";

interface KpiCardsProps {
  kpis: AnalyticsData["kpis"];
}

export function KpiCards({ kpis }: KpiCardsProps) {
  const cards = [
    {
      title: "Total Revenue",
      value: `$${(kpis.totalRevenue / 1000).toFixed(0)}k`,
      change: `+${kpis.growth}%`,
      trend: "up" as const,
      icon: DollarSign,
      description: "vs. last year"
    },
    {
      title: "Revenue Growth",
      value: `${kpis.growth}%`,
      change: "+2.1%",
      trend: "up" as const,
      icon: TrendingUp,
      description: "month over month"
    },
    {
      title: "Total Customers",
      value: kpis.customers.toLocaleString(),
      change: "+12.3%",
      trend: "up" as const,
      icon: Users,
      description: "vs. last month"
    },
    {
      title: "Churn Rate",
      value: `${kpis.churnRate}%`,
      change: "-0.4%",
      trend: "down" as const,
      icon: TrendingDown,
      description: "vs. last month"
    }
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const isPositive = card.trend === "up";

        return (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {card.title}
              </CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <div className="flex items-center gap-2 mt-1">
                <Badge
                  variant={isPositive ? "default" : "secondary"}
                  className="text-xs"
                >
                  {card.change}
                </Badge>
                <p className="text-xs text-muted-foreground">
                  {card.description}
                </p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
