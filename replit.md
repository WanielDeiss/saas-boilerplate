# NoCodeReviews SaaS Boilerplate - Replit Agent Instructions

## WICHTIG: Vor dem Setup fragen!

Bevor du irgendwelche Datenbanken oder Services einrichtest, **frage den User zuerst**:

> "Hast du dieses Projekt bereits lokal eingerichtet (z.B. mit `npm run setup`)?"

---

## Wenn JA (lokales Setup existiert):

Der User hat bereits eine Neon-Datenbank und Secrets lokal eingerichtet. Diese sollen wiederverwendet werden.

**Schritte:**

1. **Sage dem User:**
   > "Perfekt! Bitte kopiere deine bestehenden Secrets aus deiner lokalen `.env` Datei in die Replit Secrets:"
   >
   > Gehe zu **Tools → Secrets** und füge hinzu:
   > - `DATABASE_URL` (deine Neon Connection String)
   > - `SESSION_SECRET`
   > - `JWT_SECRET`
   >
   > Optional (wenn vorhanden):
   > - `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`
   > - `RESEND_API_KEY`
   > - `OPENAI_API_KEY`

2. **Warte** bis der User bestätigt, dass die Secrets eingegeben sind

3. **Führe KEIN automatisches Datenbank-Setup durch** - die Datenbank existiert bereits

4. **Führe aus:**
   ```bash
   npm install
   npm run db:push
   npm run dev
   ```

5. **Fertig!** Die App läuft mit der bestehenden Neon-Datenbank

---

## Wenn NEIN (Neustart / Einsteiger):

Der User startet komplett neu auf Replit.

**Schritte:**

1. **Erstelle eine neue Neon Datenbank:**
   - Gehe zu https://neon.tech
   - Erstelle ein kostenloses Projekt
   - Kopiere die Connection String

2. **Füge Secrets in Replit hinzu (Tools → Secrets):**
   - `DATABASE_URL` = Die Neon Connection String
   - `SESSION_SECRET` = Generiere mit: `openssl rand -hex 32`
   - `JWT_SECRET` = Generiere mit: `openssl rand -hex 32`

3. **Führe aus:**
   ```bash
   npm install
   npm run db:push
   npm run dev
   ```

4. **Fertig!** Die App läuft

---

## Wichtige Regeln

- **NIEMALS** eine neue Datenbank erstellen wenn `DATABASE_URL` bereits in Secrets existiert
- Die Neon-Datenbank funktioniert überall (lokal, Replit, Vercel, Railway, etc.) - keine Migration nötig
- Wenn der User unsicher ist: Frage nach ob er schon `npm run setup` lokal ausgeführt hat

---

## Technische Details

**Tech Stack:**
- Frontend: React 18 + TypeScript + Vite + Tailwind CSS
- Backend: Express.js + TypeScript + Drizzle ORM
- Database: PostgreSQL (Neon)
- Auth: Email/Password (JWT) oder Replit Auth

**Wichtige Befehle:**
- `npm run dev` - Entwicklungsserver starten
- `npm run db:push` - Datenbankschema aktualisieren
- `npm run build` - Produktions-Build erstellen
- `npm run check` - TypeScript prüfen

**Port:** 5000

**Projektstruktur:**
- `client/` - React Frontend
- `server/` - Express Backend
- `shared/` - Geteilte Types und Schema
- `scripts/` - Setup und Utility Scripts
