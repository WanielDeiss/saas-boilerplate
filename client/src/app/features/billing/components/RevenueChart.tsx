import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/shared/components/ui/chart';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

interface RevenueData {
  month: string;
  revenue: number;
}

interface RevenueChartProps {
  data?: RevenueData[];
  className?: string;
}

// Generate mock data for demonstration
const generateMockData = (): RevenueData[] => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const baseRevenue = 2400;

  return months.map((month, index) => ({
    month,
    revenue: baseRevenue + Math.random() * 1000 + index * 200,
  }));
};

const chartConfig = {
  revenue: {
    label: 'Revenue',
    color: 'hsl(var(--chart-1))',
  },
};

export function RevenueChart({ data, className }: RevenueChartProps) {
  const chartData = data || generateMockData();

  // Calculate summary statistics
  const stats = useMemo(() => {
    if (chartData.length === 0) {
      return { total: 0, average: 0, growth: 0, isPositiveGrowth: true };
    }

    const total = chartData.reduce((sum, item) => sum + item.revenue, 0);
    const average = total / chartData.length;

    // Calculate growth from first to last month
    const firstMonth = chartData[0].revenue;
    const lastMonth = chartData[chartData.length - 1].revenue;
    const growth = ((lastMonth - firstMonth) / firstMonth) * 100;

    return {
      total,
      average,
      growth,
      isPositiveGrowth: growth >= 0,
    };
  }, [chartData]);

  return (
    <div className={className}>
      {/* Summary Stats Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="animate-in fade-in slide-in-from-bottom-2 duration-500">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2 text-sm">
              <DollarSign className="w-4 h-4" />
              Total Revenue
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${stats.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </CardContent>
        </Card>

        <Card className="animate-in fade-in slide-in-from-bottom-2 duration-500 delay-75">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2 text-sm">
              <DollarSign className="w-4 h-4" />
              Average per Month
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${stats.average.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </CardContent>
        </Card>

        <Card className="animate-in fade-in slide-in-from-bottom-2 duration-500 delay-150">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2 text-sm">
              {stats.isPositiveGrowth ? (
                <TrendingUp className="w-4 h-4 text-green-600" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-600" />
              )}
              Growth Trend
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stats.isPositiveGrowth ? 'text-green-600' : 'text-red-600'}`}>
              {stats.isPositiveGrowth ? '+' : ''}{stats.growth.toFixed(1)}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Chart */}
      <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
        <CardHeader>
          <CardTitle>Revenue Over Time</CardTitle>
          <CardDescription>
            Monthly revenue for the past {chartData.length} months
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[300px] sm:h-[350px] lg:h-[400px] w-full">
            <AreaChart
              data={chartData}
              margin={{
                top: 10,
                right: 10,
                left: 0,
                bottom: 0,
              }}
            >
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor="hsl(var(--primary))"
                    stopOpacity={0.3}
                  />
                  <stop
                    offset="50%"
                    stopColor="hsl(var(--primary))"
                    stopOpacity={0.15}
                  />
                  <stop
                    offset="100%"
                    stopColor="hsl(var(--primary))"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="hsl(var(--border))"
                opacity={0.5}
              />

              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                className="text-xs"
              />

              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                className="text-xs"
                tickFormatter={(value) => `$${value.toLocaleString()}`}
              />

              <ChartTooltip
                content={
                  <ChartTooltipContent
                    labelFormatter={(value) => `Month: ${value}`}
                    formatter={(value, name) => [
                      `$${Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                      chartConfig[name as keyof typeof chartConfig]?.label || name,
                    ]}
                    className="bg-background/95 backdrop-blur-sm border-border shadow-xl"
                  />
                }
                cursor={{
                  stroke: 'hsl(var(--primary))',
                  strokeWidth: 1,
                  strokeDasharray: '4 4',
                  opacity: 0.5,
                }}
              />

              <Area
                type="monotone"
                dataKey="revenue"
                stroke="hsl(var(--primary))"
                strokeWidth={2.5}
                fill="url(#revenueGradient)"
                isAnimationActive={true}
                animationDuration={500}
                animationEasing="ease-out"
                dot={{
                  fill: 'hsl(var(--primary))',
                  strokeWidth: 2,
                  r: 4,
                  stroke: 'hsl(var(--background))',
                }}
                activeDot={{
                  r: 6,
                  fill: 'hsl(var(--primary))',
                  stroke: 'hsl(var(--background))',
                  strokeWidth: 2,
                  className: 'transition-all duration-200',
                }}
              />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
