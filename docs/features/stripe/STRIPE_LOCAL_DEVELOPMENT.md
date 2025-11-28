# Stripe Local Development Setup

## Prerequisites

Install Stripe CLI: https://stripe.com/docs/stripe-cli#install

```bash
# macOS
brew install stripe/stripe-cli/stripe

# Windows
scoop install stripe

# Linux
curl -s https://packages.stripe.com/api/v1/keys/stripe-cli-pub.gpg | sudo apt-key add -
```

## Setup

1. Login to Stripe CLI:
   ```bash
   stripe login
   ```

2. Start dev server with webhook forwarding:
   ```bash
   npm run dev:with-stripe
   ```

   This runs:
   - Express server on port 5000
   - Stripe webhook forwarding to `localhost:5000/api/billing/webhook`

3. Copy webhook signing secret from CLI output:
   ```
   Ready! Your webhook signing secret is whsec_xxxxx
   ```

4. Update `.env`:
   ```env
   STRIPE_WEBHOOK_SECRET=whsec_xxxxx
   ```

5. Restart server (Ctrl+C then `npm run dev:with-stripe`)

## Testing

1. Go to `http://localhost:5000/billing`
2. Click "Upgrade to Pro"
3. Use test card: `4242 4242 4242 4242`
4. Complete payment
5. Watch server logs for webhook events
6. Watch frontend for syncing banner
7. Verify plan updates in UI

## Troubleshooting

**Webhooks not received:**
- Ensure Stripe CLI is running
- Check webhook secret matches `.env`
- Check server logs for signature errors

**Session sync stuck on "processing":**
- Check webhook handler logs
- Verify subscription created in database
- Check session ID in URL is valid
