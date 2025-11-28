import { useTranslation } from 'react-i18next';
import { useAdminStats } from './hooks/use-admin-api';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Users, DollarSign, TrendingUp, CreditCard } from 'lucide-react';

export default function AdminDashboard() {
  const { t } = useTranslation();
  const { data: stats, isLoading } = useAdminStats();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">{t('adminPanel.loadingStats')}</p>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: t('adminPanel.totalUsers'),
      value: stats?.totalUsers || 0,
      icon: Users,
      description: t('adminPanel.thisMonth', { count: stats?.usersThisMonth || 0 }),
      color: 'text-primary',
    },
    {
      title: t('adminPanel.totalSubscriptions'),
      value: stats?.totalSubscriptions || 0,
      icon: CreditCard,
      description: t('adminPanel.thisMonth', { count: stats?.subscriptionsThisMonth || 0 }),
      color: 'text-primary',
    },
    {
      title: t('adminPanel.activeSubscriptions'),
      value: stats?.activeSubscriptions || 0,
      icon: TrendingUp,
      description: t('adminPanel.currentlyActive'),
      color: 'text-primary',
    },
    {
      title: t('adminPanel.totalRevenue'),
      value: `$${stats?.totalRevenue || 0}`,
      icon: DollarSign,
      description: t('adminPanel.allTime'),
      color: 'text-primary',
    },
  ];

  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-semibold mb-2">{t('adminPanel.title')}</h1>
        <p className="text-muted-foreground">
          {t('adminPanel.subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{t('adminPanel.quickActions')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <a
              href="/admin/users"
              className="block p-4 rounded-lg border hover:bg-accent transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">{t('adminPanel.manageUsers')}</h3>
                  <p className="text-sm text-muted-foreground">
                    {t('adminPanel.manageUsersDesc')}
                  </p>
                </div>
                <Users className="h-5 w-5 text-muted-foreground" />
              </div>
            </a>
            <a
              href="/admin/subscriptions"
              className="block p-4 rounded-lg border hover:bg-accent transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">{t('adminPanel.viewSubscriptions')}</h3>
                  <p className="text-sm text-muted-foreground">
                    {t('adminPanel.viewSubscriptionsDesc')}
                  </p>
                </div>
                <CreditCard className="h-5 w-5 text-muted-foreground" />
              </div>
            </a>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('adminPanel.systemStatus')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{t('adminPanel.database')}</span>
                <Badge variant="default">{t('adminPanel.online')}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{t('adminPanel.api')}</span>
                <Badge variant="default">{t('adminPanel.online')}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{t('adminPanel.authentication')}</span>
                <Badge variant="default">{t('adminPanel.online')}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
