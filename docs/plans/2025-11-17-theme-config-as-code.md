# Theme Config-as-Code Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Move theme configuration from database storage to code-based configuration, eliminating FOUC (Flash of Unstyled Content) and simplifying theme sync between environments.

**Architecture:**
- Active theme stored in `shared/theme-config.ts` (code, not DB)
- Theme-Editor writes directly to this file when saving
- HTML includes inline `<script>` that applies theme BEFORE React loads (eliminates FOUC)
- DB tables (`appSettings`, `themeHistory`) remain for future use but not used for active theme

**Tech Stack:** TypeScript, Vite (build), Express (file writing API), React

---

## Task 1: Create Theme Config File

**Files:**
- Create: `shared/theme-config.ts`

**Step 1: Create the active theme configuration file**

```typescript
/**
 * Active Theme Configuration
 *
 * This file defines the currently active theme for the application.
 * It is automatically updated by the Theme Editor in admin settings.
 *
 * DO NOT EDIT MANUALLY - Use the Theme Editor instead.
 */

import { zincTheme } from "./theme-presets";
import type { Theme } from "./theme-presets";

/**
 * The currently active theme preset name
 */
export const ACTIVE_THEME_NAME = "zinc";

/**
 * The complete active theme configuration
 */
export const activeTheme: Theme = zincTheme;

/**
 * Whether users can toggle between light/dark mode
 */
export const userToggleEnabled = true;
```

**Step 2: Verify file compiles**

Run: `npx tsc --noEmit shared/theme-config.ts`
Expected: No errors

**Step 3: Commit**

```bash
git add shared/theme-config.ts
git commit -m "feat: add theme config file for config-as-code approach"
```

---

## Task 2: Create Theme Initialization Script

**Files:**
- Create: `client/src/theme-init.ts`

**Step 1: Create blocking theme initialization script**

```typescript
/**
 * Theme Initialization Script
 *
 * This script runs BEFORE React to apply theme CSS variables immediately.
 * It prevents the Flash of Unstyled Content (FOUC) by setting colors
 * before any visual rendering occurs.
 *
 * This script is inlined in index.html's <head> section.
 */

import { activeTheme } from "@shared/theme-config";

// Determine user's preferred mode
function getUserThemeMode(): "light" | "dark" {
  const stored = localStorage.getItem("theme");
  if (stored === "light" || stored === "dark") {
    return stored;
  }

  if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }

  return "light";
}

// Apply theme colors immediately
function applyTheme() {
  const root = document.documentElement;
  const mode = getUserThemeMode();

  // Set mode class
  root.classList.add(mode);

  // Get colors for current mode
  const colors = mode === "light" ? activeTheme.light : activeTheme.dark;

  // Apply all CSS custom properties
  Object.entries(colors).forEach(([key, value]) => {
    const cssVar = key.replace(/([A-Z])/g, "-$1").toLowerCase();
    root.style.setProperty(`--${cssVar}`, value as string);
  });

  // Apply custom variables if present
  const customVars = activeTheme.customVariables?.[mode];
  if (customVars) {
    Object.entries(customVars).forEach(([key, value]) => {
      root.style.setProperty(`--${key}`, value);
    });
  }
}

// Execute immediately
applyTheme();
```

**Step 2: Verify file compiles**

Run: `npx tsc --noEmit client/src/theme-init.ts`
Expected: No errors

**Step 3: Commit**

```bash
git add client/src/theme-init.ts
git commit -m "feat: add theme initialization script to prevent FOUC"
```

---

## Task 3: Integrate Theme Init into HTML Head

**Files:**
- Modify: `client/index.html`
- Modify: `vite.config.ts` (add plugin for inlining)

**Step 1: Update index.html to include theme init**

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1" />
    <link rel="icon" type="image/png" href="/favicon.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400&display=swap" rel="stylesheet">
    <!-- Theme initialization - runs before React to prevent FOUC -->
    <script type="module" src="/src/theme-init.ts"></script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

**Step 2: Verify no build errors**

Run: `npm run check`
Expected: No TypeScript errors

**Step 3: Commit**

```bash
git add client/index.html
git commit -m "feat: add theme init script to HTML head for immediate loading"
```

---

## Task 4: Update useAppTheme to Use Code Config

**Files:**
- Modify: `client/src/shared/hooks/use-app-theme.tsx`

**Step 1: Simplify hook to use code-based config**

Replace the entire file with:

```typescript
/**
 * useAppTheme Hook
 *
 * Provides access to the app-wide theme configuration.
 * Theme is now loaded from code (shared/theme-config.ts), not database.
 *
 * The theme is already applied by theme-init.ts before React loads,
 * so this hook mainly provides the theme data and handles mode switching.
 */

import { useEffect, useState } from "react";
import { activeTheme, userToggleEnabled } from "@shared/theme-config";
import type { Theme } from "@shared/theme-presets.ts";

/**
 * Apply theme colors to document root
 */
function applyThemeColors(colors: any, mode: "light" | "dark", customVars?: Record<string, string>) {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(mode);

  Object.entries(colors).forEach(([key, value]) => {
    const cssVar = key.replace(/([A-Z])/g, "-$1").toLowerCase();
    root.style.setProperty(`--${cssVar}`, value as string);
  });

  if (customVars) {
    Object.entries(customVars).forEach(([key, value]) => {
      root.style.setProperty(`--${key}`, value);
    });
  }
}

/**
 * Get user's preferred theme mode from localStorage
 */
function getUserThemeMode(): "light" | "dark" {
  const stored = localStorage.getItem("theme");
  if (stored === "light" || stored === "dark") {
    return stored;
  }

  if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }

  return "light";
}

/**
 * Hook to access app theme
 */
export function useAppTheme() {
  const [currentMode, setCurrentMode] = useState<"light" | "dark">(getUserThemeMode);

  // Listen for theme mode changes
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "theme" && (e.newValue === "light" || e.newValue === "dark")) {
        setCurrentMode(e.newValue);
        const colors = e.newValue === "light" ? activeTheme.light : activeTheme.dark;
        const customVars = activeTheme.customVariables?.[e.newValue];
        applyThemeColors(colors, e.newValue, customVars);
      }
    };

    const handleThemeChange = (e: CustomEvent<"light" | "dark">) => {
      setCurrentMode(e.detail);
      const colors = e.detail === "light" ? activeTheme.light : activeTheme.dark;
      const customVars = activeTheme.customVariables?.[e.detail];
      applyThemeColors(colors, e.detail, customVars);
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("theme-changed" as any, handleThemeChange as any);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("theme-changed" as any, handleThemeChange as any);
    };
  }, []);

  return {
    theme: activeTheme,
    userToggleEnabled,
    isLoading: false, // No loading since it's from code
    currentMode,
  };
}
```

**Step 2: Verify no build errors**

Run: `npm run check`
Expected: No TypeScript errors

**Step 3: Commit**

```bash
git add client/src/shared/hooks/use-app-theme.tsx
git commit -m "refactor: update useAppTheme to use code-based config instead of API"
```

---

## Task 5: Create Backend Endpoint for Writing Theme Config

**Files:**
- Modify: `server/features/settings/settings.handlers.ts`
- Modify: `server/features/settings/settings.routes.ts`

**Step 1: Add handler to write theme config file**

Add this handler to `server/features/settings/settings.handlers.ts`:

```typescript
import { promises as fs } from "fs";
import path from "path";

// Add to existing handlers...

export async function saveThemeToFile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const theme = req.body as Theme;

    if (!theme || !theme.name || !theme.light || !theme.dark) {
      throw new ValidationError("Invalid theme data");
    }

    // Generate the theme config file content
    const configContent = `/**
 * Active Theme Configuration
 *
 * This file defines the currently active theme for the application.
 * It is automatically updated by the Theme Editor in admin settings.
 *
 * DO NOT EDIT MANUALLY - Use the Theme Editor instead.
 *
 * Last updated: ${new Date().toISOString()}
 */

import type { Theme } from "./theme-presets";

/**
 * The currently active theme preset name
 */
export const ACTIVE_THEME_NAME = "${theme.name}";

/**
 * The complete active theme configuration
 */
export const activeTheme: Theme = ${JSON.stringify(theme, null, 2)};

/**
 * Whether users can toggle between light/dark mode
 */
export const userToggleEnabled = true;
`;

    // Write to shared/theme-config.ts
    const configPath = path.join(process.cwd(), "shared", "theme-config.ts");
    await fs.writeFile(configPath, configContent, "utf-8");

    res.json({
      success: true,
      message: "Theme saved to config file",
      theme
    });
  } catch (error) {
    next(error);
  }
}
```

**Step 2: Add route for new endpoint**

Add to `server/features/settings/settings.routes.ts`:

```typescript
// Add after existing routes
settingsRouter.post(
  "/theme/save-config",
  authenticate,
  requireAdmin,
  handlers.saveThemeToFile
);
```

**Step 3: Verify no build errors**

Run: `npm run check`
Expected: No TypeScript errors

**Step 4: Commit**

```bash
git add server/features/settings/settings.handlers.ts server/features/settings/settings.routes.ts
git commit -m "feat: add endpoint to save theme config to file"
```

---

## Task 6: Update ThemeCustomizer to Save to File

**Files:**
- Modify: `client/src/app/features/settings/use-theme-settings.tsx`
- Modify: `client/src/app/features/settings/ThemeCustomizer.tsx`

**Step 1: Add mutation hook for saving to file**

Add to `client/src/app/features/settings/use-theme-settings.tsx`:

```typescript
// Add this new mutation hook
export function useSaveThemeToFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (theme: Theme) => {
      const response = await fetch("/api/settings/theme/save-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(theme),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to save theme to file");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["theme-settings"] });
    },
  });
}
```

**Step 2: Update ThemeCustomizer to use new save mechanism**

In `client/src/app/features/settings/ThemeCustomizer.tsx`, update the handleApplyTheme function:

```typescript
// Replace useApplyTheme with useSaveThemeToFile
const saveThemeToFile = useSaveThemeToFile();

// Update handleApplyTheme
const handleApplyTheme = async () => {
  if (!previewTheme) {
    toast({
      variant: "destructive",
      title: t("themeCustomizer.noThemeToApply"),
      description: t("themeCustomizer.selectThemeFirst"),
    });
    return;
  }

  try {
    await saveThemeToFile.mutateAsync(previewTheme);

    // Clear original theme ref
    originalThemeRef.current = null;

    toast({
      title: t("themeCustomizer.themeApplied"),
      description: t("themeCustomizer.themeAppliedReload", { theme: previewTheme.label }),
    });

    // Reload after short delay to apply new config
    setTimeout(() => window.location.reload(), 1000);
  } catch (error) {
    console.error("Failed to save theme:", error);
    toast({
      variant: "destructive",
      title: t("themeCustomizer.failedApply"),
      description: error instanceof Error ? error.message : "Unknown error",
    });
  }
};
```

**Step 3: Verify no build errors**

Run: `npm run check`
Expected: No TypeScript errors

**Step 4: Commit**

```bash
git add client/src/app/features/settings/use-theme-settings.tsx client/src/app/features/settings/ThemeCustomizer.tsx
git commit -m "feat: update ThemeCustomizer to save theme to code file"
```

---

## Task 7: Remove Database-Based Theme Loading

**Files:**
- Modify: `server/features/settings/settings.handlers.ts`

**Step 1: Update getThemeSettings to use file-based config**

Update the handler to read from the config file instead of database:

```typescript
export async function getThemeSettings(req: Request, res: Response, next: NextFunction) {
  try {
    // Import the theme config from the file
    const { activeTheme, userToggleEnabled } = await import("@shared/theme-config");

    res.json({
      theme: activeTheme,
      userToggleEnabled,
    });
  } catch (error) {
    // Fallback to default theme if config file doesn't exist
    const { getDefaultTheme } = await import("@shared/theme-presets");
    res.json({
      theme: getDefaultTheme(),
      userToggleEnabled: true,
    });
  }
}
```

**Step 2: Verify no build errors**

Run: `npm run check`
Expected: No TypeScript errors

**Step 3: Commit**

```bash
git add server/features/settings/settings.handlers.ts
git commit -m "refactor: update theme settings to read from config file"
```

---

## Task 8: Remove Theme History UI (Optional Cleanup)

**Files:**
- Modify: `client/src/app/features/settings/ThemeCustomizer.tsx`

**Step 1: Remove theme history section from UI**

Since themes are now in code (Git history), we don't need DB-based history. Remove the history section:

```typescript
// Remove these imports:
// - useThemeHistory
// - useRestoreTheme
// - History icon (if only used for history)

// Remove these hooks:
// const { data: themeHistory, isLoading: isLoadingHistory } = useThemeHistory(10, isAdmin);
// const restoreTheme = useRestoreTheme();

// Remove handleRestore function

// Remove the entire Theme History Card (lines ~607-651)
```

**Step 2: Verify no build errors**

Run: `npm run check`
Expected: No TypeScript errors

**Step 3: Commit**

```bash
git add client/src/app/features/settings/ThemeCustomizer.tsx
git commit -m "refactor: remove theme history UI (use git history instead)"
```

---

## Task 9: Test Complete Flow

**Step 1: Manual testing checklist**

1. **FOUC Test:**
   - Hard refresh page (Ctrl+Shift+R)
   - Theme should apply IMMEDIATELY (no flash of default colors)

2. **Theme Editor Test:**
   - Go to Settings > Theme Customizer
   - Select a preset (e.g., "Blue")
   - Click "Apply Theme"
   - Verify success toast
   - Page reloads with new theme

3. **File Persistence Test:**
   - Check `shared/theme-config.ts` was updated
   - Verify theme data matches what was selected

4. **Mode Toggle Test:**
   - Toggle between light/dark mode
   - Verify colors change correctly

**Step 2: Commit final state**

```bash
git add -A
git commit -m "feat: complete theme config-as-code migration"
```

---

## Summary

This plan migrates theme management from database storage to code-based configuration:

1. **New Files:**
   - `shared/theme-config.ts` - Active theme configuration
   - `client/src/theme-init.ts` - Blocking theme initialization

2. **Modified Files:**
   - `client/index.html` - Includes theme init script
   - `client/src/shared/hooks/use-app-theme.tsx` - Uses code config
   - `server/features/settings/settings.handlers.ts` - Writes to file
   - `server/features/settings/settings.routes.ts` - New save endpoint
   - `client/src/app/features/settings/ThemeCustomizer.tsx` - Saves to file
   - `client/src/app/features/settings/use-theme-settings.tsx` - New mutation

3. **Benefits:**
   - No FOUC (theme loads before React)
   - Automatic sync (theme is in Git)
   - No DB migration headaches
   - Git history for theme changes
   - Simpler architecture

4. **Future Cleanup (not in this plan):**
   - Remove `appSettings` table usage for themes
   - Remove `themeHistory` table (optional, keep for other uses)
   - Remove old API endpoints for theme history
