import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { Check, AlertCircle, Calendar } from 'lucide-react';
import { useAuth } from '@/shared/hooks/use-auth';
import {
  useCreateCheckoutSession,
  useSubscription
} from '@/app/features/billing/hooks/use-billing-api';
import { useLocation } from 'wouter';

export default function Pricing() {
  const [billingInterval, setBillingInterval] = useState<'monthly' | 'yearly'>('monthly');
  const { isAuthenticated } = useAuth();
  const { data: subscription } = useSubscription();
  const createCheckout = useCreateCheckoutSession();
  const [, setLocation] = useLocation();

  // Helper: Check if tier + interval is current plan
  const isCurrentPlan = (tier: 'free' | 'pro' | 'ultra') => {
    if (!subscription) return false;
    const isSameTier = subscription.tier === tier;
    const isSameInterval = tier === 'free' || subscription.billingInterval === billingInterval;
    return isSameTier && isSameInterval;
  };

  // Helper: Handle plan selection
  const handlePlanClick = async (tier: 'free' | 'pro' | 'ultra', ctaAction?: 'contact') => {
    // Contact sales for ultra
    if (ctaAction === 'contact') {
      window.location.href = 'mailto:sales@example.com';
      return;
    }

    // Skip free tier
    if (tier === 'free') return;

    // Require authentication
    if (!isAuthenticated) {
      setLocation('/login');
      return;
    }

    // If already has subscription, redirect to billing page for upgrades
    if (subscription && subscription.tier !== 'free') {
      setLocation('/billing');
      return;
    }

    // New subscription - use checkout
    try {
      createCheckout.mutate({
        tier,
        billingInterval,
        trialPeriodDays: tier === 'pro' ? 14 : undefined,
      });
    } catch (error) {
      console.error('Checkout failed:', error);
    }
  };

  const tiers = [
    {
      name: 'Free',
      tier: 'free' as const,
      price: 0,
      description: 'Perfect for getting started',
      features: [
        '100 API calls per month',
        '1 GB storage',
        'Basic support',
        'Community access',
      ],
    },
    {
      name: 'Pro',
      tier: 'pro' as const,
      price: billingInterval === 'monthly' ? 29 : 290,
      description: 'For professionals and small teams',
      features: [
        '10,000 API calls per month',
        '100 GB storage',
        'Priority support',
        'Advanced features',
        '14-day free trial',
      ],
      highlighted: true,
    },
    {
      name: 'Enterprise',
      tier: 'ultra' as const,
      price: 'Custom',
      description: 'For large organizations',
      features: [
        'Unlimited API calls',
        'Unlimited storage',
        'Dedicated support',
        'Custom integrations',
        'SLA guarantee',
      ],
      ctaAction: 'contact' as const,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white py-20 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
            Simple, Transparent Pricing
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground mb-8">
            Choose the plan that's right for you
          </p>

          {/* Billing Toggle */}
          <div className="inline-flex items-center gap-2 sm:gap-4 bg-white rounded-lg p-2 shadow-sm">
            <button
              onClick={() => setBillingInterval('monthly')}
              className={`px-4 sm:px-6 py-2 rounded-md font-medium text-sm sm:text-base transition-colors ${
                billingInterval === 'monthly'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingInterval('yearly')}
              className={`px-4 sm:px-6 py-2 rounded-md font-medium text-sm sm:text-base transition-colors ${
                billingInterval === 'yearly'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Yearly
              <span className="ml-1 sm:ml-2 text-xs sm:text-sm text-green-600 font-semibold">
                Save 17%
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {tiers.map((tier) => (
            <Card
              key={tier.name}
              className={`p-8 relative ${
                tier.highlighted
                  ? 'border-blue-600 border-2 shadow-xl scale-105'
                  : 'border-gray-200'
              }`}
            >
              {tier.highlighted && (
                <div className="absolute top-0 right-8 transform -translate-y-1/2">
                  <span className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold mb-2">{tier.name}</h3>
                <p className="text-muted-foreground mb-4">{tier.description}</p>
                <div className="flex items-baseline justify-center gap-1">
                  {typeof tier.price === 'number' ? (
                    <>
                      <span className="text-5xl font-bold">${tier.price}</span>
                      <span className="text-muted-foreground">
                        /{billingInterval === 'monthly' ? 'mo' : 'yr'}
                      </span>
                    </>
                  ) : (
                    <span className="text-5xl font-bold">{tier.price}</span>
                  )}
                </div>
              </div>

              <ul className="space-y-4 mb-8">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                className="w-full"
                variant={tier.highlighted ? 'default' : 'outline'}
                disabled={
                  isCurrentPlan(tier.tier) ||
                  createCheckout.isPending
                }
                onClick={() => handlePlanClick(tier.tier, tier.ctaAction)}
              >
                {createCheckout.isPending
                  ? 'Loading...'
                  : isCurrentPlan(tier.tier)
                  ? 'Current Plan'
                  : tier.ctaAction === 'contact'
                  ? 'Contact Sales'
                  : tier.tier === 'free'
                  ? 'Get Started'
                  : 'Start Free Trial'}
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
