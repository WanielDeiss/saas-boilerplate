import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts';

export function UserAnalytics() {
  // DAU/MAU data
  const userMetrics = [
    { month: 'Jan', dau: 450, mau: 1200 },
    { month: 'Feb', dau: 520, mau: 1350 },
    { month: 'Mar', dau: 480, mau: 1280 },
    { month: 'Apr', dau: 610, mau: 1520 },
    { month: 'May', dau: 580, mau: 1480 },
    { month: 'Jun', dau: 720, mau: 1680 },
  ];

  // User segments
  const userSegments = [
    { name: 'Free', value: 856, color: '#94a3b8' },
    { name: 'Pro', value: 289, color: '#3b82f6' },
    { name: 'Enterprise', value: 89, color: '#a855f7' },
  ];

  const totalUsers = userSegments.reduce((sum, seg) => sum + seg.value, 0);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Users</CardDescription>
            <CardTitle className="text-3xl">{totalUsers.toLocaleString()}</CardTitle>
            <p className="text-xs text-green-600">+18% from last month</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>DAU</CardDescription>
            <CardTitle className="text-3xl">720</CardTitle>
            <p className="text-xs text-green-600">Daily active users</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>MAU</CardDescription>
            <CardTitle className="text-3xl">1,680</CardTitle>
            <p className="text-xs text-muted-foreground">Monthly active users</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Retention Rate</CardDescription>
            <CardTitle className="text-3xl">84%</CardTitle>
            <p className="text-xs text-green-600">30-day retention</p>
          </CardHeader>
        </Card>
      </div>

      {/* DAU/MAU Trend */}
      <Card>
        <CardHeader>
          <CardTitle>User Activity Metrics</CardTitle>
          <CardDescription>Daily and monthly active users over time</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={userMetrics}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="dau" stroke="#3b82f6" name="DAU" strokeWidth={2} />
              <Line type="monotone" dataKey="mau" stroke="#a855f7" name="MAU" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* User Segments */}
      <Card>
        <CardHeader>
          <CardTitle>User Segments</CardTitle>
          <CardDescription>Distribution by subscription plan</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={userSegments}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry) => `${entry.name}: ${entry.value}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {userSegments.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
