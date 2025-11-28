# Analytics Expansion - Implementation Plan

**Date:** 2025-11-13
**Feature:** Analytics Dashboard
**Current State:** Single page with basic charts and KPIs
**Target State:** 4 tabs (Overview, Revenue, Users, Feature Usage)
**Priority:** Tier 1 (Deep Feature)

---

## Overview

Expand the Analytics feature into a comprehensive data analytics dashboard showcasing various chart types, KPIs, and data visualization patterns.

**New Tabs:**
1. **Overview** - Enhance existing with more KPIs and charts
2. **Revenue** - NEW - MRR/ARR, churn, LTV analytics
3. **Users** - NEW - User acquisition, retention, demographics
4. **Feature Usage** - NEW - Feature adoption and session analytics

---

## Tab 1: Overview (Enhance Existing)

### Current State
- Basic KPI cards
- Simple revenue chart

### Enhancements

#### Expanded KPI Cards
```tsx
<div className="grid grid-cols-4 gap-4 mb-6">
  <Card>
    <CardHeader className="pb-2">
      <CardDescription>Monthly Revenue</CardDescription>
      <CardTitle className="text-3xl">$42,580</CardTitle>
      <div className="flex items-center gap-1 text-xs text-green-600">
        <TrendingUpIcon className="w-3 h-3" />
        <span>+12.5% from last month</span>
      </div>
    </CardHeader>
  </Card>

  <Card>
    <CardHeader className="pb-2">
      <CardDescription>Active Users</CardDescription>
      <CardTitle className="text-3xl">2,847</CardTitle>
      <div className="flex items-center gap-1 text-xs text-green-600">
        <TrendingUpIcon className="w-3 h-3" />
        <span>+8.2% from last month</span>
      </div>
    </CardHeader>
  </Card>

  <Card>
    <CardHeader className="pb-2">
      <CardDescription>Conversion Rate</CardDescription>
      <CardTitle className="text-3xl">3.4%</CardTitle>
      <div className="flex items-center gap-1 text-xs text-red-600">
        <TrendingDownIcon className="w-3 h-3" />
        <span>-0.3% from last month</span>
      </div>
    </CardHeader>
  </Card>

  <Card>
    <CardHeader className="pb-2">
      <CardDescription>Avg. Session Duration</CardDescription>
      <CardTitle className="text-3xl">8m 32s</CardTitle>
      <div className="flex items-center gap-1 text-xs text-green-600">
        <TrendingUpIcon className="w-3 h-3" />
        <span>+1m 12s from last month</span>
      </div>
    </CardHeader>
  </Card>
</div>
```

#### Revenue Trend Chart (enhance)
```tsx
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function RevenueTrendChart() {
  const data = [
    { month: 'May', revenue: 32400, target: 30000 },
    { month: 'Jun', revenue: 35200, target: 33000 },
    { month: 'Jul', revenue: 38100, target: 36000 },
    { month: 'Aug', revenue: 39800, target: 38000 },
    { month: 'Sep', revenue: 41200, target: 40000 },
    { month: 'Oct', revenue: 42580, target: 42000 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenue Trend</CardTitle>
        <CardDescription>Monthly revenue vs target</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
            <Area
              type="monotone"
              dataKey="target"
              stroke="#94a3b8"
              fill="transparent"
              strokeDasharray="5 5"
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="hsl(var(--primary))"
              fill="url(#colorRevenue)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
```

#### User Growth Chart
```tsx
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export function UserGrowthChart() {
  const data = [
    { month: 'May', total: 2234, free: 1856, pro: 312, enterprise: 66 },
    { month: 'Jun', total: 2456, free: 2012, pro: 356, enterprise: 88 },
    { month: 'Jul', total: 2589, free: 2089, pro: 398, enterprise: 102 },
    { month: 'Aug', total: 2698, free: 2134, pro: 445, enterprise: 119 },
    { month: 'Sep', total: 2789, free: 2187, pro: 478, enterprise: 124 },
    { month: 'Oct', total: 2847, free: 2223, pro: 496, enterprise: 128 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>User Growth by Plan</CardTitle>
        <CardDescription>Total active users over time</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="total" stroke="hsl(var(--primary))" strokeWidth={2} name="Total" />
            <Line type="monotone" dataKey="pro" stroke="#22c55e" name="Pro" />
            <Line type="monotone" dataKey="enterprise" stroke="#f59e0b" name="Enterprise" />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
```

#### Recent Activity Feed
```tsx
export function RecentActivityFeed() {
  const activities = [
    {
      id: '1',
      type: 'subscription',
      user: 'Sarah Johnson',
      action: 'upgraded to Pro',
      time: '2 minutes ago',
      icon: <TrendingUpIcon className="w-4 h-4" />,
      color: 'text-green-600',
    },
    {
      id: '2',
      type: 'signup',
      user: 'Michael Chen',
      action: 'signed up',
      time: '15 minutes ago',
      icon: <UserPlusIcon className="w-4 h-4" />,
      color: 'text-blue-600',
    },
    // ... more activities
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Latest user actions</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px]">
          <div className="space-y-3">
            {activities.map(activity => (
              <div key={activity.id} className="flex items-start gap-3">
                <div className={`p-2 rounded-lg bg-muted ${activity.color}`}>
                  {activity.icon}
                </div>
                <div className="flex-1">
                  <p className="text-sm">
                    <span className="font-medium">{activity.user}</span>
                    {' '}{activity.action}
                  </p>
                  <p className="text-xs text-muted-foreground">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
```

---

## Tab 2: Revenue (NEW)

### Component Structure
```
analytics/
├── components/
│   ├── RevenueAnalytics.tsx (new)
│   ├── MrrArrChart.tsx (new)
│   ├── RevenueByPlanChart.tsx (new)
│   ├── ChurnRateChart.tsx (new)
│   └── TopCustomersTable.tsx (new)
```

### RevenueAnalytics Component
```tsx
export function RevenueAnalytics() {
  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>MRR</CardDescription>
            <CardTitle className="text-3xl">$42,580</CardTitle>
            <div className="flex items-center gap-1 text-xs text-green-600">
              <TrendingUpIcon className="w-3 h-3" />
              <span>+12.5% from last month</span>
            </div>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>ARR</CardDescription>
            <CardTitle className="text-3xl">$510K</CardTitle>
            <div className="flex items-center gap-1 text-xs text-green-600">
              <TrendingUpIcon className="w-3 h-3" />
              <span>+18.2% YoY</span>
            </div>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Churn Rate</CardDescription>
            <CardTitle className="text-3xl">2.8%</CardTitle>
            <div className="flex items-center gap-1 text-xs text-green-600">
              <TrendingDownIcon className="w-3 h-3" />
              <span>-0.4% from last month</span>
            </div>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Avg. LTV</CardDescription>
            <CardTitle className="text-3xl">$1,842</CardTitle>
            <div className="flex items-center gap-1 text-xs text-green-600">
              <TrendingUpIcon className="w-3 h-3" />
              <span>+$156 from last quarter</span>
            </div>
          </CardHeader>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <MrrArrChart />
        <RevenueByPlanChart />
      </div>

      <ChurnRateChart />
      <TopCustomersTable />
    </div>
  );
}
```

### MrrArrChart Component
```tsx
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export function MrrArrChart() {
  const data = [
    { month: 'Jan', mrr: 28400, arr: 340800 },
    { month: 'Feb', mrr: 30200, arr: 362400 },
    { month: 'Mar', mrr: 32100, arr: 385200 },
    { month: 'Apr', mrr: 33800, arr: 405600 },
    { month: 'May', mrr: 35400, arr: 424800 },
    { month: 'Jun', mrr: 37100, arr: 445200 },
    { month: 'Jul', mrr: 38600, arr: 463200 },
    { month: 'Aug', mrr: 39900, arr: 478800 },
    { month: 'Sep', mrr: 41200, arr: 494400 },
    { month: 'Oct', mrr: 42580, arr: 510960 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>MRR & ARR Trend</CardTitle>
        <CardDescription>Monthly and annual recurring revenue</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip
              formatter={(value) => `$${(value / 1000).toFixed(1)}K`}
            />
            <Legend />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="mrr"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              name="MRR"
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="arr"
              stroke="#22c55e"
              strokeWidth={2}
              name="ARR"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
```

### RevenueByPlanChart Component
```tsx
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export function RevenueByPlanChart() {
  const data = [
    { month: 'May', free: 0, pro: 14560, enterprise: 17840 },
    { month: 'Jun', pro: 16640, enterprise: 18560 },
    { month: 'Jul', pro: 18610, enterprise: 19490 },
    { month: 'Aug', pro: 20820, enterprise: 18980 },
    { month: 'Sep', pro: 22340, enterprise: 18860 },
    { month: 'Oct', pro: 23200, enterprise: 19380 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenue by Plan</CardTitle>
        <CardDescription>Monthly revenue breakdown</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip
              formatter={(value) => `$${value.toLocaleString()}`}
            />
            <Legend />
            <Bar dataKey="pro" fill="#3b82f6" name="Pro" stackId="a" />
            <Bar dataKey="enterprise" fill="#f59e0b" name="Enterprise" stackId="a" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
```

### ChurnRateChart Component
```tsx
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

export function ChurnRateChart() {
  const data = [
    { month: 'Jan', churnRate: 3.8 },
    { month: 'Feb', churnRate: 3.5 },
    { month: 'Mar', churnRate: 3.2 },
    { month: 'Apr', churnRate: 3.4 },
    { month: 'May', churnRate: 3.1 },
    { month: 'Jun', churnRate: 3.2 },
    { month: 'Jul', churnRate: 2.9 },
    { month: 'Aug', churnRate: 3.0 },
    { month: 'Sep', churnRate: 2.8 },
    { month: 'Oct', churnRate: 2.8 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Churn Rate</CardTitle>
        <CardDescription>Monthly customer churn percentage</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis domain={[0, 5]} />
            <Tooltip formatter={(value) => `${value}%`} />
            <ReferenceLine y={3} stroke="#dc2626" strokeDasharray="3 3" label="Target: 3%" />
            <Line
              type="monotone"
              dataKey="churnRate"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
```

### TopCustomersTable Component
```tsx
export function TopCustomersTable() {
  const customers = [
    { name: 'Acme Corp', plan: 'Enterprise', mrr: 2400, ltv: 8640, since: 'Jan 2024' },
    { name: 'TechStart', plan: 'Pro', mrr: 580, ltv: 2088, since: 'Mar 2024' },
    { name: 'Innovate Co', plan: 'Enterprise', mrr: 2400, ltv: 7200, since: 'Apr 2024' },
    { name: 'GlobalTech', plan: 'Enterprise', mrr: 2400, ltv: 4800, since: 'Aug 2024' },
    { name: 'Startup XYZ', plan: 'Pro', mrr: 580, ltv: 1740, since: 'Jul 2024' },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Customers by LTV</CardTitle>
        <CardDescription>Highest lifetime value customers</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead className="text-right">MRR</TableHead>
              <TableHead className="text-right">LTV</TableHead>
              <TableHead>Customer Since</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.map((customer, index) => (
              <TableRow key={customer.name}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </div>
                    <span className="font-medium">{customer.name}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={customer.plan === 'Enterprise' ? 'default' : 'secondary'}>
                    {customer.plan}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-medium">
                  ${customer.mrr}
                </TableCell>
                <TableCell className="text-right font-medium">
                  ${customer.ltv.toLocaleString()}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {customer.since}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
```

---

## Tab 3: Users (NEW)

### Component Structure
```
analytics/
├── components/
│   ├── UserAnalytics.tsx (new)
│   ├── DauWauMauChart.tsx (new)
│   ├── AcquisitionFunnelChart.tsx (new)
│   ├── RetentionCohortTable.tsx (new)
│   ├── GeographicDistribution.tsx (new)
│   └── UserSegmentsPieChart.tsx (new)
```

### UserAnalytics Component
```tsx
export function UserAnalytics() {
  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>DAU</CardDescription>
            <CardTitle className="text-3xl">1,247</CardTitle>
            <p className="text-xs text-muted-foreground">Daily active users</p>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>WAU</CardDescription>
            <CardTitle className="text-3xl">2,089</CardTitle>
            <p className="text-xs text-muted-foreground">Weekly active users</p>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>MAU</CardDescription>
            <CardTitle className="text-3xl">2,847</CardTitle>
            <p className="text-xs text-muted-foreground">Monthly active users</p>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Retention Rate</CardDescription>
            <CardTitle className="text-3xl">84%</CardTitle>
            <div className="flex items-center gap-1 text-xs text-green-600">
              <TrendingUpIcon className="w-3 h-3" />
              <span>+2% from last month</span>
            </div>
          </CardHeader>
        </Card>
      </div>

      <DauWauMauChart />

      <div className="grid grid-cols-2 gap-6">
        <AcquisitionFunnelChart />
        <UserSegmentsPieChart />
      </div>

      <RetentionCohortTable />
      <GeographicDistribution />
    </div>
  );
}
```

### DauWauMauChart Component
```tsx
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export function DauWauMauChart() {
  const data = [
    { date: 'Oct 1', dau: 1089, wau: 1876, mau: 2598 },
    { date: 'Oct 5', dau: 1124, wau: 1912, mau: 2634 },
    { date: 'Oct 10', dau: 1156, wau: 1989, mau: 2687 },
    { date: 'Oct 15', dau: 1198, wau: 2034, mau: 2745 },
    { date: 'Oct 20', dau: 1212, wau: 2056, mau: 2789 },
    { date: 'Oct 25', dau: 1234, wau: 2078, mau: 2823 },
    { date: 'Oct 30', dau: 1247, wau: 2089, mau: 2847 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Active Users Trend</CardTitle>
        <CardDescription>Daily, weekly, and monthly active users</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="dau" stroke="#3b82f6" name="DAU" />
            <Line type="monotone" dataKey="wau" stroke="#8b5cf6" name="WAU" />
            <Line type="monotone" dataKey="mau" stroke="hsl(var(--primary))" strokeWidth={2} name="MAU" />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
```

### AcquisitionFunnelChart Component
```tsx
export function AcquisitionFunnelChart() {
  const funnelData = [
    { stage: 'Signups', count: 1245, percentage: 100 },
    { stage: 'Email Verified', count: 1089, percentage: 87.5 },
    { stage: 'Profile Completed', count: 934, percentage: 75.0 },
    { stage: 'First Action', count: 723, percentage: 58.1 },
    { stage: 'Paid Conversion', count: 98, percentage: 7.9 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>User Acquisition Funnel</CardTitle>
        <CardDescription>Conversion from signup to paid user (last 30 days)</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {funnelData.map((stage, index) => {
            const dropoff = index > 0 ? funnelData[index - 1].count - stage.count : 0;

            return (
              <div key={stage.stage}>
                <div className="flex justify-between mb-2">
                  <span className="font-medium">{stage.stage}</span>
                  <div className="text-right">
                    <span className="font-medium">{stage.count}</span>
                    <span className="text-sm text-muted-foreground ml-2">
                      ({stage.percentage.toFixed(1)}%)
                    </span>
                    {dropoff > 0 && (
                      <span className="text-sm text-red-600 ml-2">
                        -{dropoff}
                      </span>
                    )}
                  </div>
                </div>
                <div className="h-10 bg-muted rounded-lg overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-primary transition-all flex items-center justify-center text-white font-medium"
                    style={{ width: `${stage.percentage}%` }}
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
```

### UserSegmentsPieChart Component
```tsx
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

export function UserSegmentsPieChart() {
  const data = [
    { name: 'Free', value: 2223, color: '#94a3b8' },
    { name: 'Pro', value: 496, color: '#3b82f6' },
    { name: 'Enterprise', value: 128, color: '#f59e0b' },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>User Segments</CardTitle>
        <CardDescription>Distribution by plan</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={(entry) => `${entry.name}: ${entry.value}`}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>

        <div className="mt-4 grid grid-cols-3 gap-4 text-center">
          {data.map(segment => (
            <div key={segment.name}>
              <p className="text-2xl font-bold">{segment.value}</p>
              <p className="text-sm text-muted-foreground">{segment.name}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
```

### RetentionCohortTable Component
```tsx
export function RetentionCohortTable() {
  const cohortData = [
    { month: 'July', users: 234, week1: 100, week2: 89, week3: 81, week4: 76 },
    { month: 'August', users: 289, week1: 100, week2: 92, week3: 85, week4: 80 },
    { month: 'September', users: 312, week1: 100, week2: 94, week3: 87, week4: null },
    { month: 'October', users: 356, week1: 100, week2: 96, week3: null, week4: null },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Retention Cohorts</CardTitle>
        <CardDescription>User retention by signup cohort (percentage)</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cohort</TableHead>
              <TableHead className="text-right">Users</TableHead>
              <TableHead className="text-right">Week 1</TableHead>
              <TableHead className="text-right">Week 2</TableHead>
              <TableHead className="text-right">Week 3</TableHead>
              <TableHead className="text-right">Week 4</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cohortData.map(cohort => (
              <TableRow key={cohort.month}>
                <TableCell className="font-medium">{cohort.month}</TableCell>
                <TableCell className="text-right">{cohort.users}</TableCell>
                <TableCell className="text-right">
                  <div className="inline-block px-2 py-1 rounded bg-green-500/20 text-green-700 dark:text-green-400">
                    {cohort.week1}%
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  {cohort.week2 && (
                    <div className={`inline-block px-2 py-1 rounded ${
                      cohort.week2 >= 90 ? 'bg-green-500/20 text-green-700 dark:text-green-400' :
                      cohort.week2 >= 80 ? 'bg-orange-500/20 text-orange-700 dark:text-orange-400' :
                      'bg-red-500/20 text-red-700 dark:text-red-400'
                    }`}>
                      {cohort.week2}%
                    </div>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {cohort.week3 && (
                    <div className={`inline-block px-2 py-1 rounded ${
                      cohort.week3 >= 85 ? 'bg-green-500/20 text-green-700 dark:text-green-400' :
                      cohort.week3 >= 75 ? 'bg-orange-500/20 text-orange-700 dark:text-orange-400' :
                      'bg-red-500/20 text-red-700 dark:text-red-400'
                    }`}>
                      {cohort.week3}%
                    </div>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {cohort.week4 && (
                    <div className={`inline-block px-2 py-1 rounded ${
                      cohort.week4 >= 80 ? 'bg-green-500/20 text-green-700 dark:text-green-400' :
                      cohort.week4 >= 70 ? 'bg-orange-500/20 text-orange-700 dark:text-orange-400' :
                      'bg-red-500/20 text-red-700 dark:text-red-400'
                    }`}>
                      {cohort.week4}%
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
```

### GeographicDistribution Component
```tsx
export function GeographicDistribution() {
  const countries = [
    { name: 'United States', users: 1245, percentage: 43.7, flag: '🇺🇸' },
    { name: 'United Kingdom', users: 456, percentage: 16.0, flag: '🇬🇧' },
    { name: 'Germany', users: 312, percentage: 11.0, flag: '🇩🇪' },
    { name: 'Canada', users: 267, percentage: 9.4, flag: '🇨🇦' },
    { name: 'France', users: 189, percentage: 6.6, flag: '🇫🇷' },
    { name: 'Australia', users: 145, percentage: 5.1, flag: '🇦🇺' },
    { name: 'Netherlands', users: 98, percentage: 3.4, flag: '🇳🇱' },
    { name: 'Other', users: 135, percentage: 4.7, flag: '🌍' },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Geographic Distribution</CardTitle>
        <CardDescription>Users by country</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {countries.map(country => (
            <div key={country.name} className="flex items-center gap-3">
              <span className="text-2xl">{country.flag}</span>
              <div className="flex-1">
                <div className="flex justify-between mb-1">
                  <span className="font-medium">{country.name}</span>
                  <span className="text-sm text-muted-foreground">
                    {country.users} users ({country.percentage}%)
                  </span>
                </div>
                <Progress value={country.percentage} className="h-2" />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
```

---

## Tab 4: Feature Usage (NEW)

### Component Structure
```
analytics/
├── components/
│   ├── FeatureUsageAnalytics.tsx (new)
│   ├── MostUsedFeaturesChart.tsx (new)
│   ├── FeatureAdoptionChart.tsx (new)
│   ├── SessionDurationHistogram.tsx (new)
│   └── UserJourneyFlow.tsx (new)
```

### FeatureUsageAnalytics Component
```tsx
export function FeatureUsageAnalytics() {
  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Most Used Feature</CardDescription>
            <CardTitle className="text-xl">Dashboard</CardTitle>
            <p className="text-xs text-muted-foreground">12,456 views/day</p>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Avg. Features per Session</CardDescription>
            <CardTitle className="text-3xl">4.2</CardTitle>
            <p className="text-xs text-muted-foreground">Per user session</p>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Feature Adoption Rate</CardDescription>
            <CardTitle className="text-3xl">67%</CardTitle>
            <div className="flex items-center gap-1 text-xs text-green-600">
              <TrendingUpIcon className="w-3 h-3" />
              <span>+4% from last month</span>
            </div>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Power Users</CardDescription>
            <CardTitle className="text-3xl">234</CardTitle>
            <p className="text-xs text-muted-foreground">Using 8+ features</p>
          </CardHeader>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <MostUsedFeaturesChart />
        <SessionDurationHistogram />
      </div>

      <FeatureAdoptionChart />
      <UserJourneyFlow />
    </div>
  );
}
```

### MostUsedFeaturesChart Component
```tsx
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function MostUsedFeaturesChart() {
  const data = [
    { feature: 'Dashboard', views: 12456 },
    { feature: 'Projects', views: 8934 },
    { feature: 'CRM', views: 7234 },
    { feature: 'Analytics', views: 5678 },
    { feature: 'Files', views: 4567 },
    { feature: 'Calendar', views: 3890 },
    { feature: 'Team', views: 2345 },
    { feature: 'Settings', views: 1890 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Most Used Features</CardTitle>
        <CardDescription>Feature views in last 30 days</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis dataKey="feature" type="category" width={100} />
            <Tooltip formatter={(value) => value.toLocaleString()} />
            <Bar dataKey="views" fill="hsl(var(--primary))" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
```

### SessionDurationHistogram Component
```tsx
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function SessionDurationHistogram() {
  const data = [
    { duration: '0-2 min', sessions: 456 },
    { duration: '2-5 min', sessions: 789 },
    { duration: '5-10 min', sessions: 1234 },
    { duration: '10-20 min', sessions: 934 },
    { duration: '20-30 min', sessions: 567 },
    { duration: '30+ min', sessions: 234 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Session Duration</CardTitle>
        <CardDescription>Distribution of user session lengths</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="duration" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="sessions" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
```

### FeatureAdoptionChart Component
```tsx
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export function FeatureAdoptionChart() {
  const data = [
    { month: 'May', dashboard: 2234, projects: 1456, crm: 989, analytics: 567 },
    { month: 'Jun', dashboard: 2456, projects: 1689, crm: 1234, analytics: 678 },
    { month: 'Jul', dashboard: 2589, projects: 1878, crm: 1456, analytics: 789 },
    { month: 'Aug', dashboard: 2698, projects: 2012, crm: 1678, analytics: 890 },
    { month: 'Sep', dashboard: 2789, projects: 2156, crm: 1845, analytics: 967 },
    { month: 'Oct', dashboard: 2847, projects: 2289, crm: 1967, analytics: 1045 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Feature Adoption Over Time</CardTitle>
        <CardDescription>Users actively using each feature</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorDashboard" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorProjects" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorCrm" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Area type="monotone" dataKey="dashboard" stroke="hsl(var(--primary))" fill="url(#colorDashboard)" />
            <Area type="monotone" dataKey="projects" stroke="#3b82f6" fill="url(#colorProjects)" />
            <Area type="monotone" dataKey="crm" stroke="#8b5cf6" fill="url(#colorCrm)" />
            <Area type="monotone" dataKey="analytics" stroke="#22c55e" fill="transparent" />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
```

### UserJourneyFlow Component
```tsx
export function UserJourneyFlow() {
  const journeyData = [
    { from: 'Dashboard', to: 'Projects', users: 1234 },
    { from: 'Dashboard', to: 'CRM', users: 967 },
    { from: 'Dashboard', to: 'Analytics', users: 654 },
    { from: 'Projects', to: 'Calendar', users: 456 },
    { from: 'CRM', to: 'Projects', users: 389 },
    { from: 'Analytics', to: 'Dashboard', users: 287 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>User Journey Flow</CardTitle>
        <CardDescription>Most common feature navigation paths (simplified view)</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>From Feature</TableHead>
              <TableHead>To Feature</TableHead>
              <TableHead className="text-right">Users</TableHead>
              <TableHead className="text-right">Percentage</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {journeyData.map((journey, index) => (
              <TableRow key={index}>
                <TableCell>
                  <Badge variant="secondary">{journey.from}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <ArrowRightIcon className="w-4 h-4 text-muted-foreground" />
                    <Badge variant="secondary">{journey.to}</Badge>
                  </div>
                </TableCell>
                <TableCell className="text-right font-medium">
                  {journey.users.toLocaleString()}
                </TableCell>
                <TableCell className="text-right">
                  <Progress
                    value={(journey.users / journeyData[0].users) * 100}
                    className="w-20 h-2"
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
```

---

## Implementation Steps

### Step 1: Update Analytics.tsx with Tabs
```tsx
// client/src/app/features/analytics/Analytics.tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";

export default function Analytics() {
  return (
    <>
      <div className="mb-6">
        <h1 className="text-3xl font-semibold mb-2">Analytics Dashboard</h1>
        <p className="text-muted-foreground">
          Track metrics, revenue, and user behavior
        </p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="features">Feature Usage</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          {/* Enhanced existing overview */}
          <OverviewAnalytics />
        </TabsContent>

        <TabsContent value="revenue">
          <RevenueAnalytics />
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
```

### Step 2: Create New Components
Create all chart and analytics components for each tab

### Step 3: Mock Data
Create comprehensive mock data for:
- Revenue metrics (MRR, ARR, churn, LTV)
- User metrics (DAU/WAU/MAU, acquisition, retention, geo)
- Feature usage (views, adoption, sessions, journeys)

### Step 4: Testing
- [ ] All 4 tabs navigate correctly
- [ ] All charts render with proper data
- [ ] KPI cards display correct values
- [ ] Tables are sortable and readable
- [ ] Responsive on mobile
- [ ] Dark mode support

---

## Success Criteria

- ✅ 4 tabs implemented
- ✅ 20+ chart components across all tabs
- ✅ Comprehensive mock data
- ✅ All chart types showcased (Line, Area, Bar, Pie, Funnel)
- ✅ Responsive design
- ✅ Dark mode support
- ✅ No TypeScript errors

---

## Estimated Effort

- Tab structure: 1 hour
- Overview enhancements: 2 hours
- Revenue tab: 3-4 hours
- Users tab: 4-5 hours
- Feature Usage tab: 3-4 hours
- Mock data: 2 hours
- Testing: 2 hours

**Total: ~17-20 hours**
