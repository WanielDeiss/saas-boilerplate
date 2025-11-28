# Stripe Webhook Setup für lokale Entwicklung

## Problem: Webhooks erreichen localhost nicht!

Stripe kann keine Webhooks an `localhost` senden, weil dein Computer nicht vom Internet erreichbar ist.

## Lösungen:

### Option 1: Stripe CLI (Empfohlen für Entwicklung)

1. **Installiere Stripe CLI:**
   ```bash
   # Windows (Scoop)
   scoop install stripe

   # Oder download von: https://stripe.com/docs/stripe-cli
   ```

2. **Login:**
   ```bash
   stripe login
   ```

3. **Starte Webhook-Forwarding:**
   ```bash
   stripe listen --forward-to localhost:5000/api/billing/webhook
   ```

   Dies gibt dir ein **Webhook Secret** (whsec_xxx) - kopiere es!

4. **Update .env:**
   ```
   STRIPE_WEBHOOK_SECRET=whsec_xxx  # Das neue Secret von stripe listen
   ```

5. **Teste Checkout:**
   - Verwende Stripe Testmodus
   - Mache einen Checkout
   - Stripe CLI zeigt alle Webhook-Events in Echtzeit!

### Option 2: ngrok (Alternative)

1. **Installiere ngrok:** https://ngrok.com/

2. **Starte Tunnel:**
   ```bash
   ngrok http 5000
   ```

3. **Kopiere die HTTPS URL** (z.B. https://abc123.ngrok.io)

4. **Stripe Dashboard → Developers → Webhooks:**
   - Klicke "Add endpoint"
   - URL: `https://abc123.ngrok.io/api/billing/webhook`
   - Events: Wähle alle `checkout.*` und `customer.subscription.*` Events
   - Speichere das Webhook Secret

5. **Update .env:**
   ```
   STRIPE_WEBHOOK_SECRET=whsec_xxx  # Von Stripe Dashboard
   ```

## Verification

Nach Setup solltest du in den Logs sehen:
```
[Billing] ✅ Verified webhook: checkout.session.completed
[Billing] 🔍 DIAGNOSTIC: checkout.session.completed webhook
[Billing] ✅ Syncing subscription: sub_xxx
```

Wenn du KEINE Webhook-Logs siehst → Webhooks erreichen deinen Server nicht!
