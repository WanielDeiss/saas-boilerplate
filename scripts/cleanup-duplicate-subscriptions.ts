/**
 * Cleanup duplicate Stripe subscriptions
 * Keeps the newest active subscription and cancels all others
 * Usage: npx tsx scripts/cleanup-duplicate-subscriptions.ts <email>
 */

import Stripe from 'stripe';
import { db } from '../server/db';
import { users, subscriptions } from '../shared/schema';
import { eq } from 'drizzle-orm';
import { config } from '../server/shared/lib/config';

async function cleanupDuplicateSubscriptions(email: string) {
  console.log(`\n🧹 Cleaning up duplicate subscriptions for: ${email}\n`);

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

  // Get subscription from DB
  const [dbSubscription] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, user.id))
    .limit(1);

  if (!dbSubscription || !dbSubscription.stripeCustomerId) {
    console.log('❌ No Stripe customer ID found');
    process.exit(1);
  }

  // Get all subscriptions from Stripe
  const stripeSubscriptions = await stripe.subscriptions.list({
    customer: dbSubscription.stripeCustomerId,
    limit: 100,
  });

  console.log(`📋 Found ${stripeSubscriptions.data.length} subscription(s) in Stripe\n`);

  // Filter active/trialing subscriptions
  const activeSubscriptions = stripeSubscriptions.data.filter(
    sub => sub.status === 'active' || sub.status === 'trialing'
  );

  if (activeSubscriptions.length === 0) {
    console.log('✅ No active subscriptions to clean up');
    process.exit(0);
  }

  if (activeSubscriptions.length === 1) {
    console.log('✅ Only 1 active subscription - no duplicates to clean up');
    console.log(`   Subscription ID: ${activeSubscriptions[0].id}`);
    process.exit(0);
  }

  console.log(`⚠️  Found ${activeSubscriptions.length} active/trialing subscriptions - duplicates detected!\n`);

  // Sort by creation date (newest first)
  const sortedSubscriptions = activeSubscriptions.sort((a, b) => b.created - a.created);

  // Keep the newest one
  const keepSubscription = sortedSubscriptions[0];
  const cancelSubscriptions = sortedSubscriptions.slice(1);

  console.log(`✅ Keeping newest subscription: ${keepSubscription.id}`);
  console.log(`   Created: ${new Date(keepSubscription.created * 1000).toISOString()}`);
  console.log(`   Status: ${keepSubscription.status}`);
  console.log(`   Price ID: ${keepSubscription.items.data[0]?.price.id || 'N/A'}\n`);

  console.log(`🗑️  Canceling ${cancelSubscriptions.length} duplicate subscription(s):\n`);

  for (const sub of cancelSubscriptions) {
    console.log(`   [${sub.id}] Created: ${new Date(sub.created * 1000).toISOString()}`);

    try {
      await stripe.subscriptions.cancel(sub.id);
      console.log(`   ✅ Canceled`);
    } catch (error: any) {
      console.log(`   ❌ Failed: ${error.message}`);
    }
  }

  console.log(`\n✅ Cleanup complete!\n`);
  process.exit(0);
}

const email = process.argv[2];

if (!email) {
  console.error('Usage: npx tsx scripts/cleanup-duplicate-subscriptions.ts <email>');
  process.exit(1);
}

cleanupDuplicateSubscriptions(email);
