# Internationalization (i18n) Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement full multilingual support (EN/DE) with react-i18next, integrating with existing user locale preferences.

**Architecture:** Use react-i18next with browser language detection and localStorage persistence. Translations stored in JSON files per namespace. Language switcher in user menu updates both localStorage and user profile. User's saved locale preference takes precedence over browser detection.

**Tech Stack:** react-i18next, i18next, i18next-browser-languagedetector, TypeScript with type-safe translations

---

## Task 1: Install Dependencies

**Files:**
- Modify: `package.json`

**Step 1: Install i18next packages**

Run:
```bash
npm install i18next react-i18next i18next-browser-languagedetector
```

**Step 2: Verify installation**

Run: `npm ls i18next react-i18next i18next-browser-languagedetector`
Expected: All three packages listed without errors

**Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: install i18next dependencies for internationalization"
```

---

## Task 2: Create Translation Files Structure

**Files:**
- Create: `client/src/locales/en/common.json`
- Create: `client/src/locales/de/common.json`

**Step 1: Create English common translations**

Create file `client/src/locales/en/common.json`:
```json
{
  "navigation": {
    "dashboard": "Dashboard",
    "crm": "CRM",
    "projects": "Projects",
    "analytics": "Analytics",
    "calendar": "Calendar",
    "files": "Files",
    "expenses": "Expenses",
    "knowledgeBase": "Knowledge Base",
    "team": "Team",
    "notifications": "Notifications",
    "settings": "Settings",
    "logout": "Log out"
  },
  "userMenu": {
    "theme": "Theme",
    "language": "Language"
  },
  "admin": {
    "title": "Admin",
    "dashboard": "Admin Dashboard",
    "userManagement": "User Management",
    "subscriptions": "Subscriptions",
    "themeSettings": "Theme Settings"
  },
  "common": {
    "save": "Save",
    "cancel": "Cancel",
    "delete": "Delete",
    "edit": "Edit",
    "create": "Create",
    "search": "Search",
    "filter": "Filter",
    "loading": "Loading...",
    "error": "Error",
    "success": "Success",
    "confirm": "Confirm",
    "close": "Close"
  }
}
```

**Step 2: Create German common translations**

Create file `client/src/locales/de/common.json`:
```json
{
  "navigation": {
    "dashboard": "Dashboard",
    "crm": "CRM",
    "projects": "Projekte",
    "analytics": "Analytik",
    "calendar": "Kalender",
    "files": "Dateien",
    "expenses": "Ausgaben",
    "knowledgeBase": "Wissensdatenbank",
    "team": "Team",
    "notifications": "Benachrichtigungen",
    "settings": "Einstellungen",
    "logout": "Abmelden"
  },
  "userMenu": {
    "theme": "Design",
    "language": "Sprache"
  },
  "admin": {
    "title": "Admin",
    "dashboard": "Admin Dashboard",
    "userManagement": "Benutzerverwaltung",
    "subscriptions": "Abonnements",
    "themeSettings": "Design-Einstellungen"
  },
  "common": {
    "save": "Speichern",
    "cancel": "Abbrechen",
    "delete": "Löschen",
    "edit": "Bearbeiten",
    "create": "Erstellen",
    "search": "Suchen",
    "filter": "Filtern",
    "loading": "Laden...",
    "error": "Fehler",
    "success": "Erfolg",
    "confirm": "Bestätigen",
    "close": "Schließen"
  }
}
```

**Step 3: Verify files exist**

Run: `ls -la client/src/locales/*/`
Expected: Both en/ and de/ directories with common.json files

**Step 4: Commit**

```bash
git add client/src/locales/
git commit -m "feat: add translation files for EN and DE"
```

---

## Task 3: Create i18n Configuration

**Files:**
- Create: `client/src/shared/lib/i18n.ts`

**Step 1: Create i18n configuration file**

Create file `client/src/shared/lib/i18n.ts`:
```typescript
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

// Import translation files
import enCommon from "@/locales/en/common.json";
import deCommon from "@/locales/de/common.json";

const resources = {
  en: {
    common: enCommon,
  },
  de: {
    common: deCommon,
  },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    defaultNS: "common",
    fallbackLng: "en",
    supportedLngs: ["en", "de"],

    interpolation: {
      escapeValue: false, // React already escapes
    },

    detection: {
      // Order of detection methods
      order: ["localStorage", "navigator"],
      // Keys to look for in localStorage
      lookupLocalStorage: "i18nextLng",
      // Cache user language preference
      caches: ["localStorage"],
    },
  });

export default i18n;
```

**Step 2: Verify TypeScript compilation**

Run: `npx tsc --noEmit`
Expected: No errors related to i18n.ts

**Step 3: Commit**

```bash
git add client/src/shared/lib/i18n.ts
git commit -m "feat: configure i18next with language detection"
```

---

## Task 4: Add TypeScript Type Definitions

**Files:**
- Create: `client/src/types/i18next.d.ts`

**Step 1: Create type definition file**

Create file `client/src/types/i18next.d.ts`:
```typescript
import "i18next";
import enCommon from "@/locales/en/common.json";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: {
      common: typeof enCommon;
    };
  }
}
```

**Step 2: Verify TypeScript recognizes types**

Run: `npx tsc --noEmit`
Expected: No TypeScript errors

**Step 3: Commit**

```bash
git add client/src/types/i18next.d.ts
git commit -m "feat: add TypeScript type definitions for i18next"
```

---

## Task 5: Initialize i18n in App Entry Point

**Files:**
- Modify: `client/src/main.tsx`

**Step 1: Import i18n configuration**

In `client/src/main.tsx`, add import at top of file (after React imports):
```typescript
import "./shared/lib/i18n";
```

The full file should look like:
```typescript
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./shared/lib/i18n"; // Initialize i18next
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

**Step 2: Verify app still builds**

Run: `npm run build`
Expected: Build completes successfully

**Step 3: Commit**

```bash
git add client/src/main.tsx
git commit -m "feat: initialize i18next in app entry point"
```

---

## Task 6: Create Language Hook

**Files:**
- Create: `client/src/shared/hooks/use-language.tsx`

**Step 1: Create the hook**

Create file `client/src/shared/hooks/use-language.tsx`:
```typescript
import { useTranslation } from "react-i18next";
import { useAuth } from "./use-auth";
import { useEffect } from "react";

export function useLanguage() {
  const { i18n } = useTranslation();
  const { user } = useAuth();

  // Sync language with user's saved preference
  useEffect(() => {
    if (user?.locale && i18n.language !== user.locale) {
      i18n.changeLanguage(user.locale);
    }
  }, [user?.locale, i18n]);

  const changeLanguage = async (lang: "en" | "de") => {
    await i18n.changeLanguage(lang);
    // Language is automatically saved to localStorage by i18next
  };

  return {
    currentLanguage: i18n.language as "en" | "de",
    changeLanguage,
    t: i18n.t,
  };
}
```

**Step 2: Verify TypeScript compilation**

Run: `npx tsc --noEmit`
Expected: No errors

**Step 3: Commit**

```bash
git add client/src/shared/hooks/use-language.tsx
git commit -m "feat: add useLanguage hook for language management"
```

---

## Task 7: Update LanguageSwitcher Component

**Files:**
- Modify: `client/src/shared/components/LanguageSwitcher.tsx`

**Step 1: Rewrite LanguageSwitcher to use i18next**

Replace entire content of `client/src/shared/components/LanguageSwitcher.tsx`:
```typescript
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { Globe, Check } from "lucide-react";
import { useLanguage } from "@/shared/hooks/use-language";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/shared/hooks/use-toast";

type Language = "en" | "de";

const languages: Record<Language, string> = {
  en: "English",
  de: "Deutsch",
};

export function LanguageSwitcher() {
  const { currentLanguage, changeLanguage } = useLanguage();
  const { toast } = useToast();

  // Mutation to save language preference to user profile
  const saveLanguageMutation = useMutation({
    mutationFn: async (locale: Language) => {
      const response = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale }),
      });
      if (!response.ok) {
        throw new Error("Failed to save language preference");
      }
      return response.json();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save language preference",
        variant: "destructive",
      });
    },
  });

  const handleLanguageChange = async (lang: Language) => {
    await changeLanguage(lang);
    // Also save to user profile (fire and forget)
    saveLanguageMutation.mutate(lang);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          data-testid="button-language-toggle"
          className="hover-elevate active-elevate-2"
        >
          <Globe className="h-5 w-5" />
          <span className="sr-only">Change language</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {(Object.keys(languages) as Language[]).map((lang) => (
          <DropdownMenuItem
            key={lang}
            onClick={() => handleLanguageChange(lang)}
            data-testid={`language-option-${lang}`}
            className="hover-elevate active-elevate-2 flex items-center justify-between"
          >
            <span className={currentLanguage === lang ? "font-semibold" : ""}>
              {languages[lang]}
            </span>
            {currentLanguage === lang && (
              <Check className="h-4 w-4 ml-2" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

**Step 2: Verify build**

Run: `npm run build`
Expected: Build completes successfully

**Step 3: Commit**

```bash
git add client/src/shared/components/LanguageSwitcher.tsx
git commit -m "feat: integrate LanguageSwitcher with i18next and user profile"
```

---

## Task 8: Translate AppSidebar Navigation

**Files:**
- Modify: `client/src/shared/components/layouts/AppSidebar.tsx`

**Step 1: Add translation hook import**

At top of `client/src/shared/components/layouts/AppSidebar.tsx`, add:
```typescript
import { useTranslation } from "react-i18next";
```

**Step 2: Update navigation items to use translation keys**

Replace the navigation array definition:
```typescript
const navigation = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: Home,
    translationKey: "navigation.dashboard",
  },
  {
    title: "CRM",
    url: "/crm",
    icon: UsersRound,
    translationKey: "navigation.crm",
  },
  {
    title: "Projects",
    url: "/projects",
    icon: KanbanSquare,
    translationKey: "navigation.projects",
  },
  {
    title: "Analytics",
    url: "/analytics",
    icon: BarChart3,
    translationKey: "navigation.analytics",
  },
  {
    title: "Calendar",
    url: "/calendar",
    icon: Calendar,
    translationKey: "navigation.calendar",
  },
  {
    title: "Files",
    url: "/files",
    icon: FolderOpen,
    translationKey: "navigation.files",
  },
  {
    title: "Expenses",
    url: "/expenses",
    icon: Receipt,
    translationKey: "navigation.expenses",
  },
  {
    title: "Knowledge Base",
    url: "/knowledge-base",
    icon: BookOpen,
    translationKey: "navigation.knowledgeBase",
  },
  {
    title: "Team",
    url: "/team",
    icon: Users2,
    translationKey: "navigation.team",
  },
  {
    title: "Notifications",
    url: "/notifications",
    icon: Bell,
    translationKey: "navigation.notifications",
  },
];

const adminNavigation = [
  {
    title: "Admin Dashboard",
    url: "/admin",
    icon: Shield,
    translationKey: "admin.dashboard",
  },
  {
    title: "User Management",
    url: "/admin/users",
    icon: Users,
    translationKey: "admin.userManagement",
  },
  {
    title: "Subscriptions",
    url: "/admin/subscriptions",
    icon: CreditCard,
    translationKey: "admin.subscriptions",
  },
  {
    title: "Theme Settings",
    url: "/admin/theme",
    icon: Palette,
    translationKey: "admin.themeSettings",
  },
];
```

**Step 3: Use translations in component**

Inside the `AppSidebar` function, after `const { user } = useAuth();`, add:
```typescript
const { t } = useTranslation();
```

**Step 4: Update navigation rendering to use translations**

In the main navigation section, update the map:
```typescript
{navigation.map((item) => (
  <SidebarMenuItem key={item.title}>
    <SidebarMenuButton
      asChild
      isActive={location === item.url}
      tooltip={t(item.translationKey)}
    >
      <Link href={item.url}>
        <item.icon />
        <span>{t(item.translationKey)}</span>
      </Link>
    </SidebarMenuButton>
  </SidebarMenuItem>
))}
```

**Step 5: Update admin navigation rendering**

```typescript
{adminNavigation.map((item) => (
  <SidebarMenuItem key={item.title}>
    <SidebarMenuButton
      asChild
      isActive={location === item.url}
      tooltip={t(item.translationKey)}
    >
      <Link href={item.url}>
        <item.icon />
        <span>{t(item.translationKey)}</span>
      </Link>
    </SidebarMenuButton>
  </SidebarMenuItem>
))}
```

**Step 6: Update user menu labels**

Find the Theme and Language labels in the DropdownMenuContent and replace:
```typescript
<div className="px-2 py-1.5">
  <div className="flex items-center justify-between gap-2 mb-2">
    <span className="text-sm">{t("userMenu.theme")}</span>
    <ThemeToggle />
  </div>
  <div className="flex items-center justify-between gap-2">
    <span className="text-sm">{t("userMenu.language")}</span>
    <LanguageSwitcher />
  </div>
</div>
```

**Step 7: Update Settings and Logout menu items**

```typescript
<DropdownMenuItem asChild>
  <Link href="/settings" className="flex items-center cursor-pointer">
    <Settings className="mr-2 h-4 w-4" />
    {t("navigation.settings")}
  </Link>
</DropdownMenuItem>
<DropdownMenuSeparator />
<DropdownMenuItem asChild>
  <a href="/api/logout" className="flex items-center">
    <LogOut className="mr-2 h-4 w-4" />
    {t("navigation.logout")}
  </a>
</DropdownMenuItem>
```

**Step 8: Update Admin section label**

```typescript
<SidebarGroupLabel>{t("admin.title")}</SidebarGroupLabel>
```

**Step 9: Verify build**

Run: `npm run build`
Expected: Build completes successfully

**Step 10: Commit**

```bash
git add client/src/shared/components/layouts/AppSidebar.tsx
git commit -m "feat: translate sidebar navigation to support i18n"
```

---

## Task 9: Test Language Switching

**Files:**
- No new files

**Step 1: Start development server**

Run: `npm run dev`
Expected: Server starts without errors

**Step 2: Test in browser**

1. Open app in browser
2. Click user avatar in sidebar footer
3. Click language dropdown (Globe icon)
4. Select "Deutsch"
5. Verify: Navigation items change to German (e.g., "Projekte", "Kalender", "Dateien")

**Step 3: Test persistence**

1. Refresh the page
2. Verify: Language remains German

**Step 4: Test user preference sync**

1. Go to Settings > Profile
2. Change Language to English
3. Save
4. Verify: App language changes to English

**Step 5: Commit**

```bash
git add -A
git commit -m "test: verify i18n language switching functionality"
```

---

## Task 10: Add More Translations (Settings Page)

**Files:**
- Modify: `client/src/locales/en/common.json`
- Modify: `client/src/locales/de/common.json`

**Step 1: Add settings translations to English**

Add to `client/src/locales/en/common.json`:
```json
{
  "settings": {
    "title": "Settings",
    "profile": {
      "title": "Profile",
      "description": "Manage your public profile information",
      "firstName": "First Name",
      "lastName": "Last Name",
      "email": "Email",
      "emailHelp": "Email cannot be changed here. Contact support for assistance.",
      "language": "Language",
      "uploadPhoto": "Upload Photo",
      "uploading": "Uploading...",
      "maxFileSize": "Max file size: 5MB. Supported formats: JPG, PNG, GIF",
      "saveChanges": "Save Changes",
      "saving": "Saving..."
    },
    "account": {
      "title": "Account",
      "description": "Manage your account security and preferences",
      "password": "Password",
      "changePassword": "Change Password",
      "currentPassword": "Current Password",
      "newPassword": "New Password",
      "confirmPassword": "Confirm New Password",
      "passwordChangeDescription": "Enter your current password and choose a new one.",
      "changing": "Changing...",
      "emailNotifications": "Email Notifications",
      "emailNotificationsHelp": "Receive updates about your account",
      "deleteAccount": "Delete Account",
      "deleteAccountDescription": "Permanently delete your account and all associated data.",
      "deleteConfirmTitle": "Are you absolutely sure?",
      "deleteConfirmDescription": "This action cannot be undone. This will permanently delete your account and remove your data from our servers.",
      "deleting": "Deleting...",
      "oauthPasswordHelp": "Password change is not available for OAuth accounts"
    },
    "billing": {
      "title": "Billing"
    }
  }
}
```

**Step 2: Add settings translations to German**

Add to `client/src/locales/de/common.json`:
```json
{
  "settings": {
    "title": "Einstellungen",
    "profile": {
      "title": "Profil",
      "description": "Verwalten Sie Ihre öffentlichen Profilinformationen",
      "firstName": "Vorname",
      "lastName": "Nachname",
      "email": "E-Mail",
      "emailHelp": "E-Mail kann hier nicht geändert werden. Kontaktieren Sie den Support.",
      "language": "Sprache",
      "uploadPhoto": "Foto hochladen",
      "uploading": "Hochladen...",
      "maxFileSize": "Max. Dateigröße: 5MB. Unterstützte Formate: JPG, PNG, GIF",
      "saveChanges": "Änderungen speichern",
      "saving": "Speichern..."
    },
    "account": {
      "title": "Konto",
      "description": "Verwalten Sie Ihre Kontosicherheit und Einstellungen",
      "password": "Passwort",
      "changePassword": "Passwort ändern",
      "currentPassword": "Aktuelles Passwort",
      "newPassword": "Neues Passwort",
      "confirmPassword": "Neues Passwort bestätigen",
      "passwordChangeDescription": "Geben Sie Ihr aktuelles Passwort ein und wählen Sie ein neues.",
      "changing": "Ändern...",
      "emailNotifications": "E-Mail-Benachrichtigungen",
      "emailNotificationsHelp": "Erhalten Sie Updates zu Ihrem Konto",
      "deleteAccount": "Konto löschen",
      "deleteAccountDescription": "Löschen Sie Ihr Konto und alle zugehörigen Daten dauerhaft.",
      "deleteConfirmTitle": "Sind Sie absolut sicher?",
      "deleteConfirmDescription": "Diese Aktion kann nicht rückgängig gemacht werden. Ihr Konto und alle Daten werden dauerhaft gelöscht.",
      "deleting": "Löschen...",
      "oauthPasswordHelp": "Passwortänderung ist für OAuth-Konten nicht verfügbar"
    },
    "billing": {
      "title": "Abrechnung"
    }
  }
}
```

**Step 3: Commit**

```bash
git add client/src/locales/
git commit -m "feat: add settings page translations for EN and DE"
```

---

## Task 11: Update SettingsTabs to Use Translations

**Files:**
- Modify: `client/src/app/features/settings/SettingsTabs.tsx`

**Step 1: Import useTranslation**

Add at top of file:
```typescript
import { useTranslation } from "react-i18next";
```

**Step 2: Add translation hook in component**

Inside `SettingsTabs` function, after other hooks:
```typescript
const { t } = useTranslation();
```

**Step 3: Replace hardcoded strings with translations**

This is a large file, so replace key sections:

Tab triggers:
```typescript
<TabsTrigger value="profile" data-testid="tab-profile">
  {t("settings.profile.title")}
</TabsTrigger>
<TabsTrigger value="account" data-testid="tab-account">
  {t("settings.account.title")}
</TabsTrigger>
<TabsTrigger value="billing" data-testid="tab-billing">
  {t("settings.billing.title")}
</TabsTrigger>
```

Profile card header:
```typescript
<CardTitle>{t("settings.profile.title")}</CardTitle>
<CardDescription>
  {t("settings.profile.description")}
</CardDescription>
```

Labels and buttons in profile section - update each Label and Button text to use `t()`.

**Step 4: Verify build**

Run: `npm run build`
Expected: Build completes successfully

**Step 5: Commit**

```bash
git add client/src/app/features/settings/SettingsTabs.tsx
git commit -m "feat: translate settings page UI elements"
```

---

## Task 12: Final Integration Test

**Files:**
- No new files

**Step 1: Full app test**

1. Start dev server: `npm run dev`
2. Login to app
3. Switch language to German
4. Navigate through all pages
5. Verify translations appear correctly
6. Switch back to English
7. Verify all text reverts properly

**Step 2: Production build test**

Run: `npm run build`
Expected: Build completes without errors

**Step 3: Final commit**

```bash
git add -A
git commit -m "feat: complete i18n implementation with EN/DE support"
```

---

## Summary

This plan implements:
1. **react-i18next** with TypeScript support
2. **Language detection** from localStorage and browser
3. **Bidirectional sync** between UI switcher and user profile
4. **Type-safe translations** with autocomplete
5. **Namespace organization** for scalability
6. **Core UI translations** (navigation, settings)

Future enhancements:
- Add more namespaces (auth, billing, features)
- Implement lazy loading for translation files
- Add plural forms and interpolation
- Consider RTL support if needed

Estimated completion: 2-3 hours for core implementation
