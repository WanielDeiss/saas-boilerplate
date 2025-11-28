/**
 * Billing Configuration
 * Centralizes Stripe pricing configuration for easy customization
 */

import { config } from '@server/shared/lib/config';

export interface PriceTier {
  id: string;
  name: string;
  priceMonthly?: number; // In cents
  priceYearly?: number; // In cents
  stripePriceIdMonthly?: string;
  stripePriceIdYearly?: string;
  features: string[];
  limits: {
    apiCalls: number;
    storage: number; // In GB
  };
}

/**
 * Pricing tiers configuration
 * Customize this object to change your SaaS pricing
 *
 * Note: 'free' tier is included for reference and limit checking,
 * but checkout sessions can only be created for paid tiers (pro, ultra).
 * Users are automatically assigned 'free' tier on signup.
 */
export const PRICING_TIERS: Record<string, PriceTier> = {
  free: {
    id: 'free',
    name: 'Free',
    priceMonthly: 0,
    features: [
      '100 API calls per month',
      '1 GB storage',
      'Basic support',
      'Community access',
    ],
    limits: {
      apiCalls: 100,
      storage: 1,
    },
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    priceMonthly: 2900, // $29.00
    priceYearly: 29000, // $290.00 (save ~17%)
    stripePriceIdMonthly: config.stripe?.priceIdProMonthly,
    stripePriceIdYearly: config.stripe?.priceIdProYearly,
    features: [
      '10,000 API calls per month',
      '100 GB storage',
      'Priority support',
      'Advanced features',
      '14-day free trial',
    ],
    limits: {
      apiCalls: 10000,
      storage: 100,
    },
  },
  ultra: {
    id: 'ultra',
    name: 'Ultra',
    priceMonthly: 9900, // $99.00
    priceYearly: 99000, // $990.00 (save ~17%)
    stripePriceIdMonthly: config.stripe?.priceIdUltraMonthly,
    stripePriceIdYearly: config.stripe?.priceIdUltraYearly,
    features: [
      'Unlimited API calls',
      'Unlimited storage',
      'Dedicated support',
      'Custom integrations',
      'SLA guarantee',
    ],
    limits: {
      apiCalls: -1, // -1 = unlimited
      storage: -1, // -1 = unlimited
    },
  },
};

/**
 * Get pricing tier configuration
 */
export function getPricingTier(tierId: string): PriceTier | undefined {
  return PRICING_TIERS[tierId];
}

/**
 * Check if user has exceeded usage limits
 *
 * @future This will be used by usage tracking middleware
 * to enforce tier-based rate limiting and quotas
 */
export function hasExceededLimit(tier: string, metric: 'apiCalls' | 'storage', currentUsage: number): boolean {
  const tierConfig = getPricingTier(tier);
  if (!tierConfig) return false;

  const limit = tierConfig.limits[metric];
  if (limit === -1) return false; // Unlimited

  return currentUsage >= limit;
}

/**
 * Get price ID for tier and billing interval
 */
export function getPriceId(tier: string, interval: 'monthly' | 'yearly'): string | undefined {
  const tierConfig = getPricingTier(tier);
  if (!tierConfig) return undefined;

  return interval === 'monthly'
    ? tierConfig.stripePriceIdMonthly
    : tierConfig.stripePriceIdYearly;
}

/**
 * Get tier and billing interval from Stripe price ID
 * Returns { tier, billingInterval } or undefined if not found
 */
export function getTierFromPriceId(priceId: string): { tier: 'pro' | 'ultra'; billingInterval: 'monthly' | 'yearly' } | undefined {
  // Check all tiers
  for (const [tierKey, tierConfig] of Object.entries(PRICING_TIERS)) {
    if (tierKey === 'free') continue; // Free has no price ID

    if (tierConfig.stripePriceIdMonthly === priceId) {
      return { tier: tierKey as 'pro' | 'ultra', billingInterval: 'monthly' };
    }

    if (tierConfig.stripePriceIdYearly === priceId) {
      return { tier: tierKey as 'pro' | 'ultra', billingInterval: 'yearly' };
    }
  }

  return undefined;
}

/**
 * Validate pricing configuration at startup
 * Logs warnings for missing price IDs
 */
export function validatePricingConfig(): void {
  if (!config.stripe) {
    console.warn('[Billing Config] ⚠️  Stripe not configured - price IDs unavailable');
    return;
  }

  const missing: string[] = [];
  if (!PRICING_TIERS.pro.stripePriceIdMonthly) missing.push('Pro Monthly');
  if (!PRICING_TIERS.pro.stripePriceIdYearly) missing.push('Pro Yearly');
  if (!PRICING_TIERS.ultra.stripePriceIdMonthly) missing.push('Ultra Monthly');
  if (!PRICING_TIERS.ultra.stripePriceIdYearly) missing.push('Ultra Yearly');

  if (missing.length > 0) {
    console.warn(`[Billing Config] ⚠️  Missing price IDs: ${missing.join(', ')}`);
    console.warn('[Billing Config] Set environment variables: STRIPE_PRICE_ID_PRO_MONTHLY, etc.');
  } else {
    console.log('[Billing Config] ✅ All price IDs configured');
  }
}

// Validate configuration at startup
validatePricingConfig();
