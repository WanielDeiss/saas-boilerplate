# Stripe Webhook Testing Guide - Subscription Management

**Erstellt:** 2025-11-18
**Zweck:** Vollständige Testanleitung für Stripe-Webhook-Events mit CLI
**Voraussetzungen:** Stripe CLI authentifiziert (siehe STRIPE_CLI_SETUP.md)

---

## Setup: Webhook Forwarding starten

### Schritt 1: Stripe CLI Webhook Listener starten

```bash
# In Terminal 1 (bleibt offen während Testing):
stripe listen --forward-to localhost:5000/api/billing/webhook
```

**Erwartete Ausgabe:**
```
> Ready! Your webhook signing secret is whsec_xxxxxxxxxxxxx (^C to quit)
```

### Schritt 2: Webhook Secret in .env speichern

```bash
# .env aktualisieren:
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx  # Von Schritt 1 kopieren
```

### Schritt 3: Dev-Server neu starten

```bash
# In Terminal 2:
npm run dev
```

**Erwartete Backend-Logs:**
```
[Billing] ✅ Stripe configured in test mode
[Billing] ✅ All price IDs configured
```

---

## Test 1: Downgrade Flow (Pro → Free)

**Szenario:** Nutzer mit aktivem Pro-Plan downgraded zu Free

### Vorbereitung: Pro-Subscription erstellen

1. Im Browser: `http://localhost:5000/billing`
2. Billing Interval: **Monthly** auswählen
3. **Pro Plan** Button klicken → Checkout
4. Testdaten eingeben:
   - Card: `4242 4242 4242 4242`
   - Expiry: `12/34`
   - CVC: `123`
   - Name: `Test User`
5. Zahlung abschließen → Redirect zu `/billing?success=true`

**Erwartete Webhook-Sequenz (Terminal 1):**
```
✓ checkout.session.completed [evt_xxx]
✓ customer.subscription.created [evt_xxx]
✓ invoice.paid [evt_xxx]
```

**Erwartete DB-Status:**
```sql
SELECT tier, status, billing_interval, cancel_at_period_end
FROM subscriptions
WHERE user_id = 'current-user-id';

-- Result:
-- tier: pro
-- status: active
-- billing_interval: monthly
-- cancel_at_period_end: false
```

### Downgrade durchführen

1. Im Browser: `/billing`
2. Billing Interval: **Monthly** (gleich lassen)
3. **Free Plan** Button klicken → Bestätigen

**Erwartete Backend-Logs (Terminal 2):**
```
[Billing] 🛑 Downgrade scheduled: sub_xxx will cancel on 2025-12-18, then switch to free
```

**Erwartete Frontend-Toast:**
```
Title: "Downgrade geplant"
Description: "Ihr Plan wechselt zu Free am 18.12.2025..."
```

**Erwartete DB-Änderungen:**
```sql
-- tier: pro (noch aktiv)
-- cancel_at_period_end: true
-- scheduled_tier: free
-- scheduled_change_date: 2025-12-18
```

**Erwartete UI:**
- CurrentPlan zeigt blaue Alert-Box: "Geplante Änderung am 18.12.2025 - Ihr Plan wechselt zu: Free"
- "Cancel Subscription" Button wird zu "Resume Subscription"

### Webhook simulieren: subscription.deleted

```bash
# In Terminal 3:
stripe trigger customer.subscription.deleted
```

**Erwartete Backend-Logs:**
```
[Billing] ✅ Verified webhook: customer.subscription.deleted
[Billing] ✅ Downgraded user user-123 to free tier
```

**Erwartete DB-Änderungen:**
```sql
-- tier: free
-- status: active
-- cancel_at_period_end: false
-- scheduled_tier: NULL
-- stripe_subscription_id: NULL
```

**Erwartete Frontend:**
- CurrentPlan zeigt "Free" Badge
- Alert-Box verschwindet
- "View Plans" Button erscheint

✅ **Test erfolgreich:** Downgrade von Pro → Free funktioniert

---

## Test 2: Upgrade Flow (Free → Pro mit Proration)

**Szenario:** Free-Nutzer upgraded zu Pro

### Vorbereitung: Auf Free-Tier setzen

Falls bereits Pro-Plan aktiv, über Test 1 downgraden oder DB manuell setzen:

```sql
UPDATE subscriptions
SET tier = 'free',
    status = 'active',
    stripe_subscription_id = NULL,
    stripe_price_id = NULL,
    billing_interval = NULL
WHERE user_id = 'current-user-id';
```

### Upgrade durchführen

1. Im Browser: `/billing`
2. Billing Interval: **Monthly** auswählen
3. **Pro Plan** Button klicken → Checkout
4. Testdaten:
   - Card: `4242 4242 4242 4242`
   - Trial: 14 Tage (automatisch)
5. Zahlung abschließen

**Erwartete Webhook-Sequenz:**
```
✓ checkout.session.completed [evt_xxx]
  → Erstellt subscription record mit customer_id + tier=pro
✓ customer.subscription.created [evt_xxx]
  → Synct vollständige Subscription-Daten
✓ invoice.paid [evt_xxx]
  → Payment Success Email wird gesendet
```

**Erwartete Backend-Logs:**
```
[Billing] 🔍 DIAGNOSTIC: checkout.session.completed webhook
[Billing] 🔍   - User ID from metadata: user-123
[Billing] 🔍   - Tier from metadata: pro
[Billing] 🎉 Upgrading user from free to pro
[Billing] ✅ Syncing subscription: sub_xxx
[Billing]   - Tier: pro (from metadata)
[Billing]   - Billing Interval: monthly (from metadata)
```

**Erwartete DB-Status:**
```sql
-- tier: pro
-- status: trialing (oder active)
-- billing_interval: monthly
-- stripe_subscription_id: sub_xxx
-- stripe_customer_id: cus_xxx
```

**Erwartete Frontend:**
- CurrentPlan zeigt "Pro" Badge + "Trial" Badge (falls trialing)
- Renewal Date: In 14 Tagen

✅ **Test erfolgreich:** Upgrade von Free → Pro funktioniert

---

## Test 3: Billing Interval Change (Monthly → Yearly)

**Szenario:** Pro-Nutzer wechselt von monthly zu yearly

### Vorbereitung: Pro Monthly aktiv

Über Test 2 sicherstellen, dass Pro (monthly) aktiv ist.

### Interval-Change durchführen

1. Im Browser: `/billing` → CurrentPlan Komponente
2. Billing Interval Toggle: **Yearly** klicken
3. Confirmation Modal erscheint → **Confirm Change** klicken

**Erwartete Backend-Logs:**
```
[Billing] 📅 Interval change scheduled: sub_xxx to yearly on 2025-12-18
```

**Erwartete DB-Änderungen:**
```sql
-- billing_interval: monthly (noch aktiv)
-- scheduled_billing_interval: yearly
-- scheduled_change_date: 2025-12-18
```

**Erwartete Frontend:**
- CurrentPlan zeigt blaue Alert-Box: "Abrechnungsintervall wechselt zu yearly am 18.12.2025"
- Billing Interval Toggle ist disabled

### Webhook simulieren: invoice.paid (Period Renewal)

```bash
# In Terminal 3:
stripe trigger invoice.paid
```

**Erwartete Backend-Logs:**
```
[Billing] 🔄 Applying scheduled billing interval change for sub_xxx...
[Billing] ✅ Applied billing interval change: sub_xxx now yearly
```

**Erwartete DB-Änderungen:**
```sql
-- billing_interval: yearly
-- scheduled_billing_interval: NULL
-- stripe_price_id: price_xxx_yearly (gewechselt!)
```

**Erwartete Frontend:**
- Alert-Box verschwindet
- Billing Interval Toggle zeigt "Yearly" als aktiv
- Toggle ist wieder enabled

✅ **Test erfolgreich:** Billing Interval Change funktioniert

---

## Test 4: Proration Preview (Pro Monthly → Enterprise Monthly)

**Szenario:** Pro-Nutzer upgraded zu Enterprise und sieht Proration-Vorschau

### Vorbereitung: Pro Monthly aktiv

Über Test 2 sicherstellen.

### Upgrade mit Preview durchführen

1. Im Browser: `/billing` → AvailablePlans
2. Billing Interval: **Monthly** (gleich lassen)
3. **Enterprise Plan** Button klicken

**Erwartete Frontend-Modal:**
```
┌─────────────────────────────────────────────┐
│ Upgrade bestätigen                          │
│ Upgrade zu Enterprise monthly               │
│                                              │
│ Anteiliger Betrag für den restlichen        │
│ Zeitraum: $XX.XX                            │
│                                              │
│ Verbleibende Periode: bis DD.MM.YYYY        │
│                                              │
│ [Abbrechen]  [Upgrade bestätigen]          │
└─────────────────────────────────────────────┘
```

**Backend-API-Call:**
```
POST /api/billing/preview-upgrade
{
  "tier": "enterprise",
  "billingInterval": "monthly"
}

Response 200:
{
  "proratedAmount": 45.23,
  "currency": "usd",
  "effectiveDate": "2025-11-18T10:00:00Z",
  "periodEnd": "2025-12-18T10:00:00Z"
}
```

4. **Upgrade bestätigen** klicken

**Erwartete Backend-Logs:**
```
[Billing] ✅ Immediate upgrade: sub_xxx to enterprise (monthly)
```

**Erwartete Webhook:**
```
✓ customer.subscription.updated [evt_xxx]
  → Tier changed: pro → enterprise
  → Proration invoice created
```

**Erwartete DB-Status:**
```sql
-- tier: enterprise
-- billing_interval: monthly
-- stripe_price_id: price_xxx_enterprise
-- cancel_at_period_end: false
-- scheduled_tier: NULL (cleared)
```

✅ **Test erfolgreich:** Proration Preview + Upgrade funktioniert

---

## Test 5: Cancellation Reversal (Resume Subscription)

**Szenario:** Nutzer kündigt, macht dann rückgängig

### Schritt 1: Subscription kündigen

1. Im Browser: `/billing` → CurrentPlan
2. **Cancel Subscription** Button klicken
3. Confirm-Dialog: **OK**

**Erwartete Backend-Logs:**
```
[Billing] ⏸️ Subscription sub_xxx cancellation scheduled
```

**Erwartete DB-Status:**
```sql
-- cancel_at_period_end: true
```

**Erwartete Frontend:**
- Badge: "Cancels on DD.MM.YYYY"
- Button wechselt zu: "Resume Subscription"

### Schritt 2: Kündigung rückgängig machen

1. **Resume Subscription** Button klicken

**Erwartete Backend-Logs:**
```
[Billing] ▶️ Subscription sub_xxx cancellation resumed
```

**Erwartete Webhook:**
```
✓ customer.subscription.updated [evt_xxx]
  → cancel_at_period_end: false
```

**Erwartete DB-Status:**
```sql
-- cancel_at_period_end: false
```

**Erwartete Frontend:**
- "Cancels on" Badge verschwindet
- Button wechselt zurück zu: "Cancel Subscription"

✅ **Test erfolgreich:** Cancellation Reversal funktioniert

---

## Test 6: Duplicate Checkout Prevention

**Szenario:** Nutzer mit aktivem Pro-Plan versucht, erneut Pro zu kaufen

### Vorbereitung: Pro Plan aktiv

Über Test 2 sicherstellen.

### Duplicate Checkout versuchen

1. Neuen Inkognito-Tab öffnen (oder lokalen Storage löschen)
2. Login als selber User
3. `/billing` aufrufen
4. **Pro Plan** Button klicken

**Erwartete Backend-Response:**
```
POST /api/billing/checkout
Status: 400

{
  "error": "ACTIVE_SUBSCRIPTION_EXISTS",
  "message": "You already have an active subscription. Please upgrade or downgrade your existing subscription instead.",
  "currentTier": "pro",
  "currentStatus": "active"
}
```

**Erwartete Frontend-Toast:**
```
Title: "Error"
Description: "You already have an active pro subscription. Please upgrade or downgrade from your billing settings instead."
Variant: destructive (rot)
```

✅ **Test erfolgreich:** Duplicate Checkout verhindert

---

## Edge Cases & Error Handling

### Edge Case 1: Webhook während Downgrade (Invoice Paid)

**Problem:** User downgraded, aber invoice.paid Webhook kommt vor subscription.deleted

**Erwartetes Verhalten:**
- DB: `cancel_at_period_end = true` bleibt erhalten
- Webhook-Handler prüft `cancel_at_period_end` und überschreibt nicht
- Frontend zeigt weiterhin "Cancels on" Badge

### Edge Case 2: Multiple Billing Interval Changes

**Problem:** User ändert Monthly → Yearly, dann sofort Yearly → Monthly

**Erwartetes Verhalten:**
- Erste Änderung: `scheduled_billing_interval = yearly`
- Zweite Änderung überschreibt: `scheduled_billing_interval = monthly`
- Nur letzte Änderung wird am Period-End angewendet

### Edge Case 3: Stripe Dashboard Manual Change

**Problem:** Admin ändert Subscription direkt in Stripe Dashboard

**Erwartetes Verhalten:**
- `customer.subscription.updated` Webhook feuert
- Webhook-Handler synct alle Felder von Stripe
- Frontend zeigt nach Reload korrekten Status

---

## Troubleshooting

### Webhook kommt nicht an

**Symptom:** `stripe trigger` läuft, aber keine Backend-Logs

**Lösung:**
1. Stripe CLI läuft? `stripe listen --forward-to localhost:5000/api/billing/webhook`
2. Dev-Server läuft? `npm run dev`
3. Port korrekt? Backend muss auf Port 5000 laufen

### Webhook-Signature-Fehler

**Symptom:** `[Billing] ❌ Webhook verification failed: Invalid signature`

**Lösung:**
1. `.env` hat korrektes `STRIPE_WEBHOOK_SECRET` von CLI?
2. Server nach .env-Änderung neu gestartet?
3. CLI und Server verwenden selbes Secret?

### DB-Update schlägt fehl

**Symptom:** Webhook kommt an, aber DB nicht aktualisiert

**Lösung:**
1. Backend-Logs prüfen auf SQL-Errors
2. `userId` in Subscription Metadata vorhanden?
3. User existiert in DB?

---

## Verification Checklist

Nach allen Tests:

- ✅ Downgrade Flow: Pro → Free
- ✅ Upgrade Flow: Free → Pro
- ✅ Billing Interval Change: Monthly ↔ Yearly
- ✅ Proration Preview: Korrekte Beträge
- ✅ Cancellation Reversal: Resume funktioniert
- ✅ Duplicate Checkout: Blockiert mit Fehlermeldung
- ✅ Scheduled Changes: UI zeigt Alert-Box
- ✅ Webhooks: Alle Events kommen an und werden verarbeitet
- ✅ DB-Sync: Stripe und DB sind konsistent

---

## Nächste Schritte

### Production Deployment

1. Stripe auf **Live Mode** umstellen
2. Production Webhook Endpoint erstellen:
   - URL: `https://your-domain.com/api/billing/webhook`
   - Events: Alle aus STRIPE_SETUP.md
3. Production `STRIPE_WEBHOOK_SECRET` in Secrets speichern
4. Monitoring aktivieren (Stripe Dashboard → Webhooks)

### Monitoring & Alerts

- Stripe Dashboard: Webhook-Failures beobachten
- Backend-Logs: Alle `[Billing] ❌` Errors tracken
- Sentry/Error-Tracking: Webhook-Fehler melden

### Performance

- Webhook-Verarbeitung < 1s
- DB-Updates atomar (Transactions)
- Retry-Logic für failed Webhooks (Stripe macht automatisch)

---

**Status:** Alle Tests dokumentiert ✅
**Letzte Aktualisierung:** 2025-11-18
