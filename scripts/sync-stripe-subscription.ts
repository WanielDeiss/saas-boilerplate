/**
 * Sync user subscription from Stripe
 * Usage: npx tsx scripts/sync-stripe-subscription.ts <email>
 */

import Stripe from 'stripe';
import { db } from '../server/db';
import { users, subscriptions } from '../shared/schema';
import { eq } from 'drizzle-orm';
import { config } from '../server/shared/lib/config';

async function syncStripeSubscription(email: string) {
  console.log(`\n🔍 Syncing subscription from Stripe for: ${email}\n`);

  if (!config.stripe) {
    console.error('❌ Stripe not configured');
    process.exit(1);
  }

  const stripe = new Stripe(config.stripe.secretKey, {
    apiVersion: '2024-11-20.acacia',
    typescript: true,
  });

  // Get user
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!user) {
    console.log('❌ User not found');
    process.exit(1);
  }

  console.log('✅ User found:', user.id);

  // Get subscription from DB
  const [dbSubscription] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, user.id))
    .limit(1);

  if (!dbSubscription) {
    console.log('❌ No subscription found in DB');
    process.exit(1);
  }

  console.log('\n📦 Current DB Subscription:');
  console.log(`   Tier: ${dbSubscription.tier}`);
  console.log(`   Stripe Customer ID: ${dbSubscription.stripeCustomerId || 'NULL'}`);
  console.log(`   Stripe Subscription ID: ${dbSubscription.stripeSubscriptionId || 'NULL'}`);

  if (!dbSubscription.stripeCustomerId) {
    console.log('\n❌ No Stripe customer ID - cannot sync');
    process.exit(1);
  }

  // Get subscriptions from Stripe
  console.log('\n🔄 Fetching subscriptions from Stripe...');
  const stripeSubscriptions = await stripe.subscriptions.list({
    customer: dbSubscription.stripeCustomerId,
    limit: 10,
  });

  if (stripeSubscriptions.data.length === 0) {
    console.log('❌ No subscriptions found in Stripe for this customer');
    process.exit(1);
  }

  console.log(`\n✅ Found ${stripeSubscriptions.data.length} subscription(s) in Stripe:\n`);

  stripeSubscriptions.data.forEach((sub, idx) => {
    console.log(`   [${idx + 1}] Subscription ID: ${sub.id}`);
    console.log(`       Status: ${sub.status}`);
    console.log(`       Created: ${new Date(sub.created * 1000).toISOString()}`);
    console.log(`       Current Period: ${new Date(sub.current_period_start * 1000).toLocaleDateString()} - ${new Date(sub.current_period_end * 1000).toLocaleDateString()}`);
    console.log(`       Cancel at Period End: ${sub.cancel_at_period_end}`);

    if (sub.items.data.length > 0) {
      const item = sub.items.data[0];
      console.log(`       Price ID: ${item.price.id}`);
      console.log(`       Amount: ${item.price.unit_amount ? item.price.unit_amount / 100 : 'N/A'} ${item.price.currency}`);
      console.log(`       Interval: ${item.price.recurring?.interval || 'N/A'}`);
    }
    console.log('');
  });

  // Find active subscription
  const activeSubscription = stripeSubscriptions.data.find(
    sub => sub.status === 'active' || sub.status === 'trialing'
  );

  if (!activeSubscription) {
    console.log('⚠️  No active subscription found in Stripe');
    process.exit(1);
  }

  console.log(`\n✅ Active subscription found: ${activeSubscription.id}`);
  console.log(`   Status: ${activeSubscription.status}`);

  // Extract data
  const priceId = activeSubscription.items.data[0]?.price.id;
  const metadata = activeSubscription.metadata || {};

  // Map price ID to tier
  function mapPriceIdToTier(priceId: string): 'free' | 'pro' | 'enterprise' {
    if (priceId === config.stripe?.priceIdProMonthly || priceId === config.stripe?.priceIdProYearly) {
      return 'pro';
    }
    if (priceId === config.stripe?.priceIdEnterprise) {
      return 'enterprise';
    }
    return 'free';
  }

  function mapPriceIdToBillingInterval(priceId: string): 'monthly' | 'yearly' | null {
    if (priceId === config.stripe?.priceIdProMonthly) return 'monthly';
    if (priceId === config.stripe?.priceIdProYearly) return 'yearly';
    if (priceId === config.stripe?.priceIdEnterprise) return 'monthly';
    return null;
  }

  const tier = metadata.tier || mapPriceIdToTier(priceId!);
  const billingInterval = metadata.billingInterval || mapPriceIdToBillingInterval(priceId!);

  console.log(`\n📝 Updating DB subscription...`);
  console.log(`   Tier: ${tier}`);
  console.log(`   Billing Interval: ${billingInterval}`);
  console.log(`   Stripe Subscription ID: ${activeSubscription.id}`);
  console.log(`   Stripe Price ID: ${priceId}`);

  // Update DB
  await db
    .update(subscriptions)
    .set({
      tier: tier as any,
      status: activeSubscription.status,
      billingInterval: billingInterval as any,
      stripeSubscriptionId: activeSubscription.id,
      stripePriceId: priceId,
      currentPeriodStart: new Date(activeSubscription.current_period_start * 1000),
      currentPeriodEnd: new Date(activeSubscription.current_period_end * 1000),
      cancelAtPeriodEnd: activeSubscription.cancel_at_period_end,
      updatedAt: new Date(),
    })
    .where(eq(subscriptions.id, dbSubscription.id));

  console.log('\n✅ Subscription synced successfully!\n');
  process.exit(0);
}

const email = process.argv[2];

if (!email) {
  console.error('Usage: npx tsx scripts/sync-stripe-subscription.ts <email>');
  process.exit(1);
}

syncStripeSubscription(email);
