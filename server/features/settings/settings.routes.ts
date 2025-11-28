/**
 * Settings Feature - Routes
 *
 * API endpoints for theme settings and app configuration.
 *
 * IMPORTANT: Theme modification endpoints are disabled in production mode.
 * In production, themes are compiled at build time for better performance.
 * To change theme in production: Update in dev → Deploy new build.
 */

import { Router } from "express";
import { authenticate } from "../../shared/middleware/auth";
import { validate, validateParams } from "../../shared/middleware/validate";
import { asyncHandler } from "../../shared/middleware/async-handler";
import { blockInProduction } from "../../shared/middleware/production-only";
import * as handlers from "./settings.handlers";
import * as schemas from "./settings.schema";

export const settingsRouter = Router();

/**
 * GET /api/settings/theme
 * Get current theme configuration
 * Public endpoint - no auth required
 */
settingsRouter.get("/theme", asyncHandler(handlers.getCurrentTheme));

/**
 * GET /api/settings/theme/presets
 * Get all available preset themes
 * Public endpoint - no auth required
 */
settingsRouter.get("/theme/presets", asyncHandler(handlers.getPresetThemes));

/**
 * GET /api/settings/theme/preset/:name
 * Get a specific preset theme by name
 * Public endpoint - no auth required
 */
settingsRouter.get(
  "/theme/preset/:name",
  validateParams(schemas.presetNameParams),
  asyncHandler(handlers.getPresetThemeByName)
);

/**
 * POST /api/settings/theme/generate
 * Generate a random theme with harmonious colors
 * Auth required (admin only in handler)
 * DISABLED IN PRODUCTION - use at build time only
 */
settingsRouter.post(
  "/theme/generate",
  blockInProduction("Theme generation is disabled in production. Use development mode to generate themes."),
  authenticate,
  validate(schemas.generateThemeSchema),
  asyncHandler(handlers.generateTheme)
);

/**
 * POST /api/settings/theme/apply
 * Apply a theme (admin only)
 * Auth required
 * DISABLED IN PRODUCTION - themes are compiled at build time
 */
settingsRouter.post(
  "/theme/apply",
  blockInProduction("Theme changes are disabled in production. Theme is compiled at build time."),
  authenticate,
  validate(schemas.applyThemeSchema),
  asyncHandler(handlers.applyTheme)
);

/**
 * GET /api/settings/theme/history
 * Get theme history (admin only)
 * Auth required
 * DISABLED IN PRODUCTION - not needed when themes are static
 */
settingsRouter.get(
  "/theme/history",
  blockInProduction("Theme history is disabled in production."),
  authenticate,
  asyncHandler(handlers.getThemeHistory)
);

/**
 * POST /api/settings/theme/restore
 * Restore a theme from history (admin only)
 * Auth required
 * DISABLED IN PRODUCTION - use at build time only
 */
settingsRouter.post(
  "/theme/restore",
  blockInProduction("Theme restoration is disabled in production. Use development mode to restore themes."),
  authenticate,
  validate(schemas.restoreThemeSchema),
  asyncHandler(handlers.restoreTheme)
);

/**
 * PUT /api/settings/theme/user-toggle
 * Update theme user toggle setting (admin only)
 * Auth required
 * DISABLED IN PRODUCTION - not applicable when theme is static
 */
settingsRouter.put(
  "/theme/user-toggle",
  blockInProduction("Theme toggle setting is disabled in production."),
  authenticate,
  validate(schemas.updateThemeUserToggleSchema),
  asyncHandler(handlers.updateThemeUserToggle)
);

/**
 * POST /api/settings/theme/export
 * Export current theme in various formats
 * Auth required (admin recommended but not enforced)
 */
settingsRouter.post(
  "/theme/export",
  authenticate,
  validate(schemas.exportThemeSchema),
  asyncHandler(handlers.exportTheme)
);
