/**
 * Settings Feature - Validation Schemas
 *
 * Zod schemas for theme settings and app configuration validation.
 */

import { z } from "zod";
import type { ThemeColors } from "@shared/theme-presets";

/**
 * Theme color schema - validates HSL format "h s% l%"
 */
const hslColorSchema = z
  .string()
  .regex(/^\d+(\.\d+)?\s+\d+(\.\d+)?%\s+\d+(\.\d+)?%$/, "Invalid HSL format. Expected: 'h s% l%'");

/**
 * Theme colors schema
 */
export const themeColorsSchema = z.object({
  background: hslColorSchema,
  foreground: hslColorSchema,
  card: hslColorSchema,
  cardForeground: hslColorSchema,
  popover: hslColorSchema,
  popoverForeground: hslColorSchema,
  primary: hslColorSchema,
  primaryForeground: hslColorSchema,
  secondary: hslColorSchema,
  secondaryForeground: hslColorSchema,
  muted: hslColorSchema,
  mutedForeground: hslColorSchema,
  accent: hslColorSchema,
  accentForeground: hslColorSchema,
  destructive: hslColorSchema,
  destructiveForeground: hslColorSchema,
  border: hslColorSchema,
  input: hslColorSchema,
  ring: hslColorSchema,
}) satisfies z.ZodType<ThemeColors>;

/**
 * Complete theme schema
 */
export const themeSchema = z.object({
  name: z.string().min(1).max(50),
  label: z.string().min(1).max(100),
  style: z.enum(["vibrant", "muted"]).optional(),
  backgroundMode: z.enum(["neutral", "colored"]).optional(),
  light: themeColorsSchema,
  dark: themeColorsSchema,
});

/**
 * Theme generation request
 */
export const generateThemeSchema = z.object({
  style: z.enum(["vibrant", "muted"]).optional().default("muted"),
  backgroundMode: z.enum(["neutral", "colored"]).optional().default("neutral"),
  colorScheme: z.enum([
    "monochromatic",
    "analogous",
    "complementary",
    "split-complementary",
    "triadic",
    "tetradic"
  ]).optional(), // Optional - random if not provided
  saturationMode: z.enum(["professional", "creative"]).optional().default("professional"),
});

/**
 * Apply theme request
 */
export const applyThemeSchema = z.object({
  theme: themeSchema,
});

/**
 * Restore theme from history request
 */
export const restoreThemeSchema = z.object({
  historyId: z.string().uuid(),
});

/**
 * Update theme user toggle setting
 */
export const updateThemeUserToggleSchema = z.object({
  enabled: z.boolean(),
});

/**
 * Export theme format
 */
export const exportThemeSchema = z.object({
  format: z.enum(["tailwind", "css", "json"]),
  mode: z.enum(["light", "dark", "both"]),
});

/**
 * Preset name parameter validation
 * GET /api/settings/theme/preset/:name
 */
export const presetNameParams = z.object({
  name: z.string().min(1, 'Preset name is required').max(50),
});

export type GenerateThemeInput = z.infer<typeof generateThemeSchema>;
export type ApplyThemeInput = z.infer<typeof applyThemeSchema>;
export type RestoreThemeInput = z.infer<typeof restoreThemeSchema>;
export type UpdateThemeUserToggleInput = z.infer<typeof updateThemeUserToggleSchema>;
export type ExportThemeInput = z.infer<typeof exportThemeSchema>;
export type PresetNameParams = z.infer<typeof presetNameParams>;
