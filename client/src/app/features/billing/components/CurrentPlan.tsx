import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/components/ui/alert-dialog';
import { useCreatePortalSession, useCancelSubscription } from '../hooks/use-billing-api';
import { useAuth } from '@/shared/hooks/use-auth';
import { AlertCircle, CheckCircle, Crown } from 'lucide-react';

export function CurrentPlan() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const createPortal = useCreatePortalSession();
  const cancelSubscription = useCancelSubscription();
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  if (!user) return null;

  const subscription = user.subscription;
  const tier = subscription?.tier || 'free';
  const status = subscription?.status;
  const cancelAtPeriodEnd = subscription?.cancelAtPeriodEnd;

  const tierConfig = {
    free: {
      name: t('billing.tierFree'),
      icon: null,
      color: 'bg-gray-100 text-gray-700',
    },
    pro: {
      name: t('billing.tierPro'),
      icon: <Crown className="w-5 h-5" />,
      color: 'bg-blue-100 text-blue-700',
    },
    ultra: {
      name: t('billing.tierEnterprise'),
      icon: <Crown className="w-5 h-5" />,
      color: 'bg-purple-100 text-purple-700',
    },
  };

  const config = tierConfig[tier as keyof typeof tierConfig] || tierConfig.free;

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold mb-2">{t('billing.currentPlan')}</h2>
          <div className="flex items-center gap-2">
            <Badge className={config.color}>
              {config.icon}
              {config.name}
            </Badge>
            {status === 'trialing' && (
              <Badge variant="outline" className="text-green-600">
                {t('billing.trial')}
              </Badge>
            )}
            {status === 'past_due' && (
              <Badge variant="destructive">
                <AlertCircle className="w-4 h-4 mr-1" />
                {t('billing.paymentFailed')}
              </Badge>
            )}
            {cancelAtPeriodEnd && subscription && subscription.currentPeriodEnd && (
              <Badge variant="outline" className="text-orange-600">
                {t('billing.cancelsOn', { date: new Date(subscription.currentPeriodEnd).toLocaleDateString() })}
              </Badge>
            )}
          </div>
        </div>
        {tier !== 'free' && (
          <Button
            variant="outline"
            onClick={() => createPortal.mutate()}
            disabled={createPortal.isPending}
          >
            {createPortal.isPending ? t('billing.loading') : t('billing.manageBilling')}
          </Button>
        )}
      </div>

      {tier === 'free' && (
        <div className="space-y-4">
          <p className="text-muted-foreground">
            {t('billing.freePlanMessage')}
          </p>
          <Button onClick={() => (window.location.href = '/pricing')}>
            {t('billing.viewPlans')}
          </Button>
        </div>
      )}

      {tier !== 'free' && subscription && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">{t('billing.status')}</p>
              <p className="font-medium flex items-center gap-1">
                {status === 'active' && (
                  <>
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    {t('billing.statusActive')}
                  </>
                )}
                {status === 'trialing' && (
                  <>
                    <CheckCircle className="w-4 h-4 text-blue-600" />
                    {t('billing.trial')}
                  </>
                )}
                {status === 'past_due' && (
                  <>
                    <AlertCircle className="w-4 h-4 text-red-600" />
                    {t('billing.paymentFailed')}
                  </>
                )}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">{t('billing.renewalDate')}</p>
              <p className="font-medium">
                {subscription.currentPeriodEnd
                  ? new Date(subscription.currentPeriodEnd).toLocaleDateString()
                  : t('billing.notAvailable')}
              </p>
            </div>
          </div>

          {status === 'past_due' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-800">
                {t('billing.paymentFailedMessage')}
              </p>
              <Button
                variant="destructive"
                size="sm"
                className="mt-2"
                onClick={() => createPortal.mutate()}
              >
                {t('billing.updatePaymentMethod')}
              </Button>
            </div>
          )}

          {!cancelAtPeriodEnd && status !== 'past_due' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowCancelDialog(true)}
              disabled={cancelSubscription.isPending}
            >
              {cancelSubscription.isPending ? t('billing.canceling') : t('billing.cancelSubscription')}
            </Button>
          )}

          {cancelAtPeriodEnd && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => cancelSubscription.mutate(false)}
              disabled={cancelSubscription.isPending}
            >
              {cancelSubscription.isPending ? t('billing.resuming') : t('billing.resumeSubscription')}
            </Button>
          )}
        </div>
      )}

      <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('billing.cancelConfirm')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('billing.subscriptionCanceledDesc')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                cancelSubscription.mutate(true);
                setShowCancelDialog(false);
              }}
              className="bg-destructive hover:bg-destructive/90"
            >
              {t('billing.cancelSubscription')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
