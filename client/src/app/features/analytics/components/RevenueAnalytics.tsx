import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { AnalyticsData } from "../Analytics";

interface RevenueAnalyticsProps {
  data: AnalyticsData;
}

export function RevenueAnalytics({ data }: RevenueAnalyticsProps) {
  // Mock MRR data
  const mrrData = data.revenue.map(r => ({
    month: r.month,
    mrr: Math.round(r.value * 0.8),
    arr: Math.round(r.value * 0.8 * 12),
  }));

  // Revenue by plan tier
  const revenueByPlan = [
    { plan: 'Free', revenue: 0 },
    { plan: 'Pro', revenue: 156000 },
    { plan: 'Enterprise', revenue: 324000 },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>MRR</CardDescription>
            <CardTitle className="text-3xl">$66K</CardTitle>
            <p className="text-xs text-green-600">+15% from last month</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>ARR</CardDescription>
            <CardTitle className="text-3xl">$792K</CardTitle>
            <p className="text-xs text-green-600">+24.5% YoY</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Churn Rate</CardDescription>
            <CardTitle className="text-3xl">2.8%</CardTitle>
            <p className="text-xs text-green-600">-0.5% from last month</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>LTV</CardDescription>
            <CardTitle className="text-3xl">$2,340</CardTitle>
            <p className="text-xs text-muted-foreground">Avg customer lifetime value</p>
          </CardHeader>
        </Card>
      </div>

      {/* MRR/ARR Trend */}
      <Card>
        <CardHeader>
          <CardTitle>MRR/ARR Trends</CardTitle>
          <CardDescription>Monthly and annual recurring revenue over 12 months</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={mrrData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => `$${(Number(value) / 1000).toFixed(0)}K`} />
              <Legend />
              <Line type="monotone" dataKey="mrr" stroke="#3b82f6" name="MRR" strokeWidth={2} />
              <Line type="monotone" dataKey="arr" stroke="#a855f7" name="ARR" strokeWidth={2} strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Revenue by Plan */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue by Plan Tier</CardTitle>
          <CardDescription>Total revenue breakdown by subscription plan</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueByPlan}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="plan" />
              <YAxis />
              <Tooltip formatter={(value) => `$${(Number(value) / 1000).toFixed(0)}K`} />
              <Bar dataKey="revenue" fill="hsl(var(--primary))" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
