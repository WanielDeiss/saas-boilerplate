/**
 * Build-time theme compilation script
 *
 * This script runs during the production build process to:
 * 1. Read the current theme from the database
 * 2. Generate static CSS file with theme variables
 * 3. Output to dist/public/theme.css
 *
 * In production, this eliminates the need for runtime theme injection,
 * improving performance and reducing client-side JavaScript.
 */

import { config } from "../server/shared/lib/config";
import { storage } from "../server/shared/storage";
import { getDefaultTheme } from "../shared/theme-presets";
import type { Theme, ThemeColors } from "../shared/theme-presets";
import fs from "fs";
import path from "path";

/**
 * Generate CSS from theme colors
 */
function generateThemeCSS(theme: Theme): string {
  const generateCSSVariables = (colors: ThemeColors, selector: string): string => {
    const vars = Object.entries(colors)
      .map(([key, value]) => {
        // Convert camelCase to kebab-case
        const cssVar = key.replace(/([A-Z])/g, "-$1").toLowerCase();
        return `  --${cssVar}: ${value};`;
      })
      .join("\n");

    return `${selector} {\n${vars}\n}`;
  };

  const lightCSS = generateCSSVariables(theme.light, ":root");
  const darkCSS = generateCSSVariables(theme.dark, ".dark");

  // Include custom variables if they exist
  let customLightVars = "";
  let customDarkVars = "";

  if (theme.customVariables?.light) {
    const vars = Object.entries(theme.customVariables.light)
      .map(([key, value]) => `  --${key}: ${value};`)
      .join("\n");
    customLightVars = `\n\n/* Custom Light Mode Variables */\n:root {\n${vars}\n}`;
  }

  if (theme.customVariables?.dark) {
    const vars = Object.entries(theme.customVariables.dark)
      .map(([key, value]) => `  --${key}: ${value};`)
      .join("\n");
    customDarkVars = `\n\n/* Custom Dark Mode Variables */\n.dark {\n${vars}\n}`;
  }

  return `/**
 * Theme: ${theme.label}
 * Generated at build time from database
 * DO NOT EDIT - This file is auto-generated
 */

/* Light Mode */
${lightCSS}

/* Dark Mode */
${darkCSS}${customLightVars}${customDarkVars}
`;
}

/**
 * Main compilation function
 */
async function compileTheme() {
  console.log("[Theme Compiler] Starting theme compilation for production build...");

  try {
    // Get current theme from database
    const themeSetting = await storage.getAppSetting("theme");

    let theme: Theme;
    if (themeSetting) {
      const themeData = themeSetting.value as { theme: Theme };
      theme = themeData.theme;
      console.log(`[Theme Compiler] Found theme in database: ${theme.label}`);
    } else {
      // Use default theme if none is set
      theme = getDefaultTheme();
      console.log(`[Theme Compiler] No theme in database, using default: ${theme.label}`);
    }

    // Generate CSS
    const css = generateThemeCSS(theme);

    // Create output directory if it doesn't exist
    const outputDir = path.resolve(process.cwd(), "dist", "public");
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Write CSS file
    const outputPath = path.join(outputDir, "theme.css");
    fs.writeFileSync(outputPath, css, "utf-8");

    console.log(`[Theme Compiler] ✓ Theme CSS written to: ${outputPath}`);
    console.log(`[Theme Compiler] ✓ Theme: ${theme.label}`);
    console.log(`[Theme Compiler] ✓ Style: ${theme.style || "default"}`);
    console.log(`[Theme Compiler] ✓ Background: ${theme.backgroundMode || "default"}`);
    console.log("[Theme Compiler] ✓ Theme compilation complete!");

  } catch (error) {
    console.error("[Theme Compiler] ✗ Failed to compile theme:", error);

    // Fallback: Generate default theme CSS
    console.log("[Theme Compiler] Using default theme as fallback...");
    const defaultTheme = getDefaultTheme();
    const css = generateThemeCSS(defaultTheme);

    const outputDir = path.resolve(process.cwd(), "dist", "public");
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const outputPath = path.join(outputDir, "theme.css");
    fs.writeFileSync(outputPath, css, "utf-8");

    console.log(`[Theme Compiler] ✓ Fallback theme CSS written to: ${outputPath}`);
  }
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  compileTheme().then(() => {
    process.exit(0);
  }).catch((error) => {
    console.error("[Theme Compiler] Fatal error:", error);
    process.exit(1);
  });
}

export { compileTheme };
