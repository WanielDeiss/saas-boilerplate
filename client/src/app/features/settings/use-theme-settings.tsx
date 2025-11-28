/**
 * Theme Settings API Hooks
 *
 * React Query hooks for theme customization and settings management.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Theme } from "@shared/theme-presets";

interface ThemeSettingsResponse {
  theme: Theme;
  userToggleEnabled: boolean;
}

interface PresetThemesResponse {
  presets: Array<{ name: string; label: string }>;
}

interface ThemeHistoryEntry {
  id: string;
  themeData: Theme;
  createdAt: string;
  createdBy: string;
  isActive: boolean;
}

interface ThemeHistoryResponse {
  history: ThemeHistoryEntry[];
}

/**
 * Get current theme settings
 */
export function useThemeSettings() {
  return useQuery<ThemeSettingsResponse>({
    queryKey: ["theme-settings"],
    queryFn: async () => {
      const response = await fetch("/api/settings/theme");
      if (!response.ok) {
        throw new Error("Failed to fetch theme settings");
      }
      return response.json();
    },
  });
}

/**
 * Get available preset themes
 */
export function usePresetThemes() {
  return useQuery<PresetThemesResponse>({
    queryKey: ["preset-themes"],
    queryFn: async () => {
      const response = await fetch("/api/settings/theme/presets");
      if (!response.ok) {
        throw new Error("Failed to fetch preset themes");
      }
      return response.json();
    },
  });
}

/**
 * Get a specific preset theme by name
 */
export function usePresetTheme(name: string) {
  return useQuery<{ theme: Theme }>({
    queryKey: ["preset-theme", name],
    queryFn: async () => {
      const response = await fetch(`/api/settings/theme/preset/${name}`);
      if (!response.ok) {
        throw new Error("Failed to fetch preset theme");
      }
      return response.json();
    },
    enabled: !!name,
  });
}

/**
 * Generate a random theme
 */
export function useGenerateTheme() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (options?: {
      style?: "vibrant" | "muted";
      backgroundMode?: "neutral" | "colored";
      colorScheme?: "monochromatic" | "analogous" | "complementary" | "split-complementary" | "triadic" | "tetradic";
      saturationMode?: "professional" | "creative";
    }) => {
      const response = await fetch("/api/settings/theme/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          style: options?.style || "muted",
          backgroundMode: options?.backgroundMode || "neutral",
          colorScheme: options?.colorScheme, // Optional - random if not provided
          saturationMode: options?.saturationMode || "professional",
        }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("You are not logged in or your session has expired. Please log in again.");
        }
        const error = await response.text();
        throw new Error(error || "Failed to generate theme");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["theme-settings"] });
    },
  });
}

/**
 * Apply a theme (admin only)
 */
export function useApplyTheme() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (theme: Theme) => {
      const response = await fetch("/api/settings/theme/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme }),
        credentials: "include", // Ensure cookies are sent
      });

      if (!response.ok) {
        // Handle 401 Unauthorized specifically
        if (response.status === 401) {
          throw new Error("You are not logged in or your session has expired. Please log in again.");
        }

        // Try to parse error message (supports both "error" and "message" formats)
        let errorMessage = "Failed to apply theme";
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch {
          // If JSON parsing fails, use default message
        }

        throw new Error(errorMessage);
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate theme settings to refetch
      queryClient.invalidateQueries({ queryKey: ["theme-settings"] });
      queryClient.invalidateQueries({ queryKey: ["theme-history"] });
    },
  });
}

/**
 * Get theme history (admin only)
 */
export function useThemeHistory(limit: number = 20, enabled: boolean = true) {
  return useQuery<ThemeHistoryResponse>({
    queryKey: ["theme-history", limit],
    queryFn: async () => {
      const response = await fetch(`/api/settings/theme/history?limit=${limit}`);
      if (!response.ok) {
        throw new Error("Failed to fetch theme history");
      }
      return response.json();
    },
    enabled, // Only fetch when enabled
    retry: false, // Don't retry on auth errors
  });
}

/**
 * Restore a theme from history (admin only)
 */
export function useRestoreTheme() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (historyId: string) => {
      const response = await fetch("/api/settings/theme/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ historyId }),
        credentials: "include",
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("You are not logged in or your session has expired. Please log in again.");
        }

        try {
          const errorData = await response.json();
          throw new Error(errorData.message || errorData.error || "Failed to restore theme");
        } catch {
          throw new Error("Failed to restore theme");
        }
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate theme settings to refetch
      queryClient.invalidateQueries({ queryKey: ["theme-settings"] });
      queryClient.invalidateQueries({ queryKey: ["theme-history"] });
    },
  });
}

/**
 * Update theme user toggle setting (admin only)
 */
export function useUpdateThemeUserToggle() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (enabled: boolean) => {
      const response = await fetch("/api/settings/theme/user-toggle", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled }),
        credentials: "include",
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("You are not logged in or your session has expired. Please log in again.");
        }

        try {
          const errorData = await response.json();
          throw new Error(errorData.message || errorData.error || "Failed to update user toggle setting");
        } catch {
          throw new Error("Failed to update user toggle setting");
        }
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate theme settings to refetch
      queryClient.invalidateQueries({ queryKey: ["theme-settings"] });
    },
  });
}

/**
 * Export theme
 */
export async function exportTheme(format: "tailwind" | "css" | "json", mode: "light" | "dark" | "both") {
  const response = await fetch("/api/settings/theme/export", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ format, mode }),
    credentials: "include",
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("You are not logged in or your session has expired. Please log in again.");
    }
    throw new Error("Failed to export theme");
  }

  // Get filename from Content-Disposition header
  const contentDisposition = response.headers.get("Content-Disposition");
  const filenameMatch = contentDisposition?.match(/filename="(.+)"/);
  const filename = filenameMatch ? filenameMatch[1] : `theme.${format}`;

  // Download file
  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}
