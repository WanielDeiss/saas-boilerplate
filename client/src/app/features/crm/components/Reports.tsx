import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { Badge } from "@/shared/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function Reports() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      {/* Date Range Filter */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">{t("crm.crmReports")}</h2>
        <Select defaultValue="30">
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">{t("crm.dateRanges.last7Days")}</SelectItem>
            <SelectItem value="30">{t("crm.dateRanges.last30Days")}</SelectItem>
            <SelectItem value="90">{t("crm.dateRanges.last90Days")}</SelectItem>
            <SelectItem value="365">{t("crm.dateRanges.lastYear")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{t("crm.conversionRateLabel")}</CardDescription>
            <CardTitle className="text-3xl">24.5%</CardTitle>
            <p className="text-xs text-green-600">+3.2% {t("crm.fromLastPeriod")}</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{t("crm.avgDealCycle")}</CardDescription>
            <CardTitle className="text-3xl">32 {t("crm.days")}</CardTitle>
            <p className="text-xs text-green-600">-4 {t("crm.days")} {t("crm.fromLastPeriod")}</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{t("crm.winRate")}</CardDescription>
            <CardTitle className="text-3xl">67%</CardTitle>
            <p className="text-xs text-red-600">-2% {t("crm.fromLastPeriod")}</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{t("crm.pipelineValue")}</CardDescription>
            <CardTitle className="text-3xl">$485K</CardTitle>
            <p className="text-xs text-green-600">+$125K {t("crm.fromLastPeriod")}</p>
          </CardHeader>
        </Card>
      </div>

      {/* Conversion Funnel */}
      <ConversionFunnel />

      {/* Revenue by Stage Chart */}
      <RevenueByStage />

      {/* Top Performers */}
      <TopPerformers />
    </div>
  );
}

function ConversionFunnel() {
  const { t } = useTranslation();
  const funnelData = [
    { stage: t("crm.stages.lead"), count: 450, value: 2250000 },
    { stage: t("crm.stages.qualified"), count: 180, value: 1350000 },
    { stage: t("crm.stages.proposal"), count: 95, value: 950000 },
    { stage: t("crm.stages.negotiation"), count: 52, value: 624000 },
    { stage: t("crm.stages.closedWon"), count: 35, value: 455000 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("crm.conversionFunnel")}</CardTitle>
        <CardDescription>{t("crm.leadToCustomer")}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {funnelData.map((stage, index) => {
            const percentage = index === 0 ? 100 : (stage.count / funnelData[0].count) * 100;
            const dropoff = index > 0 ? funnelData[index - 1].count - stage.count : 0;

            return (
              <div key={stage.stage}>
                <div className="flex justify-between mb-2">
                  <div>
                    <span className="font-medium">{stage.stage}</span>
                    <span className="text-sm text-muted-foreground ml-2">
                      {stage.count} deals · ${(stage.value / 1000).toFixed(0)}K
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-medium">{percentage.toFixed(1)}%</span>
                    {dropoff > 0 && (
                      <span className="text-sm text-red-600 ml-2">
                        -{dropoff} {t("crm.lost")}
                      </span>
                    )}
                  </div>
                </div>
                <div className="h-12 bg-muted rounded-lg overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all flex items-center justify-center text-primary-foreground font-medium"
                    style={{ width: `${percentage}%` }}
                  >
                    {stage.count}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

function RevenueByStage() {
  const { t } = useTranslation();
  const data = [
    { stage: t("crm.stages.lead"), revenue: 125000, deals: 45 },
    { stage: t("crm.stages.qualified"), revenue: 280000, deals: 32 },
    { stage: t("crm.stages.proposal"), revenue: 425000, deals: 28 },
    { stage: t("crm.stages.negotiation"), revenue: 380000, deals: 18 },
    { stage: t("crm.stages.closedWon"), revenue: 520000, deals: 35 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("crm.revenueByStage")}</CardTitle>
        <CardDescription>{t("crm.totalValueByStage")}</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="stage" />
            <YAxis />
            <Tooltip
              formatter={(value) => `$${(Number(value) / 1000).toFixed(0)}K`}
            />
            <Bar dataKey="revenue" fill="hsl(var(--primary))" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

function TopPerformers() {
  const { t } = useTranslation();
  const performers = [
    { name: "Sarah Johnson", deals: 12, revenue: 485000, winRate: 75 },
    { name: "Michael Chen", deals: 9, revenue: 320000, winRate: 67 },
    { name: "Emily Rodriguez", deals: 8, revenue: 298000, winRate: 62 },
    { name: "David Kim", deals: 7, revenue: 245000, winRate: 58 },
    { name: "Lisa Anderson", deals: 6, revenue: 198000, winRate: 50 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("crm.topPerformers")}</CardTitle>
        <CardDescription>{t("crm.basedOnClosed")}</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("crm.salesRep")}</TableHead>
              <TableHead className="text-right">{t("crm.dealsClosed")}</TableHead>
              <TableHead className="text-right">{t("analytics.revenue")}</TableHead>
              <TableHead className="text-right">{t("crm.winRate")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {performers.map((performer, index) => (
              <TableRow key={performer.name}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </div>
                    <span className="font-medium">{performer.name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right">{performer.deals}</TableCell>
                <TableCell className="text-right font-medium">
                  ${(performer.revenue / 1000).toFixed(0)}K
                </TableCell>
                <TableCell className="text-right">
                  <Badge variant={performer.winRate > 65 ? "default" : "secondary"}>
                    {performer.winRate}%
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
