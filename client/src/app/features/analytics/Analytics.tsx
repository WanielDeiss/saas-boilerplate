/**
 * Analytics Dashboard - DEMO FEATURE
 *
 * Demonstrates data visualization patterns with charts and metrics.
 * UI complete with mock data. Add backend API for production use.
 */

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { KpiCards } from "./components/KpiCards";
import { RevenueChart } from "./components/RevenueChart";
import { DataTable } from "./components/DataTable";
import { RevenueAnalytics } from "./components/RevenueAnalytics";
import { UserAnalytics } from "./components/UserAnalytics";
import { FeatureUsageAnalytics } from "./components/FeatureUsageAnalytics";
import { Button } from "@/shared/components/ui/button";
import { Calendar } from "lucide-react";

export interface AnalyticsData {
  revenue: { month: string; value: number }[];
  kpis: {
    totalRevenue: number;
    growth: number;
    customers: number;
    churnRate: number;
  };
  topProducts: {
    id: string;
    name: string;
    revenue: number;
    sales: number;
    growth: number;
  }[];
}

// Mock data - hardcoded for demonstration
const MOCK_ANALYTICS: AnalyticsData = {
  revenue: [
    { month: "Jan", value: 45000 },
    { month: "Feb", value: 52000 },
    { month: "Mar", value: 48000 },
    { month: "Apr", value: 61000 },
    { month: "May", value: 55000 },
    { month: "Jun", value: 67000 },
    { month: "Jul", value: 72000 },
    { month: "Aug", value: 68000 },
    { month: "Sep", value: 75000 },
    { month: "Oct", value: 82000 },
    { month: "Nov", value: 79000 },
    { month: "Dec", value: 88000 },
  ],
  kpis: {
    totalRevenue: 792000,
    growth: 24.5,
    customers: 1234,
    churnRate: 2.8,
  },
  topProducts: [
    { id: "1", name: "Pro Plan", revenue: 156000, sales: 520, growth: 18.2 },
    { id: "2", name: "Enterprise Plan", revenue: 324000, sales: 108, growth: 32.1 },
    { id: "3", name: "Starter Plan", revenue: 78000, sales: 1560, growth: 12.5 },
    { id: "4", name: "Add-ons", revenue: 124000, sales: 2480, growth: 45.3 },
    { id: "5", name: "Consulting", revenue: 110000, sales: 22, growth: -5.2 },
  ],
};

export default function Analytics() {
  const { t } = useTranslation();
  const [data] = useState<AnalyticsData>(MOCK_ANALYTICS);
  const [dateRange, setDateRange] = useState(t("analytics.last12Months"));

  return (
    <>
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold mb-2">{t("analytics.title")}</h1>
            <p className="text-muted-foreground">
              {t("analytics.subtitle")}
            </p>
          </div>
          <Button variant="outline" className="gap-2">
            <Calendar className="h-4 w-4" />
            {dateRange}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">{t("analytics.overview")}</TabsTrigger>
          <TabsTrigger value="revenue">{t("analytics.revenue")}</TabsTrigger>
          <TabsTrigger value="users">{t("analytics.users")}</TabsTrigger>
          <TabsTrigger value="features">{t("analytics.featureUsage")}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <KpiCards kpis={data.kpis} />
          <RevenueChart data={data.revenue} />
          <DataTable products={data.topProducts} />
        </TabsContent>

        <TabsContent value="revenue">
          <RevenueAnalytics data={data} />
        </TabsContent>

        <TabsContent value="users">
          <UserAnalytics />
        </TabsContent>

        <TabsContent value="features">
          <FeatureUsageAnalytics />
        </TabsContent>
      </Tabs>
    </>
  );
}
