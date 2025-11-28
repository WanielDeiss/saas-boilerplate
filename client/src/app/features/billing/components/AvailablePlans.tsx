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
import { Check, Loader2 } from 'lucide-react';
import { useAuth } from '@/shared/hooks/use-auth';
import {
  useCreateCheckoutSession,
  useSubscription,
  usePrices,
  useCancelSubscription,
  useUpgradeSubscription,
  useCreateSubscriptionUpdateSession
} from '../hooks/use-billing-api';

export function AvailablePlans() {
  const { t } = useTranslation();
  const [billingInterval, setBillingInterval] = useState<'monthly' | 'yearly'>('monthly');
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);
  const [pendingUpgrade, setPendingUpgrade] = useState<{ tier: 'pro' | 'ultra'; billingInterval: 'monthly' | 'yearly' } | null>(null);
  const { isAuthenticated } = useAuth();
  const { data: subscription } = useSubscription();
  const { data: prices, isLoading: pricesLoading } = usePrices();
  const createCheckout = useCreateCheckoutSession();
  const cancelSubscription = useCancelSubscription();
  const upgradeSubscription = useUpgradeSubscription();
  const createSubscriptionUpdate = useCreateSubscriptionUpdateSession();

  // Helper: Check if tier + interval is current plan
  const isCurrentPlan = (tier: 'free' | 'pro' | 'ultra') => {
    if (!subscription) return false;
    const isSameTier = subscription.tier === tier;
    const isSameInterval = tier === 'free' || subscription.billingInterval === billingInterval;
    return isSameTier && isSameInterval;
  };

  // Helper: Check if this would be a downgrade
  const isDowngrade = (tier: 'free' | 'pro' | 'ultra') => {
    if (!subscription) return false;
    const tierRanking: Record<string, number> = { free: 0, pro: 1, ultra: 2 };
    const currentRank = tierRanking[subscription.tier];
    const newRank = tierRanking[tier];
    return newRank < currentRank;
  };

  // MVP: Simple plan click handler
  const handlePlanClick = async (tier: 'free' | 'pro' | 'ultra') => {
    if (!isAuthenticated) return;

    // Case 1: Downgrade to free (Cancel subscription)
    if (tier === 'free' && subscription && subscription.tier !== 'free') {
      setShowCancelDialog(true);
      return;
    }

    // Case 2: Downgrade to lower paid tier (Open Stripe Subscription Update Portal)
    if (isDowngrade(tier) && tier !== 'free') {
      createSubscriptionUpdate.mutate();
      return;
    }

    // Case 3: New subscription (Free → Pro/Enterprise)
    if (!subscription || subscription.tier === 'free') {
      const priceId = tier === 'ultra'
        ? (billingInterval === 'monthly' ? prices?.ultra.priceIdMonthly : prices?.ultra.priceIdYearly)
        : (billingInterval === 'monthly' ? prices?.pro.priceIdMonthly : prices?.pro.priceIdYearly);

      if (!priceId) {
        console.error('Price ID not found for', tier, billingInterval);
        return;
      }

      createCheckout.mutate({
        priceId,
        tier: tier as 'pro' | 'ultra', // Type assertion: we know tier is not 'free' here
        billingInterval,
        trialPeriodDays: tier === 'pro' ? 14 : undefined,
        successUrl: `${window.location.origin}/billing?success=true&session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${window.location.origin}/billing?canceled=true`,
      });
      return;
    }

    // Case 4: Upgrade existing subscription (Pro → Enterprise or interval change)
    if (tier !== subscription.tier || billingInterval !== subscription.billingInterval) {
      setPendingUpgrade({ tier: tier as 'pro' | 'ultra', billingInterval });
      setShowUpgradeDialog(true);
    }
  };

  // Build tiers from Stripe prices (or fallback to defaults)
  const hasPrices = prices && prices.free && prices.pro && prices.ultra;

  const tiers = hasPrices
    ? [
        {
          name: t('billing.free'),
          tier: 'free' as const,
          price: 0,
          description: prices.free.description,
          features: prices.free.features,
        },
        {
          name: t('billing.pro'),
          tier: 'pro' as const,
          price: billingInterval === 'monthly' ? prices.pro.priceMonthly : prices.pro.priceYearly,
          description: prices.pro.description,
          features: prices.pro.features,
          currency: prices.pro.currency,
          savingsPercent: prices.pro.savingsPercent,
        },
        {
          name: t('billing.ultra'),
          tier: 'ultra' as const,
          price: billingInterval === 'monthly' ? prices.ultra.priceMonthly : prices.ultra.priceYearly,
          priceId: billingInterval === 'monthly' ? prices.ultra.priceIdMonthly : prices.ultra.priceIdYearly,
          description: prices.ultra.description,
          features: prices.ultra.features,
          currency: prices.ultra.currency,
        },
      ]
    : [
        {
          name: t('billing.free'),
          tier: 'free' as const,
          price: 0,
          description: t('billing.freeDesc'),
          features: [
            t('billing.freeFeature1'),
            t('billing.freeFeature2'),
            t('billing.freeFeature3'),
          ],
        },
        {
          name: t('billing.pro'),
          tier: 'pro' as const,
          price: billingInterval === 'monthly' ? 29 : 290,
          description: t('billing.proDesc'),
          features: [
            t('billing.proFeature1'),
            t('billing.proFeature2'),
            t('billing.proFeature3'),
            t('billing.proFeature4'),
          ],
        },
        {
          name: t('billing.ultra'),
          tier: 'ultra' as const,
          price: billingInterval === 'monthly' ? 99 : 990,
          priceId: null,
          description: t('billing.ultraDesc'),
          features: [
            t('billing.ultraFeature1'),
            t('billing.ultraFeature2'),
            t('billing.ultraFeature3'),
            t('billing.ultraFeature4'),
          ],
        },
      ];

  // Loading state
  if (pricesLoading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
          <p className="ml-3 text-muted-foreground">{t('billing.loadingPricing')}</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-semibold mb-2">{t('billing.availablePlans')}</h2>
            <p className="text-muted-foreground">
              {t('billing.availablePlansDesc')}
            </p>
          </div>

          {/* Billing Toggle */}
          <div className="inline-flex items-center gap-2 bg-muted rounded-lg p-1">
            <button
              onClick={() => setBillingInterval('monthly')}
              className={`px-4 py-2 rounded-md font-medium text-sm transition-colors ${
                billingInterval === 'monthly'
                  ? 'bg-background shadow-sm text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t('billing.monthly')}
            </button>
            <button
              onClick={() => setBillingInterval('yearly')}
              className={`px-4 py-2 rounded-md font-medium text-sm transition-colors ${
                billingInterval === 'yearly'
                  ? 'bg-background shadow-sm text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t('billing.yearly')}
              {prices?.pro.savingsPercent && (
                <span className="ml-1.5 text-xs text-primary">
                  {t('billing.savePercent', { percent: prices.pro.savingsPercent })}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {tiers.map((tier) => {
          const isCurrent = isCurrentPlan(tier.tier);
          const isDowngradeTier = isDowngrade(tier.tier);
          const isLoading = createCheckout.isPending || upgradeSubscription.isPending || cancelSubscription.isPending || createSubscriptionUpdate.isPending;

          return (
            <Card
              key={tier.name}
              className={`p-6 ${
                isCurrent
                  ? 'border-primary border-2 bg-accent'
                  : ''
              }`}
            >
              <div className="text-center mb-4">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <h3 className="text-xl font-bold">{tier.name}</h3>
                  {isCurrent && (
                    <Badge variant="default" className="text-xs">
                      {t('billing.currentPlan')}
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mb-3">{tier.description as string}</p>
                <div className="flex items-baseline justify-center gap-1">
                  {typeof tier.price === 'number' ? (
                    <>
                      <span className="text-3xl font-bold">${tier.price}</span>
                      <span className="text-sm text-muted-foreground">
                        {billingInterval === 'monthly' ? t('billing.perMonth') : t('billing.perYear')}
                      </span>
                    </>
                  ) : (
                    <span className="text-3xl font-bold">{tier.price as string}</span>
                  )}
                </div>
              </div>

              <ul className="space-y-2 mb-6">
                {tier.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-foreground">{feature as string}</span>
                  </li>
                ))}
              </ul>

              <Button
                className="w-full"
                variant={
                  isCurrent
                    ? 'outline'
                    : tier.tier === 'free'
                    ? 'destructive'
                    : isDowngradeTier
                    ? 'outline'
                    : 'default'
                }
                disabled={isCurrent || isLoading || (tier.tier === 'ultra' && !tier.priceId)}
                onClick={() => handlePlanClick(tier.tier)}
                title={tier.tier === 'ultra' && !tier.priceId
                  ? t('billing.contactSalesDesc')
                  : undefined}
              >
                {isCurrent
                  ? t('billing.currentPlan')
                  : tier.tier === 'ultra' && !tier.priceId
                  ? t('billing.contactSales')
                  : tier.tier === 'free'
                  ? t('billing.cancelSubscription')
                  : isDowngradeTier || (tier.tier === subscription?.tier)
                  ? t('billing.changePlan')
                  : t('billing.upgrade')}
              </Button>
            </Card>
          );
        })}
      </div>

      {/* Cancel Subscription Confirmation Dialog */}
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

      {/* Upgrade Subscription Confirmation Dialog */}
      <AlertDialog open={showUpgradeDialog} onOpenChange={setShowUpgradeDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('billing.confirmUpgrade')}</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingUpgrade && `Are you sure you want to upgrade to ${pendingUpgrade.tier} (${pendingUpgrade.billingInterval})?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingUpgrade) {
                  upgradeSubscription.mutate(pendingUpgrade);
                }
                setShowUpgradeDialog(false);
                setPendingUpgrade(null);
              }}
            >
              {t('billing.confirmUpgradeButton')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
