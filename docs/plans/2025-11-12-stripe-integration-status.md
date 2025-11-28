# Stripe Integration - Status Update (12. November 2025)

> **Für morgen:** Diese Datei dokumentiert den aktuellen Stand der Stripe-Integration und die verbleibenden Aufgaben.

## 🎯 Überblick

**Ziel:** Vollständige Stripe-Subscription-Integration mit Free/Pro/Enterprise Tiers

**Status:** ~75% fertig - Backend komplett, Frontend teilweise, aber **kritisches Problem mit Test/Live Mode Mismatch**

---

## ✅ Was funktioniert (Completed)

### Phase 1: Backend Infrastructure (100%)
- ✅ Stripe Configuration in `server/shared/lib/config.ts`
- ✅ Billing Types (`billing.types.ts`)
- ✅ Validation Schemas (`billing.schema.ts`) - **AKTUALISIERT: Unterstützt jetzt tier + billingInterval statt nur priceId**
- ✅ BillingService Singleton (`billing.service.ts`)
  - `createCheckoutSession()` - Stripe Checkout Sessions erstellen
  - `createPortalSession()` - Customer Portal Links generieren
  - `verifyWebhook()` - Webhook Signature Verification
  - `syncSubscription()` - Subscription Sync von Stripe → DB
  - `cancelSubscription()` - Subscription kündigen/reaktivieren
  - `getInvoices()` - Invoice History abrufen

### Phase 2: Backend API Routes (100%)
- ✅ Billing Handlers (`billing.handlers.ts`) - **AKTUALISIERT: Backend wählt jetzt Price IDs basierend auf tier + billingInterval**
  - `POST /api/billing/checkout` - Checkout Session erstellen
  - `GET /api/billing/portal` - Portal Session Link
  - `GET /api/billing/subscription` - Aktuelle Subscription
  - `POST /api/billing/cancel` - Subscription kündigen
  - `POST /api/billing/webhook` - Stripe Webhooks
  - `GET /api/billing/invoices` - Invoice History
- ✅ Billing Routes (`billing.routes.ts`)
- ✅ Routes registriert in `server/routes.ts`
- ✅ Raw Body Parsing für Webhooks (in `billing.routes.ts`)

### Phase 3: Email Notifications (100%)
- ✅ Email Templates (`email.templates.ts`)
  - `PAYMENT_SUCCEEDED` - Zahlung erfolgreich
  - `PAYMENT_FAILED` - Zahlung fehlgeschlagen
  - `TRIAL_ENDING` - Trial läuft ab
  - `SUBSCRIPTION_CANCELED` - Subscription gekündigt
- ✅ Email Integration in Webhook Handlers
- ✅ `sendEmail()` Methode zu EmailService hinzugefügt

### Phase 4: Frontend Billing Pages (90%)
- ✅ React Query Hooks (`use-billing-api.tsx`) - **AKTUALISIERT: Mit Error Handling + Toast Notifications**
  - `useCreateCheckoutSession()` - Unterstützt tier + billingInterval
  - `useCreatePortalSession()` - Mit Error Toast
  - `useCancelSubscription()` - Mit Success/Error Toasts
  - `useSubscription()` - Current subscription data
  - `useInvoices()` - Invoice history
- ✅ Pricing Page (`marketing/pages/Pricing.tsx`) - **AKTUALISIERT: Nutzt tier + billingInterval API**
  - 3-Tier Layout (Free/Pro/Enterprise)
  - Monthly/Yearly Toggle
  - Integration mit Backend Checkout
- ✅ Settings Billing Tab (`settings/SettingsTabs.tsx`) - **KOMPLETT ÜBERARBEITET**
  - Live Subscription Daten (Tier, Status, Renewal Date)
  - Status Badges (Active, Trial, Payment Failed, Cancels at...)
  - Plan Upgrade Buttons → Stripe Checkout
  - "Manage Billing Portal" Button
  - "Cancel/Resume Subscription" Buttons
- ✅ Billing Page (`billing/Billing.tsx`) - Dedizierte Billing-Seite
- ✅ CurrentPlan Component (`billing/components/CurrentPlan.tsx`)
- ✅ `/billing` Route registriert in `client/src/app/App.tsx`

---

## ⚠️ **KRITISCHES PROBLEM: Test/Live Mode Mismatch**

### Problem
User wird zu Stripe Checkout weitergeleitet, aber die Seite lädt nicht vollständig.

### Root Cause
**Mögliche Ursachen:**
1. ❌ Test Secret Keys (`sk_test_...`) mit Live Price IDs gemischt
2. ❌ Live Secret Keys mit Test Price IDs gemischt
3. ❌ Price IDs fehlen in Environment Variables
4. ❌ Price IDs von falschem Stripe Account

### Was fehlt
- ❌ **Mode Detection**: Kein Check ob Test- oder Live-Mode aktiv
- ❌ **Price ID Validation**: Keine Validierung dass Price IDs zum Key-Mode passen
- ❌ **Startup Checks**: Keine Validierung beim Server-Start
- ❌ **Error Messages**: Stripe API Fehler werden nicht richtig geloggt

### Current Behavior
```
1. User klickt "Pro Plan" → Frontend sendet { tier: 'pro', billingInterval: 'monthly' }
2. Backend liest Price ID aus config.stripe.priceIdProMonthly
3. Backend erstellt Checkout Session mit dieser Price ID
4. Stripe generiert Session URL
5. User wird weitergeleitet
6. ❌ Stripe Checkout Seite lädt nicht (weil Price ID invalid/falsch)
```

---

## 🔧 Was als Nächstes zu tun ist

### **Priorität 1: Test/Live Mode Problem fixen**

#### Task A: Add Mode Detection & Validation
**File:** `server/features/billing/billing.service.ts`

```typescript
export class BillingService {
  private stripe: Stripe | null = null;
  private isConfigured: boolean = false;
  private mode: 'test' | 'live' | null = null; // ← NEU

  constructor() {
    if (!config.stripe) {
      console.warn('[Billing] ⚠️  Stripe not configured');
      return;
    }

    // Detect mode from secret key
    this.mode = config.stripe.secretKey.startsWith('sk_test_') ? 'test' : 'live';

    this.stripe = new Stripe(config.stripe.secretKey, {
      apiVersion: '2025-10-29.clover',
      typescript: true,
    });

    this.isConfigured = true;

    // Startup validation
    this.validateConfiguration();

    console.log(`[Billing] ✅ Stripe configured in ${this.mode} mode`);
  }

  /**
   * Validate Stripe configuration at startup
   */
  private validateConfiguration(): void {
    if (!config.stripe) return;

    const warnings: string[] = [];

    // Check if Price IDs are set
    if (!config.stripe.priceIdProMonthly) {
      warnings.push('STRIPE_PRICE_ID_PRO_MONTHLY not set');
    }
    if (!config.stripe.priceIdProYearly) {
      warnings.push('STRIPE_PRICE_ID_PRO_YEARLY not set');
    }
    if (!config.stripe.priceIdEnterprise) {
      warnings.push('STRIPE_PRICE_ID_ENTERPRISE not set');
    }

    // Check if publishable key matches mode
    const pubKeyMode = config.stripe.publishableKey.startsWith('pk_test_') ? 'test' : 'live';
    if (pubKeyMode !== this.mode) {
      warnings.push(`Publishable key is ${pubKeyMode} mode but secret key is ${this.mode} mode`);
    }

    if (warnings.length > 0) {
      console.warn('[Billing] ⚠️  Configuration warnings:');
      warnings.forEach(w => console.warn(`  - ${w}`));
      console.warn(`[Billing] Current mode: ${this.mode}`);
      console.warn('[Billing] Make sure your Price IDs are created in the same mode as your keys!');
    }
  }
}
```

#### Task B: Better Error Handling in Checkout
**File:** `server/features/billing/billing.handlers.ts`

```typescript
export async function createCheckoutSession(req: AuthRequest, res: Response) {
  // ... existing code ...

  try {
    const session = await billingService.createCheckoutSession(req.userId, {
      priceId: finalPriceId,
      successUrl: successUrl || '',
      cancelUrl: cancelUrl || '',
      trialPeriodDays,
    });

    // Log success for debugging
    console.log(`[Billing] ✅ Checkout session created: ${session.sessionId}`);
    console.log(`[Billing]    Price ID: ${finalPriceId}`);
    console.log(`[Billing]    User ID: ${req.userId}`);

    res.json({
      message: 'Checkout session created',
      data: session,
    });
  } catch (error) {
    // Catch Stripe API errors
    console.error('[Billing] ❌ Checkout creation failed:', error);

    if (error instanceof Error) {
      // Return specific error message
      throw new InternalServerError(
        `Failed to create checkout session: ${error.message}`
      );
    }

    throw new InternalServerError('Failed to create checkout session');
  }
}
```

#### Task C: Add Debugging Endpoint (Optional)
**File:** `server/features/billing/billing.handlers.ts`

```typescript
/**
 * Get Stripe configuration status (for debugging)
 * GET /api/billing/debug/config
 */
export async function getConfigStatus(req: AuthRequest, res: Response) {
  if (!req.userId) {
    throw new UnauthorizedError();
  }

  // Only allow admins
  const user = await storage.getUser(req.userId);
  if (user?.role !== 'admin') {
    throw new UnauthorizedError('Admin access required');
  }

  const status = {
    configured: !!config.stripe,
    mode: config.stripe?.secretKey.startsWith('sk_test_') ? 'test' : 'live',
    priceIds: {
      proMonthly: config.stripe?.priceIdProMonthly ? '✅ Set' : '❌ Missing',
      proYearly: config.stripe?.priceIdProYearly ? '✅ Set' : '❌ Missing',
      enterprise: config.stripe?.priceIdEnterprise ? '✅ Set' : '❌ Missing',
    },
  };

  res.json(status);
}
```

---

### **Priorität 2: Environment Variables überprüfen**

**Was User tun muss:**

1. **Replit Secrets öffnen** (Schloss-Icon in der Sidebar)

2. **Aktuellen Mode checken:**
   ```bash
   # Wenn STRIPE_SECRET_KEY mit sk_test_ anfängt → TEST MODE
   # Wenn STRIPE_SECRET_KEY mit sk_live_ anfängt → LIVE MODE
   ```

3. **Price IDs im richtigen Mode erstellen:**
   - Gehe zu [Stripe Dashboard](https://dashboard.stripe.com)
   - Toggle **Test Mode** switch (oben rechts) zum Match mit deinen Keys
   - Gehe zu **Products** → **Create Product**
   - Erstelle "Pro Monthly" ($29/month) → Kopiere Price ID
   - Erstelle "Pro Yearly" ($290/year) → Kopiere Price ID
   - Erstelle "Enterprise" (Custom) → Kopiere Price ID

4. **Environment Variables setzen:**
   ```
   STRIPE_SECRET_KEY=sk_test_...         (oder sk_live_...)
   STRIPE_PUBLISHABLE_KEY=pk_test_...    (oder pk_live_...)
   STRIPE_WEBHOOK_SECRET=whsec_...
   STRIPE_PRICE_ID_PRO_MONTHLY=price_... (aus TEST mode)
   STRIPE_PRICE_ID_PRO_YEARLY=price_...  (aus TEST mode)
   STRIPE_PRICE_ID_ENTERPRISE=price_...  (aus TEST mode)
   ```

5. **Server neustarten**

---

### **Priorität 3: Missing Features (Optional)**

#### A. Invoice History Component
- ❌ Nicht implementiert in Settings Billing Tab
- ✅ API Endpoint existiert (`GET /api/billing/invoices`)
- ✅ React Hook existiert (`useInvoices()`)
- **TODO:** Component in Settings Billing Tab einbauen

#### B. Usage Tracking & Limits
- ❌ Phase 5 aus Original-Plan nicht implementiert
- **Benötigt für:** API Rate Limiting basierend auf Subscription Tier
- **Benötigt:** Usage Middleware, Usage Tracking Service

#### C. Admin Revenue Dashboard
- ❌ Phase 6 aus Original-Plan nicht implementiert
- **Benötigt für:** MRR/ARR Metriken, Revenue Charts
- **Benötigt:** Admin Dashboard Components

---

## 📋 Testing Checklist (Wenn Problem gefixt ist)

### Manual Testing
- [ ] **Test Mode Checkout**
  1. User auf Free Plan
  2. Klick auf "Pro Plan" in Settings
  3. Wird zu Stripe Checkout weitergeleitet
  4. Checkout Seite lädt vollständig
  5. Test Card: `4242 4242 4242 4242`
  6. Checkout abschließen
  7. Redirect zurück zu `/settings?success=true`
  8. User hat jetzt Pro Plan

- [ ] **Customer Portal**
  1. User mit Pro Plan
  2. Klick auf "Manage Billing Portal"
  3. Wird zu Stripe Portal weitergeleitet
  4. Kann Payment Method ändern
  5. Kann Subscription kündigen
  6. Redirect zurück zu `/settings`

- [ ] **Subscription Cancel**
  1. User mit Pro Plan
  2. Klick auf "Cancel Subscription"
  3. Bestätigungs-Dialog
  4. Subscription Status = "Cancels at [date]"
  5. Badge erscheint

- [ ] **Webhooks**
  1. Stripe CLI: `stripe listen --forward-to localhost:5000/api/billing/webhook`
  2. Checkout durchführen
  3. Webhooks empfangen: `customer.subscription.created`, `invoice.paid`
  4. DB aktualisiert (subscription record erstellt)
  5. Email gesendet (Payment Success)

### Integration Testing
- [ ] Email Notifications senden korrekt
- [ ] Subscription Sync funktioniert
- [ ] Price ID Mapping (Pro/Enterprise) korrekt
- [ ] Trial Period (14 Tage) funktioniert
- [ ] Cancel at Period End funktioniert

---

## 📝 Architektur Notizen

### Backend Price ID Selection (NEU!)
```
Frontend → { tier: 'pro', billingInterval: 'monthly' }
Backend  → config.stripe.priceIdProMonthly
Stripe   → Checkout Session mit korrekter Price ID
```

**Vorteile:**
- ✅ Keine Price IDs im Frontend Code (Security)
- ✅ Zentrale Konfiguration im Backend
- ✅ Einfacher zu aktualisieren

### Webhook Flow
```
Stripe → POST /api/billing/webhook
       → billingService.verifyWebhook() (Signature Check)
       → Handler switch(event.type)
       → billingService.syncSubscription()
       → storage.updateSubscription()
       → emailService.sendEmail()
```

### Authentication Flow für Checkout
```
Pricing Page → User klickt "Pro"
            → Check isAuthenticated
            → Ja: createCheckout.mutate({ tier: 'pro', billingInterval: 'monthly' })
            → Nein: Redirect /login
```

---

## 🐛 Known Issues

1. **KRITISCH: Test/Live Mode Mismatch**
   - Symptom: Stripe Checkout lädt nicht vollständig
   - Fix: Tasks A, B, C implementieren + Environment Variables prüfen

2. **Minor: Stripe API Version**
   - Aktuell: `2025-10-29.clover`
   - Kann outdated sein, aber funktioniert

3. **Minor: Invoice History nicht angezeigt**
   - API funktioniert, aber kein UI Component in Settings

---

## 📚 Dokumentation

### Relevante Dateien
```
Backend:
  server/shared/lib/config.ts              - Stripe Config
  server/features/billing/
    ├── billing.service.ts                 - Stripe API Client
    ├── billing.handlers.ts                - Request Handlers
    ├── billing.routes.ts                  - Route Definitions
    ├── billing.schema.ts                  - Zod Validation
    └── billing.types.ts                   - TypeScript Types
  server/features/email/
    ├── email.service.ts                   - Email Service
    └── email.templates.ts                 - Email Templates

Frontend:
  client/src/app/features/billing/
    ├── Billing.tsx                        - Main Billing Page
    ├── components/CurrentPlan.tsx         - Current Plan Display
    └── hooks/use-billing-api.tsx          - React Query Hooks
  client/src/app/features/settings/
    └── SettingsTabs.tsx                   - Settings with Billing Tab
  client/src/marketing/pages/
    └── Pricing.tsx                        - Public Pricing Page
```

### API Endpoints
```
POST   /api/billing/checkout      - Create Stripe Checkout Session
GET    /api/billing/portal        - Get Customer Portal URL
GET    /api/billing/subscription  - Get current subscription
POST   /api/billing/cancel        - Cancel/Resume subscription
POST   /api/billing/webhook       - Stripe webhook handler
GET    /api/billing/invoices      - Get invoice history
```

---

## ✅ Nächste Schritte morgen

1. **Tasks A, B, C implementieren** (Mode Detection, Error Handling, Debugging)
2. **Environment Variables checken** (Test vs Live Mode)
3. **Stripe Dashboard: Price IDs im richtigen Mode erstellen**
4. **Testing durchführen** (Manual Test Checklist)
5. **Optional: Invoice History Component bauen**

---

**Last Updated:** 12. November 2025, 16:00 Uhr
**Status:** 75% Complete, 1 Critical Issue, 2 Optional Features pending
