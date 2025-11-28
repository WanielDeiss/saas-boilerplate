/**
 * Check Stripe product configuration
 * Run with: npx tsx check-stripe-products.ts
 */

import Stripe from 'stripe';
import { config } from './server/shared/lib/config';

async function checkProducts() {
  if (!config.stripe) {
    console.error('[Check] Stripe not configured!');
    process.exit(1);
  }

  const stripe = new Stripe(config.stripe.secretKey, {
    apiVersion: '2024-11-20.acacia',
  });

  console.log('[Check] Fetching prices...\n');

  const priceIds = [
    { name: 'Pro Monthly', id: config.stripe.priceIdProMonthly },
    { name: 'Pro Yearly', id: config.stripe.priceIdProYearly },
    { name: 'Enterprise', id: config.stripe.priceIdEnterprise },
  ];

  const productIds = new Set<string>();

  for (const { name, id } of priceIds) {
    if (!id) {
      console.log(`❌ ${name}: No price ID configured`);
      continue;
    }

    try {
      const price = await stripe.prices.retrieve(id, { expand: ['product'] });
      const product = price.product as Stripe.Product;

      console.log(`✅ ${name}:`);
      console.log(`   Price ID: ${price.id}`);
      console.log(`   Product ID: ${product.id}`);
      console.log(`   Product Name: ${product.name}`);
      console.log(`   Amount: ${price.unit_amount ? `$${price.unit_amount / 100}` : 'N/A'}`);
      console.log(`   Currency: ${price.currency}`);
      console.log('');

      productIds.add(product.id);
    } catch (error: any) {
      console.error(`❌ ${name}: ${error.message}`);
    }
  }

  console.log('\n=== Summary ===');
  console.log(`Total unique products: ${productIds.size}`);

  if (productIds.size === 1) {
    console.log('✅ All prices belong to the SAME product!');
    console.log('   → Customer Portal scheduled downgrades will work!');
  } else {
    console.log('❌ Prices belong to DIFFERENT products!');
    console.log(`   Product IDs: ${Array.from(productIds).join(', ')}`);
    console.log('   → You need to migrate all prices to a single product for scheduled downgrades');
  }

  process.exit(0);
}

checkProducts();
