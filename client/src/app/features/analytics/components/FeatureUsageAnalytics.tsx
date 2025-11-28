import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function FeatureUsageAnalytics() {
  // Most used features
  const featureUsage = [
    { feature: 'Dashboard', usage: 1680 },
    { feature: 'CRM', usage: 1234 },
    { feature: 'Projects', usage: 1089 },
    { feature: 'Analytics', usage: 892 },
    { feature: 'Files', usage: 756 },
    { feature: 'Calendar', usage: 645 },
    { feature: 'Team', usage: 534 },
    { feature: 'Notifications', usage: 423 },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Most Used Feature</CardDescription>
            <CardTitle className="text-2xl">Dashboard</CardTitle>
            <p className="text-xs text-muted-foreground">1,680 monthly users</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Avg. Session Duration</CardDescription>
            <CardTitle className="text-3xl">12m 34s</CardTitle>
            <p className="text-xs text-green-600">+2m from last month</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Feature Adoption</CardDescription>
            <CardTitle className="text-3xl">78%</CardTitle>
            <p className="text-xs text-muted-foreground">Users using 3+ features</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>API Calls</CardDescription>
            <CardTitle className="text-3xl">1.2M</CardTitle>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardHeader>
        </Card>
      </div>

      {/* Most Used Features */}
      <Card>
        <CardHeader>
          <CardTitle>Most Used Features</CardTitle>
          <CardDescription>Monthly active users per feature</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={featureUsage} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="feature" type="category" width={100} />
              <Tooltip />
              <Bar dataKey="usage" fill="hsl(var(--primary))" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Feature Adoption Over Time */}
      <div className="grid grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>New Feature Adoption</CardTitle>
            <CardDescription>Users trying new features within 7 days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Expenses Tracker</span>
                  <span className="text-sm text-muted-foreground">45%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: '45%' }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Knowledge Base</span>
                  <span className="text-sm text-muted-foreground">62%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: '62%' }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Calendar Integration</span>
                  <span className="text-sm text-muted-foreground">78%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: '78%' }} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Power Users</CardTitle>
            <CardDescription>Users using all features</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <p className="text-5xl font-bold text-primary mb-2">156</p>
              <p className="text-sm text-muted-foreground">power users (12% of total)</p>
              <p className="text-xs text-green-600 mt-2">+23 from last month</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
