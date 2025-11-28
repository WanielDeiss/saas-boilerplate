/**
 * useAppTheme Hook
 *
 * Loads and applies the app-wide theme configuration on startup.
 * This hook should be called once at the root level of the app.
 *
 * Features:
 * - Loads current theme from backend
 * - Applies theme colors to CSS custom properties
 * - Respects user's dark/light mode preference (if enabled by admin)
 * - Syncs with localStorage for user theme preference
 */

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Theme } from "@shared/theme-presets";

interface ThemeSettingsResponse {
  theme: Theme;
  userToggleEnabled: boolean;
}

/**
 * Apply theme colors to document root
 */
function applyThemeColors(colors: any, mode: "light" | "dark", customVars?: Record<string, string>) {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(mode);

  // Apply all color tokens (including sidebar colors)
  Object.entries(colors).forEach(([key, value]) => {
    // Convert camelCase to kebab-case
    // e.g., "sidebarForeground" -> "sidebar-foreground"
    const cssVar = key.replace(/([A-Z])/g, "-$1").toLowerCase();
    root.style.setProperty(`--${cssVar}`, value as string);
  });

  // Apply custom variables if provided
  if (customVars) {
    Object.entries(customVars).forEach(([key, value]) => {
      root.style.setProperty(`--${key}`, value);
    });
  }
}

/**
 * Get user's preferred theme mode from localStorage
 * Falls back to system preference if not set
 */
function getUserThemeMode(): "light" | "dark" {
  // Check localStorage first
  const stored = localStorage.getItem("theme");
  if (stored === "light" || stored === "dark") {
    return stored;
  }

  // Fall back to system preference
  if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }

  return "light";
}

/**
 * Hook to load and apply app theme
 *
 * In production: Theme is compiled at build time into static CSS (theme.css).
 * No API calls are made. User can still toggle dark/light mode via ThemeToggle.
 *
 * In development: Theme is loaded from API and applied dynamically for hot reload.
 *
 * Usage:
 * ```tsx
 * function App() {
 *   useAppTheme();
 *   return <div>...</div>;
 * }
 * ```
 */
export function useAppTheme() {
  const isProduction = import.meta.env.PROD;

  // In production, skip API call - theme is compiled into CSS at build time
  // In development, fetch theme from API for hot reload
  const { data: themeSettings, isLoading } = useQuery<ThemeSettingsResponse>({
    queryKey: ["theme-settings"],
    queryFn: async () => {
      const response = await fetch("/api/settings/theme");
      if (!response.ok) {
        throw new Error("Failed to fetch theme settings");
      }
      return response.json();
    },
    enabled: !isProduction, // Only fetch in development
    staleTime: Infinity, // Never stale - theme only changes on manual apply (triggers page reload)
    refetchInterval: false, // NO polling - prevents unnecessary requests and server restarts
    refetchOnWindowFocus: false, // No refetch on focus - theme doesn't change externally
    refetchOnMount: false, // No refetch on mount - use cached theme
  });

  // Apply theme when settings are loaded (development only)
  // In production, theme is already in the CSS file, we just need to set dark/light class
  useEffect(() => {
    // Always respect user's preference
    const mode = getUserThemeMode();

    if (isProduction) {
      // In production, only set the mode class (light/dark)
      // Theme colors are already in the compiled CSS
      const root = document.documentElement;
      root.classList.remove("light", "dark");
      root.classList.add(mode);
      return;
    }

    // In development, apply theme dynamically from API
    if (!themeSettings) return;

    const { theme } = themeSettings;
    const colors = mode === "light" ? theme.light : theme.dark;
    const customVars = theme.customVariables?.[mode];
    applyThemeColors(colors, mode, customVars);
  }, [themeSettings, isProduction]);

  // Listen for theme changes (when user toggles via ThemeToggle component)
  useEffect(() => {
    // Handle storage events (from other tabs)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "theme" && (e.newValue === "light" || e.newValue === "dark")) {
        if (isProduction) {
          // In production, just toggle the class
          const root = document.documentElement;
          root.classList.remove("light", "dark");
          root.classList.add(e.newValue);
        } else if (themeSettings) {
          // In development, apply full theme
          const colors =
            e.newValue === "light"
              ? themeSettings.theme.light
              : themeSettings.theme.dark;
          const customVars = themeSettings.theme.customVariables?.[e.newValue];
          applyThemeColors(colors, e.newValue, customVars);
        }
      }
    };

    // Handle custom events (from same window/tab)
    const handleThemeChange = (e: CustomEvent<"light" | "dark">) => {
      const mode = e.detail;
      if (isProduction) {
        // In production, just toggle the class
        const root = document.documentElement;
        root.classList.remove("light", "dark");
        root.classList.add(mode);
      } else if (themeSettings) {
        // In development, apply full theme
        const colors = mode === "light" ? themeSettings.theme.light : themeSettings.theme.dark;
        const customVars = themeSettings.theme.customVariables?.[mode];
        applyThemeColors(colors, mode, customVars);
      }
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("theme-changed" as any, handleThemeChange as any);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("theme-changed" as any, handleThemeChange as any);
    };
  }, [themeSettings, isProduction]);

  return {
    theme: themeSettings?.theme,
    userToggleEnabled: themeSettings?.userToggleEnabled ?? false,
    isLoading,
  };
}
