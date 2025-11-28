/**
 * Settings Feature - Request Handlers
 *
 * Handles HTTP requests for theme settings and app configuration.
 */

import type { Response } from "express";
import type { AuthRequest } from "../../shared/middleware/auth";
import { storage } from "../../shared/storage";
import { NotFoundError, UnauthorizedError } from "../../shared/lib/errors";
import { generateRandomTheme, exportAsTailwindConfig } from "@shared/theme-utils";
import { presetThemes, getPresetTheme, getDefaultTheme } from "@shared/theme-presets";
import type { Theme } from "@shared/theme-presets";
import type {
  GenerateThemeInput,
  ApplyThemeInput,
  RestoreThemeInput,
  UpdateThemeUserToggleInput,
  ExportThemeInput,
} from "./settings.schema";

/**
 * GET /api/settings/theme
 * Get current theme configuration
 */
export async function getCurrentTheme(req: AuthRequest, res: Response) {
  const themeSetting = await storage.getAppSetting("theme");

  if (!themeSetting) {
    // Return default theme if none is set
    const defaultTheme = getDefaultTheme();
    return res.json({
      theme: defaultTheme,
      userToggleEnabled: false,
      style: defaultTheme.style || "muted",
      backgroundMode: defaultTheme.backgroundMode || "neutral",
    });
  }

  const themeData = themeSetting.value as { theme: Theme; userToggleEnabled?: boolean };

  res.json({
    theme: themeData.theme,
    userToggleEnabled: themeData.userToggleEnabled ?? false,
    style: themeData.theme.style || "muted",
    backgroundMode: themeData.theme.backgroundMode || "neutral",
  });
}

/**
 * GET /api/settings/theme/presets
 * Get all available preset themes
 */
export async function getPresetThemes(_req: AuthRequest, res: Response) {
  res.json({
    presets: presetThemes.map((theme) => ({
      name: theme.name,
      label: theme.label,
    })),
  });
}

/**
 * GET /api/settings/theme/preset/:name
 * Get a specific preset theme by name
 */
export async function getPresetThemeByName(req: AuthRequest, res: Response) {
  const { name } = req.params;
  const theme = getPresetTheme(name);

  if (!theme) {
    throw new NotFoundError("Preset theme not found");
  }

  res.json({ theme });
}

/**
 * POST /api/settings/theme/generate
 * Generate a random theme with harmonious colors
 */
export async function generateTheme(req: AuthRequest, res: Response) {
  const {
    style = "muted",
    backgroundMode = "neutral",
    colorScheme,  // Optional - will be random if not provided
    saturationMode = "professional"
  } = req.body as GenerateThemeInput;

  // Validate style
  if (style !== "vibrant" && style !== "muted") {
    return res.status(400).json({ error: "Invalid style. Must be 'vibrant' or 'muted'" });
  }

  // Validate backgroundMode
  if (backgroundMode !== "neutral" && backgroundMode !== "colored") {
    return res.status(400).json({ error: "Invalid backgroundMode. Must be 'neutral' or 'colored'" });
  }

  // Validate colorScheme (if provided)
  const validSchemes = ["monochromatic", "analogous", "complementary", "split-complementary", "triadic", "tetradic"];
  if (colorScheme && !validSchemes.includes(colorScheme)) {
    return res.status(400).json({ error: `Invalid colorScheme. Must be one of: ${validSchemes.join(", ")}` });
  }

  // Validate saturationMode
  if (saturationMode !== "professional" && saturationMode !== "creative") {
    return res.status(400).json({ error: "Invalid saturationMode. Must be 'professional' or 'creative'" });
  }

  // Generate random theme with new parameters
  const theme = generateRandomTheme(
    "custom",
    style as "vibrant" | "muted",
    backgroundMode as "neutral" | "colored",
    colorScheme as any, // Will be undefined if not provided = random
    saturationMode as "professional" | "creative"
  );

  res.json({ theme });
}

/**
 * POST /api/settings/theme/apply
 * Apply a theme (admin only)
 */
export async function applyTheme(req: AuthRequest, res: Response) {
  // Check if user is admin
  const user = req.authUser;
  if (!user || user.role !== "admin") {
    throw new UnauthorizedError("Only admins can apply themes");
  }

  const { theme } = req.body as ApplyThemeInput;

  // Get current setting to preserve userToggleEnabled
  const currentSetting = await storage.getAppSetting("theme");
  const userToggleEnabled = currentSetting
    ? ((currentSetting.value as any).userToggleEnabled ?? false)
    : false;

  // Save current theme to history before applying new one
  if (currentSetting) {
    const currentThemeData = currentSetting.value as { theme: Theme };
    await storage.saveThemeHistory(currentThemeData.theme, req.userId!);
  }

  // Apply new theme
  await storage.saveAppSetting(
    "theme",
    { theme, userToggleEnabled },
    req.userId!
  );

  res.json({
    success: true,
    theme,
    message: "Theme applied successfully",
  });
}

/**
 * GET /api/settings/theme/history
 * Get theme history (admin only)
 */
export async function getThemeHistory(req: AuthRequest, res: Response) {
  // Check if user is admin
  const user = req.authUser;
  if (!user || user.role !== "admin") {
    throw new UnauthorizedError("Only admins can view theme history");
  }

  const limit = parseInt(req.query.limit as string) || 20;
  const history = await storage.getThemeHistory(limit);

  res.json({ history });
}

/**
 * POST /api/settings/theme/restore
 * Restore a theme from history (admin only)
 */
export async function restoreTheme(req: AuthRequest, res: Response) {
  // Check if user is admin
  const user = req.authUser;
  if (!user || user.role !== "admin") {
    throw new UnauthorizedError("Only admins can restore themes");
  }

  const { historyId } = req.body as RestoreThemeInput;

  // Get theme from history
  const historyEntry = await storage.getThemeHistoryEntry(historyId);

  if (!historyEntry) {
    throw new NotFoundError("Theme history entry not found");
  }

  const theme = historyEntry.themeData as Theme;

  // Get current setting to preserve userToggleEnabled
  const currentSetting = await storage.getAppSetting("theme");
  const userToggleEnabled = currentSetting
    ? ((currentSetting.value as any).userToggleEnabled ?? false)
    : false;

  // Save current theme to history before restoring
  if (currentSetting) {
    const currentThemeData = currentSetting.value as { theme: Theme };
    await storage.saveThemeHistory(currentThemeData.theme, req.userId!);
  }

  // Apply restored theme
  await storage.saveAppSetting(
    "theme",
    { theme, userToggleEnabled },
    req.userId!
  );

  res.json({
    success: true,
    theme,
    message: "Theme restored successfully",
  });
}

/**
 * PUT /api/settings/theme/user-toggle
 * Update theme user toggle setting (admin only)
 */
export async function updateThemeUserToggle(req: AuthRequest, res: Response) {
  // Check if user is admin
  const user = req.authUser;
  if (!user || user.role !== "admin") {
    throw new UnauthorizedError("Only admins can update theme settings");
  }

  const { enabled } = req.body as UpdateThemeUserToggleInput;

  // Get current theme setting
  const currentSetting = await storage.getAppSetting("theme");

  if (!currentSetting) {
    throw new NotFoundError("Theme setting not found. Please apply a theme first.");
  }

  const themeData = currentSetting.value as { theme: Theme; userToggleEnabled?: boolean };

  // Update setting
  await storage.saveAppSetting(
    "theme",
    { theme: themeData.theme, userToggleEnabled: enabled },
    req.userId!
  );

  res.json({
    success: true,
    userToggleEnabled: enabled,
    message: `User theme toggle ${enabled ? "enabled" : "disabled"} successfully`,
  });
}

/**
 * POST /api/settings/theme/export
 * Export current theme in various formats
 */
export async function exportTheme(req: AuthRequest, res: Response) {
  const { format, mode } = req.body as ExportThemeInput;

  // Get current theme
  const themeSetting = await storage.getAppSetting("theme");

  if (!themeSetting) {
    throw new NotFoundError("No theme configured");
  }

  const themeData = themeSetting.value as { theme: Theme };
  const theme = themeData.theme;

  let exportContent: string;
  let contentType: string;
  let filename: string;

  switch (format) {
    case "tailwind": {
      if (mode === "both") {
        const lightConfig = exportAsTailwindConfig(theme, "light");
        const darkConfig = exportAsTailwindConfig(theme, "dark");
        exportContent = `${lightConfig}\n\n// ===== DARK MODE =====\n\n${darkConfig}`;
      } else {
        exportContent = exportAsTailwindConfig(theme, mode);
      }
      contentType = "text/plain";
      filename = `${theme.name}-tailwind-config.js`;
      break;
    }

    case "css": {
      const generateCSS = (colors: any, prefix: string = "") => {
        return Object.entries(colors)
          .map(([key, value]) => {
            const cssVar = key.replace(/([A-Z])/g, "-$1").toLowerCase();
            return `  --${cssVar}: ${value};`;
          })
          .join("\n");
      };

      if (mode === "both") {
        exportContent = `:root {\n${generateCSS(theme.light)}\n}\n\n.dark {\n${generateCSS(theme.dark)}\n}`;
      } else if (mode === "light") {
        exportContent = `:root {\n${generateCSS(theme.light)}\n}`;
      } else {
        exportContent = `.dark {\n${generateCSS(theme.dark)}\n}`;
      }
      contentType = "text/css";
      filename = `${theme.name}-theme.css`;
      break;
    }

    case "json": {
      const jsonData = mode === "both" ? theme : { ...theme, [mode === "light" ? "dark" : "light"]: undefined };
      exportContent = JSON.stringify(jsonData, null, 2);
      contentType = "application/json";
      filename = `${theme.name}-theme.json`;
      break;
    }

    default:
      throw new Error("Invalid export format");
  }

  res.setHeader("Content-Type", contentType);
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.send(exportContent);
}
