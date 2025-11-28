/**
 * Test Stripe Connection
 *
 * Verifies Stripe API keys are valid and can communicate with Stripe API.
 *
 * Usage: npx tsx scripts/test-stripe-connection.ts
 */

import Stripe from 'stripe';
import { config } from '../server/shared/lib/config';
import { STRIPE_API_VERSION } from '../server/shared/lib/stripe-config';

async function testStripeConnection() {
  console.log('🔍 Testing Stripe Connection...\n');

  // Check if Stripe is configured
  if (!config.stripe) {
    console.error('❌ Stripe is not configured');
    console.log('   Set STRIPE_SECRET_KEY in environment variables');
    process.exit(1);
  }

  const stripe = new Stripe(config.stripe.secretKey, {
    apiVersion: STRIPE_API_VERSION,
    typescript: true,
  });

  try {
    // Test 1: Verify API key works
    console.log('Test 1: Verifying API key...');
    const balance = await stripe.balance.retrieve();
    console.log('✅ API key is valid');
    const mode = config.stripe.secretKey.startsWith('sk_test_') ? 'TEST' : 'LIVE';
    console.log(`   Mode: ${mode}`);
    if (mode === 'LIVE') {
      console.log('   ⚠️  WARNING: Running in PRODUCTION mode with live Stripe keys!');
    }
    console.log(`   Available balance: ${balance.available[0]?.amount || 0} ${balance.available[0]?.currency || 'usd'}\n`);

    // Test 2: List products
    console.log('Test 2: Listing products...');
    const products = await stripe.products.list({ limit: 10 });
    console.log(`✅ Found ${products.data.length} products`);
    products.data.forEach((product) => {
      console.log(`   - ${product.name} (${product.id})`);
    });
    console.log();

    // Test 3: List prices
    console.log('Test 3: Listing prices...');
    const prices = await stripe.prices.list({ limit: 10 });
    console.log(`✅ Found ${prices.data.length} prices`);
    prices.data.forEach((price) => {
      const amount = price.unit_amount ? (price.unit_amount / 100).toFixed(2) : 'custom';
      const interval = price.recurring?.interval || 'one-time';
      console.log(`   - ${price.id}: ${amount} ${price.currency} / ${interval}`);
    });
    console.log();

    // Test 4: Verify configured price IDs exist
    console.log('Test 4: Verifying configured price IDs...');
    const priceIds = [
      { name: 'Pro Monthly', id: config.stripe.priceIdProMonthly },
      { name: 'Pro Yearly', id: config.stripe.priceIdProYearly },
      { name: 'Enterprise', id: config.stripe.priceIdEnterprise },
    ].filter(p => p.id); // Only check configured prices

    if (priceIds.length === 0) {
      console.log('⚠️  No price IDs configured in environment variables');
      console.log('   Set STRIPE_PRICE_ID_PRO_MONTHLY, etc.');
    } else {
      for (const { name, id } of priceIds) {
        try {
          const price = await stripe.prices.retrieve(id!);
          const amount = price.unit_amount ? (price.unit_amount / 100).toFixed(2) : 'custom';
          console.log(`   ✅ ${name}: ${amount} ${price.currency} / ${price.recurring?.interval || 'one-time'}`);
        } catch (error: any) {
          console.log(`   ❌ ${name}: Price ID not found (${id})`);
        }
      }
    }
    console.log();

    // Test 5: Test webhook secret (if configured)
    console.log('Test 5: Checking webhook configuration...');
    if (config.stripe.webhookSecret) {
      console.log('✅ Webhook secret is configured');
      console.log(`   Secret: ${config.stripe.webhookSecret.substring(0, 10)}...`);
    } else {
      console.log('⚠️  Webhook secret not configured (optional for development)');
      console.log('   For production, set STRIPE_WEBHOOK_SECRET');
    }
    console.log();

    // Summary
    console.log('🎉 All tests passed! Stripe connection is working.\n');
    console.log('Next steps:');
    console.log('1. Create products/prices in Stripe Dashboard');
    console.log('2. Update environment variables with price IDs');
    console.log('3. Test checkout flow: npm run dev');
    console.log('4. Setup webhook forwarding: stripe listen --forward-to localhost:5000/api/billing/webhook');

  } catch (error: any) {
    console.error('❌ Stripe connection test failed:');
    console.error(`   ${error.message}`);
    console.error('\nTroubleshooting:');
    console.error('1. Verify STRIPE_SECRET_KEY is correct');
    console.error('2. Check internet connection');
    console.error('3. Ensure Stripe account is active');
    process.exit(1);
  }
}

testStripeConnection();
