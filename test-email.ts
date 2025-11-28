/**
 * Test Script for Resend Email Integration
 *
 * Usage: tsx test-email.ts
 *
 * This script tests the email service configuration and sends a test email.
 * In Test Mode (using onboarding@resend.dev), the email will be sent to
 * delivered@resend.dev instead of the real recipient.
 */

import { emailService } from './server/features/email/email.service';

async function testEmail() {
  console.log('\n=== Resend Email Integration Test ===\n');

  const testRecipient = 'nocodereviews@gmail.com';

  try {
    console.log('📧 Sending test email to:', testRecipient);
    console.log('⏳ Please wait...\n');

    await emailService.sendTestEmail(testRecipient);

    console.log('\n✅ Test completed successfully!');
    console.log('\n📋 Next steps:');
    console.log('   1. Check the console output above for email details');
    console.log('   2. If in Test Mode, check Resend Dashboard: https://resend.com/emails');
    console.log('   3. If using verified domain, check recipient inbox\n');

  } catch (error) {
    console.error('\n❌ Test failed:');
    console.error(error);
    console.log('\n🔍 Troubleshooting:');
    console.log('   1. Verify RESEND_API_KEY is set in Replit Secrets');
    console.log('   2. Check that API key is valid');
    console.log('   3. Ensure you have an active Resend account\n');
    process.exit(1);
  }
}

// Run the test
testEmail();
