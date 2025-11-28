import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { CurrentPlan } from './components/CurrentPlan';
import { AvailablePlans } from './components/AvailablePlans';
import { Card } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { useInvoices } from './hooks/use-billing-api';
import { useAuth } from '@/shared/hooks/use-auth';
import { useToast } from '@/shared/hooks/use-toast';
import { Download, FileText, AlertCircle } from 'lucide-react';
import { useLocation } from 'wouter';
import { useCheckoutSession } from './hooks/use-checkout-session';
import { useQueryClient, useQuery } from '@tanstack/react-query';
import { getQueryFn } from '@/shared/lib/queryClient';
import type { UserWithSubscription } from '@shared/schema';

export default function Billing() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { data: invoices, isLoading: invoicesLoading } = useInvoices();
  const [location] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get refetch function for user data
  // Note: Using separate useQuery instead of useAuth().refetch because useAuth doesn't expose refetch
  const { refetch: refetchUser } = useQuery<UserWithSubscription>({
    queryKey: ["/api/auth/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    retry: false,
  });

  // Extract session ID from URL
  const [sessionId, setSessionId] = useState<string | null>(null);
  const { data: sessionStatus } = useCheckoutSession(sessionId);

  // Handle success/canceled query params from Stripe redirects
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const successParam = params.get('success');
    const sessionIdParam = params.get('session_id');

    if (successParam === 'true' && sessionIdParam) {
      console.log('[Billing] Checkout success detected, session:', sessionIdParam);

      // Show initial processing toast
      toast({
        title: t('common.processing'),
        description: t('billing.subscriptionActivatedDesc'),
      });

      // Start polling session status
      setSessionId(sessionIdParam);

      // Clean URL
      window.history.replaceState({}, '', '/billing');
    }

    if (params.get('canceled') === 'true') {
      toast({
        title: t('billing.checkoutCanceled'),
        description: t('billing.checkoutCanceledDesc'),
        variant: 'destructive',
      });
      window.history.replaceState({}, '', '/billing');
    }

    if (params.get('canceled_subscription') === 'true') {
      toast({
        title: t('billing.subscriptionCanceled'),
        description: t('billing.subscriptionCanceledDesc'),
      });
      // Remove query param
      window.history.replaceState({}, '', '/billing');
    }
  }, [location, toast, t]);

  // Handle session status updates
  useEffect(() => {
    if (!sessionStatus) return;

    console.log('[Billing] Session status:', sessionStatus.status, sessionStatus.message);

    if (sessionStatus.status === 'complete') {
      console.log('[Billing] Subscription sync complete!');

      // Invalidate caches to refetch data
      queryClient.invalidateQueries({ queryKey: ['/api/billing/subscription'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user/profile'] });

      // Refetch user to update auth context
      refetchUser();

      // Stop polling
      setSessionId(null);

      // Show completion toast with subscription tier
      const tier = sessionStatus.subscription?.tier || 'pro';
      const tierName = tier === 'free' ? t('billing.tierFree') :
                       tier === 'pro' ? t('billing.tierPro') :
                       tier === 'ultra' ? t('billing.tierEnterprise') :
                       tier;
      toast({
        title: t('billing.subscriptionActivated'),
        description: `${t('billing.subscriptionActivatedDesc')} ${tierName}`,
      });
    }
  }, [sessionStatus, queryClient, refetchUser, toast, t]);

  if (!user) return null;

  // Show syncing banner
  const isSyncing = sessionStatus?.status === 'processing' || sessionStatus?.status === 'pending';

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Syncing Banner */}
      {isSyncing && (
        <Card className="p-4 bg-blue-50 border-blue-200">
          <div className="flex items-center gap-3">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            <div>
              <p className="text-sm font-medium text-blue-900">
                {sessionStatus?.message || t('billing.activatingSubscription')}
              </p>
              <p className="text-xs text-blue-700">{t('billing.activationTakesSeconds')}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">{t('billing.title')}</h1>
        <p className="text-muted-foreground">
          {t('billing.subtitle')}
        </p>
      </div>

      {/* Current Plan Section */}
      <CurrentPlan />

      {/* Available Plans Section */}
      <AvailablePlans />

      {/* Invoice History Section */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-semibold mb-2">{t('billing.invoiceHistory')}</h2>
            <p className="text-muted-foreground">
              {t('billing.invoiceHistoryDesc')}
            </p>
          </div>
        </div>

        {invoicesLoading ? (
          <div className="text-center py-8 text-muted-foreground">
            {t('billing.loadingInvoices')}
          </div>
        ) : !invoices || invoices.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">{t('billing.noInvoices')}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {invoices.map((invoice) => (
              <div
                key={invoice.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <FileText className="w-5 h-5 text-gray-600" />
                  <div>
                    <p className="font-medium">
                      {new Date(invoice.created).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      ${(invoice.amount / 100).toFixed(2)} {invoice.currency.toUpperCase()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Badge
                    variant={invoice.status === 'paid' ? 'default' : 'destructive'}
                  >
                    {invoice.status === 'paid' && t('billing.paid')}
                    {invoice.status === 'open' && t('billing.open')}
                    {invoice.status === 'void' && t('billing.void')}
                    {invoice.status === 'uncollectible' && t('billing.uncollectible')}
                  </Badge>

                  <div className="flex gap-2">
                    {invoice.hostedUrl && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(invoice.hostedUrl, '_blank')}
                      >
                        {t('common.view')}
                      </Button>
                    )}
                    {invoice.pdfUrl && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(invoice.pdfUrl, '_blank')}
                      >
                        <Download className="w-4 h-4 mr-1" />
                        {t('billing.pdf')}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Help Section */}
      <Card className="p-6 bg-blue-50 border-blue-200">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <h3 className="font-semibold text-blue-900 mb-1">{t('billing.needHelp')}</h3>
            <p className="text-sm text-blue-800">
              {t('billing.needHelpDesc')}{' '}
              <a
                href="mailto:support@example.com"
                className="underline hover:text-blue-600"
              >
                support@example.com
              </a>
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
