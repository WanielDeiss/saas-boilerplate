/**
 * Check user subscription details
 * Usage: npx tsx scripts/check-user-subscription.ts <email>
 */

import { db } from '../server/db';
import { users, subscriptions } from '../shared/schema';
import { eq } from 'drizzle-orm';

async function checkUserSubscription(email: string) {
  console.log(`\n🔍 Checking subscription for: ${email}\n`);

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

  console.log('✅ User found:');
  console.log(`   ID: ${user.id}`);
  console.log(`   Email: ${user.email}`);
  console.log(`   Name: ${user.firstName} ${user.lastName}`);
  console.log(`   Created: ${user.createdAt}`);

  // Get subscription
  const [subscription] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, user.id))
    .limit(1);

  if (!subscription) {
    console.log('\n❌ No subscription found');
    process.exit(1);
  }

  console.log('\n📦 Subscription Details:');
  console.log(`   Tier: ${subscription.tier}`);
  console.log(`   Status: ${subscription.status}`);
  console.log(`   Billing Interval: ${subscription.billingInterval || 'N/A'}`);
  console.log(`   Stripe Customer ID: ${subscription.stripeCustomerId || 'NULL'}`);
  console.log(`   Stripe Subscription ID: ${subscription.stripeSubscriptionId || 'NULL'}`);
  console.log(`   Stripe Price ID: ${subscription.stripePriceId || 'NULL'}`);
  console.log(`   Current Period Start: ${subscription.currentPeriodStart || 'N/A'}`);
  console.log(`   Current Period End: ${subscription.currentPeriodEnd || 'N/A'}`);
  console.log(`   Cancel at Period End: ${subscription.cancelAtPeriodEnd}`);
  console.log(`   Scheduled Tier: ${subscription.scheduledTier || 'NULL'}`);
  console.log(`   Scheduled Billing Interval: ${subscription.scheduledBillingInterval || 'NULL'}`);
  console.log(`   Scheduled Change Date: ${subscription.scheduledChangeDate || 'N/A'}`);
  console.log(`   Created: ${subscription.createdAt}`);
  console.log(`   Updated: ${subscription.updatedAt}`);

  console.log('\n');
  process.exit(0);
}

const email = process.argv[2];

if (!email) {
  console.error('Usage: npx tsx scripts/check-user-subscription.ts <email>');
  process.exit(1);
}

checkUserSubscription(email);
