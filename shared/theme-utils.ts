/**
 * Theme Utilities
 *
 * Color generation and manipulation utilities for theme customization.
 * Implements harmonious color generation algorithms and WCAG contrast validation.
 */

import type { ThemeColors, Theme } from "./theme-presets";

/**
 * HSL color representation
 */
export interface HSL {
  h: number; // Hue: 0-360
  s: number; // Saturation: 0-100
  l: number; // Lightness: 0-100
}

/**
 * Color harmony schemes based on color theory
 */
export type ColorScheme =
  | "monochromatic"
  | "analogous"
  | "complementary"
  | "split-complementary"
  | "triadic"
  | "tetradic";

/**
 * Saturation intensity modes
 */
export type SaturationMode = "professional" | "creative";

/**
 * Saturation ranges for different modes
 * Professional: Lower saturation for enterprise/B2B SaaS
 * Creative: Higher saturation for consumer/creative apps
 */
export const SATURATION_RANGES = {
  professional: {
    light: {
      primary: { min: 50, max: 65 },
      secondary: { min: 45, max: 60 },
      accent: { min: 55, max: 70 },
      muted: { min: 8, max: 12 },
    },
    dark: {
      primary: { min: 55, max: 70 },
      secondary: { min: 50, max: 65 },
      accent: { min: 60, max: 75 },
      muted: { min: 10, max: 15 },
    },
  },
  creative: {
    light: {
      primary: { min: 70, max: 85 },
      secondary: { min: 65, max: 80 },
      accent: { min: 75, max: 90 },
      muted: { min: 15, max: 25 },
    },
    dark: {
      primary: { min: 75, max: 90 },
      secondary: { min: 70, max: 85 },
      accent: { min: 80, max: 95 },
      muted: { min: 18, max: 28 },
    },
  },
} as const;

/**
 * Parse HSL string to HSL object
 * @example parseHSL("240 10% 3.9%") => { h: 240, s: 10, l: 3.9 }
 */
export function parseHSL(hslString: string): HSL {
  const parts = hslString.trim().split(/\s+/);
  return {
    h: parseFloat(parts[0]),
    s: parseFloat(parts[1].replace("%", "")),
    l: parseFloat(parts[2].replace("%", "")),
  };
}

/**
 * Format HSL object to string (without units)
 * @example formatHSL({ h: 240, s: 10, l: 3.9 }) => "240 10% 3.9%"
 */
export function formatHSL(hsl: HSL): string {
  return `${hsl.h} ${hsl.s}% ${hsl.l}%`;
}

/**
 * Calculate relative luminance for WCAG contrast ratio
 * Based on: https://www.w3.org/TR/WCAG20-TECHS/G17.html
 */
export function getRelativeLuminance(hsl: HSL): number {
  // Convert HSL to RGB first
  const { r, g, b } = hslToRgb(hsl);

  // Convert to sRGB
  const rsRGB = r / 255;
  const gsRGB = g / 255;
  const bsRGB = b / 255;

  // Apply gamma correction
  const rLinear = rsRGB <= 0.03928 ? rsRGB / 12.92 : Math.pow((rsRGB + 0.055) / 1.055, 2.4);
  const gLinear = gsRGB <= 0.03928 ? gsRGB / 12.92 : Math.pow((gsRGB + 0.055) / 1.055, 2.4);
  const bLinear = bsRGB <= 0.03928 ? bsRGB / 12.92 : Math.pow((bsRGB + 0.055) / 1.055, 2.4);

  // Calculate relative luminance
  return 0.2126 * rLinear + 0.7152 * gLinear + 0.0722 * bLinear;
}

/**
 * Calculate contrast ratio between two colors
 * WCAG AA requires 4.5:1 for normal text, 3:1 for large text
 */
export function getContrastRatio(color1: HSL, color2: HSL): number {
  const l1 = getRelativeLuminance(color1);
  const l2 = getRelativeLuminance(color2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * RGB color representation
 */
export interface RGB {
  r: number; // Red: 0-255
  g: number; // Green: 0-255
  b: number; // Blue: 0-255
}

/**
 * Convert HSL to RGB
 */
export function hslToRgb(hsl: HSL): RGB {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  let r, g, b;

  if (s === 0) {
    r = g = b = l; // Achromatic
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  };
}

/**
 * Convert RGB to HSL
 */
export function rgbToHsl(rgb: RGB): HSL {
  // Normalize RGB values to 0-1
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    // Calculate saturation
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);

    // Calculate hue
    switch (max) {
      case r:
        h = ((g - b) / delta + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / delta + 2) / 6;
        break;
      case b:
        h = ((r - g) / delta + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

/**
 * Convert Hex color to RGB
 * @example hexToRgb("#3B82F6") => { r: 59, g: 130, b: 246 }
 * @example hexToRgb("3B82F6") => { r: 59, g: 130, b: 246 }
 */
export function hexToRgb(hex: string): RGB {
  // Remove # if present
  const clean = hex.replace(/^#/, '');

  // Parse hex values
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);

  return { r, g, b };
}

/**
 * Convert RGB to Hex color
 * @example rgbToHex({ r: 59, g: 130, b: 246 }) => "#3B82F6"
 */
export function rgbToHex(rgb: RGB): string {
  const toHex = (n: number) => {
    const hex = Math.round(Math.max(0, Math.min(255, n))).toString(16);
    return hex.padStart(2, '0');
  };

  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`.toUpperCase();
}

/**
 * Convert Hex color to HSL string
 * @example hexToHsl("#3B82F6") => "217 91% 60%"
 */
export function hexToHsl(hex: string): string {
  const rgb = hexToRgb(hex);
  const hsl = rgbToHsl(rgb);
  return formatHSL(hsl);
}

/**
 * Convert HSL string to Hex color
 * @example hslToHex("217 91% 60%") => "#3B82F6"
 */
export function hslToHex(hslString: string): string {
  const hsl = parseHSL(hslString);
  const rgb = hslToRgb(hsl);
  return rgbToHex(rgb);
}

/**
 * Adjust lightness to meet WCAG AA contrast ratio (4.5:1)
 * against a background color
 */
export function ensureContrast(
  foreground: HSL,
  background: HSL,
  targetRatio: number = 4.5
): HSL {
  let adjusted = { ...foreground };
  let contrast = getContrastRatio(adjusted, background);

  // If contrast is already sufficient, return as-is
  if (contrast >= targetRatio) {
    return adjusted;
  }

  // Determine if we need to lighten or darken
  const bgLuminance = getRelativeLuminance(background);
  const shouldLighten = bgLuminance < 0.5;

  // Binary search for optimal lightness
  let minL = shouldLighten ? adjusted.l : 0;
  let maxL = shouldLighten ? 100 : adjusted.l;

  for (let i = 0; i < 20; i++) {
    adjusted.l = (minL + maxL) / 2;
    contrast = getContrastRatio(adjusted, background);

    if (Math.abs(contrast - targetRatio) < 0.1) {
      break;
    }

    if (contrast < targetRatio) {
      if (shouldLighten) {
        minL = adjusted.l;
      } else {
        maxL = adjusted.l;
      }
    } else {
      if (shouldLighten) {
        maxL = adjusted.l;
      } else {
        minL = adjusted.l;
      }
    }
  }

  return adjusted;
}

/**
 * Generate a random hue (0-360)
 */
export function randomHue(): number {
  return Math.floor(Math.random() * 360);
}

/**
 * Apply style transformation to theme colors
 *
 * UX/UI Design Best Practices for Vibrant vs Muted:
 *
 * MUTED (Professional/Subtle):
 * - Lower saturation across all interactive elements (buttons, badges)
 * - Softer contrast for calm, professional appearance
 * - Backgrounds stay very light with minimal color
 * - Better for data-heavy apps, dashboards, enterprise software
 *
 * VIBRANT (Bold/Energetic):
 * - Higher saturation for interactive elements (primary, secondary, accent)
 * - Stronger visual hierarchy with punchy colors
 * - Tinted backgrounds for immersive experience
 * - Better for creative apps, consumer products, marketing sites
 *
 * Transforms: Primary, Secondary, Accent, Muted backgrounds
 * Preserves: Text colors, borders (accessibility)
 */
export function applyStyleToColors(
  colors: ThemeColors,
  mode: "light" | "dark",
  style: "vibrant" | "muted"
): ThemeColors {
  const transformed = { ...colors };

  if (style === "vibrant") {
    // VIBRANT: Boost saturation for interactive elements (works in light AND dark mode)

    // Primary: +12-15% saturation for punch
    const primaryHsl = parseHSL(colors.primary);
    primaryHsl.s = Math.min(primaryHsl.s + 15, 95);
    transformed.primary = formatHSL(primaryHsl);

    // Secondary: +12-15% saturation
    const secondaryHsl = parseHSL(colors.secondary);
    secondaryHsl.s = Math.min(secondaryHsl.s + 15, 95);
    transformed.secondary = formatHSL(secondaryHsl);

    // Accent: +12-15% saturation
    const accentHsl = parseHSL(colors.accent);
    accentHsl.s = Math.min(accentHsl.s + 15, 95);
    transformed.accent = formatHSL(accentHsl);

    // Muted: More colorful backgrounds
    const mutedHsl = parseHSL(colors.muted);
    if (mode === "light") {
      mutedHsl.s = Math.min(mutedHsl.s * 2.5, 35);
      mutedHsl.l = Math.max(mutedHsl.l - 3, 92);
    } else {
      // Dark mode: boost saturation more noticeably
      mutedHsl.s = Math.min(mutedHsl.s * 2, 30);
    }
    transformed.muted = formatHSL(mutedHsl);

    // Card: Slight tint for immersion
    const cardHsl = parseHSL(colors.card);
    if (mode === "light") {
      cardHsl.s = Math.min(cardHsl.s * 2, 8);
      cardHsl.l = 99;
    } else {
      // Dark mode: more colorful cards
      cardHsl.s = Math.min(cardHsl.s * 2, 20);
    }
    transformed.card = formatHSL(cardHsl);

  } else {
    // MUTED: Reduce saturation for professional look (works in light AND dark mode)

    // Primary: -10-12% saturation for subtlety
    const primaryHsl = parseHSL(colors.primary);
    primaryHsl.s = Math.max(primaryHsl.s - 12, 40);
    transformed.primary = formatHSL(primaryHsl);

    // Secondary: -10-12% saturation
    const secondaryHsl = parseHSL(colors.secondary);
    secondaryHsl.s = Math.max(secondaryHsl.s - 12, 40);
    transformed.secondary = formatHSL(secondaryHsl);

    // Accent: -10-12% saturation
    const accentHsl = parseHSL(colors.accent);
    accentHsl.s = Math.max(accentHsl.s - 12, 40);
    transformed.accent = formatHSL(accentHsl);

    // Muted: Very subtle tint (keep low saturation)
    const mutedHsl = parseHSL(colors.muted);
    mutedHsl.s = Math.max(mutedHsl.s * 0.5, 8);
    transformed.muted = formatHSL(mutedHsl);
  }

  return transformed;
}

/**
 * Generate harmonious color palette using professional color theory
 *
 * Schemes:
 * - Monochromatic: Single hue with tints/shades (60-30-10 rule)
 * - Analogous: Colors next to each other (±30°) - subtle, harmonious
 * - Complementary: Colors opposite on wheel (180°) - bold contrast
 * - Split-Complementary: Base + two adjacent to complement (150°, 210°) - balanced
 * - Triadic: Three colors evenly spaced (120°) - vibrant, balanced
 * - Tetradic: Four colors forming rectangle (60°, 180°, 240°) - complex, rich
 */
export function generateHarmoniousColors(
  baseHue: number,
  scheme: ColorScheme = "analogous"
): number[] {
  const normalize = (h: number) => ((h % 360) + 360) % 360;

  switch (scheme) {
    case "monochromatic":
      // Single hue - variations through saturation/lightness only
      return [baseHue, baseHue, baseHue];

    case "analogous":
      // Adjacent colors - subtle harmony
      return [
        baseHue,
        normalize(baseHue + 30),
        normalize(baseHue - 30),
      ];

    case "complementary":
      // Opposite colors - strong contrast
      return [
        baseHue,
        normalize(baseHue + 180),
        normalize(baseHue + 90), // Midpoint for accent
      ];

    case "split-complementary":
      // Base + two adjacent to complement - balanced contrast
      return [
        baseHue,
        normalize(baseHue + 150),
        normalize(baseHue + 210),
      ];

    case "triadic":
      // Three evenly spaced - vibrant balance
      return [
        baseHue,
        normalize(baseHue + 120),
        normalize(baseHue + 240),
      ];

    case "tetradic":
      // Rectangle on color wheel - complex palette
      return [
        baseHue,
        normalize(baseHue + 60),
        normalize(baseHue + 180),
        normalize(baseHue + 240),
      ];

    default:
      return [baseHue];
  }
}

/**
 * Get random saturation value within mode-specific range
 */
function getRandomSaturation(
  mode: "light" | "dark",
  saturationMode: SaturationMode,
  colorType: "primary" | "secondary" | "accent" | "muted"
): number {
  const range = SATURATION_RANGES[saturationMode][mode][colorType];
  return range.min + Math.random() * (range.max - range.min);
}

/**
 * Apply background mode transformation to theme colors
 *
 * Neutral Background:
 * - Light: Pure white (0 0% 100%) or subtle gray (0 0% 98%)
 * - Dark: Readable dark gray (240 10% 12%) - WCAG AA compliant
 * - Cards/popovers: Slight tint for depth
 *
 * Colored Background:
 * - Light: Tinted with theme hue, low saturation (hue 20% 95%)
 * - Dark: Tinted with theme hue, subtle (hue 15% 14%)
 * - Cards/popovers: Stronger theme tint
 */
export function applyBackgroundMode(
  colors: ThemeColors,
  mode: "light" | "dark",
  backgroundMode: "neutral" | "colored",
  themeHue: number
): ThemeColors {
  const transformed = { ...colors };

  if (backgroundMode === "neutral") {
    // Neutral backgrounds: No color tint
    if (mode === "light") {
      transformed.background = "0 0% 100%"; // Pure white
      transformed.card = "0 0% 98%"; // Slight gray for depth
      transformed.popover = "0 0% 98%";
    } else {
      // Dark mode: Lighter than before for better readability (12% instead of 4%)
      transformed.background = "240 10% 12%"; // Readable dark gray
      transformed.card = "240 10% 14%"; // Slightly lighter for cards
      transformed.popover = "240 10% 14%";
    }
  } else {
    // Colored backgrounds: Subtle theme tint
    if (mode === "light") {
      transformed.background = `${themeHue} 20% 95%`; // Light, subtly tinted
      transformed.card = `${themeHue} 15% 98%`; // Even lighter for cards
      transformed.popover = `${themeHue} 15% 98%`;
    } else {
      // Dark mode: Subtle tint, but still readable (14% instead of 4%)
      transformed.background = `${themeHue} 15% 14%`; // Darker but readable
      transformed.card = `${themeHue} 12% 16%`; // Slightly lighter
      transformed.popover = `${themeHue} 12% 16%`;
    }
  }

  return transformed;
}

/**
 * Generate sidebar colors from primary/muted colors
 * Sidebar should be slightly darker/lighter than background
 */
export function generateSidebarColors(
  background: HSL,
  foreground: HSL,
  muted: HSL,
  mutedForeground: HSL,
  primary: HSL,
  primaryForeground: HSL,
  mode: "light" | "dark"
): {
  sidebar: string;
  sidebarForeground: string;
  sidebarPrimary: string;
  sidebarPrimaryForeground: string;
  sidebarAccent: string;
  sidebarAccentForeground: string;
  sidebarBorder: string;
  sidebarRing: string;
} {
  // Sidebar background: slightly darker/lighter than background
  const sidebarBg = mode === "light"
    ? { ...background, l: Math.max(background.l - 4, 0) }
    : { ...background, l: Math.min(background.l + 5, 100) };

  return {
    sidebar: formatHSL(sidebarBg),
    sidebarForeground: formatHSL(foreground),
    sidebarPrimary: formatHSL(primary),
    sidebarPrimaryForeground: formatHSL(primaryForeground),
    sidebarAccent: formatHSL(muted),
    sidebarAccentForeground: formatHSL(mutedForeground),
    sidebarBorder: formatHSL(mode === "light"
      ? { ...background, l: Math.max(background.l - 10, 0) }
      : { ...background, l: Math.min(background.l + 10, 100) }
    ),
    sidebarRing: formatHSL(primary),
  };
}

/**
 * Generate a random theme with professional color schemes
 *
 * Algorithm:
 * 1. Pick random base hue (or use provided)
 * 2. Select color scheme (monochromatic, analogous, etc.)
 * 3. Generate 3+ harmonious colors using color theory
 * 4. Apply SaaS-optimized saturation levels (professional/creative mode)
 * 5. Create light mode with proper contrast
 * 6. Create dark mode with inverted luminance
 * 7. Validate WCAG AA contrast (4.5:1)
 * 8. Apply style transformation (vibrant/muted)
 * 9. Apply background mode (neutral/colored)
 *
 * @param name - Theme name
 * @param style - Visual style (vibrant/muted)
 * @param backgroundMode - Background style (neutral/colored)
 * @param colorScheme - Color harmony scheme (default: random)
 * @param saturationMode - Saturation intensity (professional/creative)
 */
export function generateRandomTheme(
  name: string = "custom",
  style: "vibrant" | "muted" = "muted",
  backgroundMode: "neutral" | "colored" = "neutral",
  colorScheme?: ColorScheme,
  saturationMode: SaturationMode = "professional"
): Theme {
  // Pick random base hue
  const baseHue = randomHue();

  // Select color scheme (random if not specified)
  const schemes: ColorScheme[] = [
    "monochromatic",
    "analogous",
    "complementary",
    "split-complementary",
    "triadic",
    "tetradic"
  ];
  const selectedScheme = colorScheme || schemes[Math.floor(Math.random() * schemes.length)];

  // Generate harmonious hues for multi-color palette
  const hues = generateHarmoniousColors(baseHue, selectedScheme);
  const primaryHue = hues[0];
  const secondaryHue = hues[1] || ((primaryHue + 180) % 360);
  const accentHue = hues[2] || ((primaryHue + 120) % 360);

  // Generate saturation values using mode-specific ranges
  const primarySatLight = getRandomSaturation("light", saturationMode, "primary");
  const secondarySatLight = getRandomSaturation("light", saturationMode, "secondary");
  const accentSatLight = getRandomSaturation("light", saturationMode, "accent");
  const mutedSatLight = getRandomSaturation("light", saturationMode, "muted");

  const primarySatDark = getRandomSaturation("dark", saturationMode, "primary");
  const secondarySatDark = getRandomSaturation("dark", saturationMode, "secondary");
  const accentSatDark = getRandomSaturation("dark", saturationMode, "accent");
  const mutedSatDark = getRandomSaturation("dark", saturationMode, "muted");

  // Light mode colors with optimized saturation
  const lightBackground: HSL = { h: primaryHue, s: 5, l: 100 };
  const lightForeground: HSL = { h: primaryHue, s: 10, l: 3.9 };

  // Primary: Main brand color with professional saturation
  const lightPrimary: HSL = { h: primaryHue, s: primarySatLight, l: 50 };
  const lightPrimaryForeground: HSL = ensureContrast(
    { h: primaryHue, s: 5, l: 98 },
    lightPrimary,
    4.5
  );

  // Secondary: Distinct color with optimized saturation
  const lightSecondary: HSL = { h: secondaryHue, s: secondarySatLight, l: 55 };
  const lightSecondaryForeground: HSL = ensureContrast(
    { h: secondaryHue, s: 5, l: 98 },
    lightSecondary,
    4.5
  );

  // Muted: Subtly tinted background with low saturation
  const lightMuted: HSL = { h: primaryHue, s: mutedSatLight, l: 96 };
  const lightMutedForeground: HSL = ensureContrast(
    { h: primaryHue, s: 15, l: 45 },
    lightMuted,
    4.5
  );

  // Accent: Third color for highlights with optimal saturation
  const lightAccent: HSL = { h: accentHue, s: accentSatLight, l: 58 };
  const lightAccentForeground: HSL = ensureContrast(
    { h: accentHue, s: 5, l: 98 },
    lightAccent,
    4.5
  );

  const lightBorder: HSL = { h: primaryHue, s: 15, l: 90 };

  // Dark mode colors with optimized saturation (inverted luminance)
  const darkBackground: HSL = { h: primaryHue, s: 15, l: 4 };
  const darkForeground: HSL = { h: primaryHue, s: 5, l: 98 };

  // Primary: Slightly lighter in dark mode for better visibility
  const darkPrimary: HSL = { h: primaryHue, s: primarySatDark, l: 58 };
  const darkPrimaryForeground: HSL = ensureContrast(
    { h: primaryHue, s: 10, l: 10 },
    darkPrimary,
    4.5
  );

  // Secondary: Distinct color, slightly lighter with optimized saturation
  const darkSecondary: HSL = { h: secondaryHue, s: secondarySatDark, l: 62 };
  const darkSecondaryForeground: HSL = ensureContrast(
    { h: secondaryHue, s: 10, l: 10 },
    darkSecondary,
    4.5
  );

  // Muted: Subtly tinted dark backgrounds
  const darkMuted: HSL = { h: primaryHue, s: mutedSatDark, l: 16 };
  const darkMutedForeground: HSL = ensureContrast(
    { h: primaryHue, s: 10, l: 65 },
    darkMuted,
    4.5
  );

  // Accent: Third color for highlights
  const darkAccent: HSL = { h: accentHue, s: accentSatDark, l: 64 };
  const darkAccentForeground: HSL = ensureContrast(
    { h: accentHue, s: 5, l: 98 },
    darkAccent,
    4.5
  );

  const darkBorder: HSL = { h: primaryHue, s: 12, l: 16 };

  // Destructive color (always red-ish)
  const destructiveHue = 0;
  const lightDestructive: HSL = { h: destructiveHue, s: 84, l: 60 };
  const darkDestructive: HSL = { h: destructiveHue, s: 63, l: 50 }; // Lighter for dark mode

  // Build base light colors (muted)
  const baseLightColors: ThemeColors = {
      background: formatHSL(lightBackground),
      foreground: formatHSL(lightForeground),
      card: formatHSL(lightBackground),
      cardForeground: formatHSL(lightForeground),
      popover: formatHSL(lightBackground),
      popoverForeground: formatHSL(lightForeground),
      primary: formatHSL(lightPrimary),
      primaryForeground: formatHSL(lightPrimaryForeground),
      secondary: formatHSL(lightSecondary),
      secondaryForeground: formatHSL(lightSecondaryForeground),
      muted: formatHSL(lightMuted),
      mutedForeground: formatHSL(lightMutedForeground),
      accent: formatHSL(lightAccent),
      accentForeground: formatHSL(lightAccentForeground),
      destructive: formatHSL(lightDestructive),
      destructiveForeground: formatHSL(lightPrimaryForeground),
      border: formatHSL(lightBorder),
      input: formatHSL(lightBorder),
      ring: formatHSL(lightPrimary),
    };

  // Build base dark colors
  const baseDarkColors: ThemeColors = {
      background: `${primaryHue} 15% 12%`, // Lighter than old 4% - WCAG AA compliant
      foreground: formatHSL(darkForeground),
      card: `${primaryHue} 15% 14%`, // Slightly lighter for depth
      cardForeground: formatHSL(darkForeground),
      popover: `${primaryHue} 15% 14%`,
      popoverForeground: formatHSL(darkForeground),
      primary: formatHSL(darkPrimary),
      primaryForeground: formatHSL(darkPrimaryForeground),
      secondary: formatHSL(darkSecondary),
      secondaryForeground: formatHSL(darkSecondaryForeground),
      muted: formatHSL(darkMuted),
      mutedForeground: formatHSL(darkMutedForeground),
      accent: formatHSL(darkAccent),
      accentForeground: formatHSL(darkAccentForeground),
      destructive: formatHSL(darkDestructive),
      destructiveForeground: formatHSL(darkForeground),
      border: formatHSL(darkBorder),
      input: formatHSL(darkBorder),
      ring: formatHSL(darkPrimary),
    };

  // Apply style transformation to BOTH light and dark colors
  const styledLightColors = applyStyleToColors(baseLightColors, "light", style);
  const styledDarkColors = applyStyleToColors(baseDarkColors, "dark", style);

  // Apply background mode transformation
  const finalLightColors = applyBackgroundMode(styledLightColors, "light", backgroundMode, primaryHue);
  const finalDarkColors = applyBackgroundMode(styledDarkColors, "dark", backgroundMode, primaryHue);

  // Generate sidebar colors for both modes
  const sidebarLight = generateSidebarColors(
    lightBackground, lightForeground, lightMuted, lightMutedForeground,
    lightPrimary, lightPrimaryForeground, "light"
  );

  const sidebarDark = generateSidebarColors(
    darkBackground, darkForeground, darkMuted, darkMutedForeground,
    darkPrimary, darkPrimaryForeground, "dark"
  );

  return {
    name,
    label: `Custom ${selectedScheme.charAt(0).toUpperCase() + selectedScheme.slice(1)}`,
    style,
    backgroundMode,
    colorScheme: selectedScheme,
    saturationMode,
    light: {
      ...finalLightColors,
      ...sidebarLight,
    },
    dark: {
      ...finalDarkColors,
      ...sidebarDark,
    },
  };
}

/**
 * Apply theme colors to CSS custom properties
 */
export function applyTheme(colors: ThemeColors, mode: "light" | "dark", customVars?: Record<string, string>): void {
  const root = document.documentElement;

  // Remove existing mode class
  root.classList.remove("light", "dark");
  root.classList.add(mode);

  // Apply color tokens
  Object.entries(colors).forEach(([key, value]) => {
    // Convert camelCase to kebab-case (e.g., primaryForeground -> primary-foreground)
    const cssVar = key.replace(/([A-Z])/g, "-$1").toLowerCase();
    root.style.setProperty(`--${cssVar}`, value);
  });

  // Apply custom variables if provided
  if (customVars) {
    Object.entries(customVars).forEach(([key, value]) => {
      root.style.setProperty(`--${key}`, value);
    });
  }
}

/**
 * Export theme as Tailwind CSS config format
 */
export function exportAsTailwindConfig(theme: Theme, mode: "light" | "dark"): string {
  const colors = mode === "light" ? theme.light : theme.dark;

  const configLines = Object.entries(colors).map(([key, value]) => {
    const cssVar = key.replace(/([A-Z])/g, "-$1").toLowerCase();
    return `        ${cssVar}: "hsl(${value})",`;
  });

  return `// Tailwind CSS theme configuration for ${theme.label} (${mode} mode)
// Add this to your tailwind.config.js

module.exports = {
  theme: {
    extend: {
      colors: {
${configLines.join("\n")}
      },
    },
  },
};`;
}
