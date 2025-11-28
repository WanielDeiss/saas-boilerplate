import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useListSubscriptions } from './hooks/use-admin-api';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';
import { Badge } from '@/shared/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { TableSkeleton } from '@/shared/components/ui/table-skeleton';
import { cn } from '@/shared/lib/utils';

export default function SubscriptionManagement() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [tierFilter, setTierFilter] = useState<'free' | 'pro' | 'ultra' | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<'active' | 'canceled' | 'past_due' | 'unpaid' | 'trialing' | undefined>(undefined);
  const limit = 20;

  const { data, isLoading, isFetching } = useListSubscriptions({
    page,
    limit,
    tier: tierFilter,
    status: statusFilter,
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'default';
      case 'trialing':
        return 'secondary';
      case 'canceled':
        return 'secondary';
      case 'past_due':
        return 'destructive';
      case 'unpaid':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'pro':
        return 'default';
      case 'ultra':
        return 'default';
      default:
        return 'secondary';
    }
  };

  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-semibold mb-2">{t('adminPanel.subscriptionManagement')}</h1>
        <p className="text-muted-foreground">
          {t('adminPanel.subscriptionManagementDesc')}
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex items-center gap-3">
              <CardTitle>{t('adminPanel.subscriptionsCount', { count: data?.total || 0 })}</CardTitle>
              {isFetching && !isLoading && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{t('common.processing')}</span>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <Select
                value={tierFilter || 'all'}
                onValueChange={(value) => {
                  setTierFilter(value === 'all' ? undefined : value as 'free' | 'pro' | 'ultra');
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder={t('adminPanel.allTiers')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('adminPanel.allTiers')}</SelectItem>
                  <SelectItem value="free">{t('billing.free')}</SelectItem>
                  <SelectItem value="pro">{t('billing.pro')}</SelectItem>
                  <SelectItem value="ultra">{t('billing.enterprise')}</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={statusFilter || 'all'}
                onValueChange={(value) => {
                  setStatusFilter(value === 'all' ? undefined : value as 'active' | 'canceled' | 'past_due' | 'unpaid' | 'trialing');
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder={t('adminPanel.allStatus')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('adminPanel.allStatus')}</SelectItem>
                  <SelectItem value="active">{t('common.active')}</SelectItem>
                  <SelectItem value="trialing">{t('adminPanel.trialing')}</SelectItem>
                  <SelectItem value="canceled">{t('adminPanel.canceled')}</SelectItem>
                  <SelectItem value="past_due">{t('adminPanel.pastDue')}</SelectItem>
                  <SelectItem value="unpaid">{t('adminPanel.unpaid')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading && !data ? (
            <TableSkeleton rows={5} columns={6} />
          ) : (
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('adminPanel.user')}</TableHead>
                    <TableHead>{t('common.type')}</TableHead>
                    <TableHead>{t('common.status')}</TableHead>
                    <TableHead className="hidden md:table-cell">{t('adminPanel.currentPeriod')}</TableHead>
                    <TableHead className="hidden lg:table-cell">{t('adminPanel.stripeCustomer')}</TableHead>
                    <TableHead className="hidden lg:table-cell">{t('adminPanel.created')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className={cn(isFetching && 'opacity-60 transition-opacity')}>
                  {data?.items.map((subscription) => (
                  <TableRow key={subscription.id}>
                    <TableCell className="font-medium">
                      {subscription.user?.email || subscription.userId}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getTierColor(subscription.tier)}>
                        {subscription.tier}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusColor(subscription.status)}>
                        {subscription.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground hidden md:table-cell">
                      {subscription.currentPeriodStart && subscription.currentPeriodEnd
                        ? `${new Date(subscription.currentPeriodStart).toLocaleDateString()} - ${new Date(subscription.currentPeriodEnd).toLocaleDateString()}`
                        : '-'}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground hidden lg:table-cell">
                      {subscription.stripeCustomerId || '-'}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground hidden lg:table-cell">
                      {new Date(subscription.createdAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Pagination */}
          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-muted-foreground">
              {t('adminPanel.showingSubscriptions', { start: ((page - 1) * limit) + 1, end: Math.min(page * limit, data?.total || 0), total: data?.total || 0 })}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeft className="h-4 w-4" />
                {t('common.previous')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= (data?.totalPages || 1)}
              >
                {t('common.next')}
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
