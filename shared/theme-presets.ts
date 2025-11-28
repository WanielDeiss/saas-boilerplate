/**
 * Theme Presets Library
 *
 * 12 preset color themes based on shadcn/ui color system.
 * Each theme includes light and dark mode configurations with semantic color tokens.
 *
 * Color format: HSL (Hue, Saturation, Lightness)
 * - Values stored without units (e.g., "240 10% 3.9%" not "hsl(240, 10%, 3.9%)")
 * - Applied via CSS custom properties
 */

export interface ThemeColors {
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  border: string;
  input: string;
  ring: string;
  // Add sidebar-specific colors
  sidebar?: string;
  sidebarForeground?: string;
  sidebarPrimary?: string;
  sidebarPrimaryForeground?: string;
  sidebarAccent?: string;
  sidebarAccentForeground?: string;
  sidebarBorder?: string;
  sidebarRing?: string;
}

export interface Theme {
  name: string;
  label: string;
  style?: "vibrant" | "muted";
  backgroundMode?: "neutral" | "colored";
  colorScheme?: "monochromatic" | "analogous" | "complementary" | "split-complementary" | "triadic" | "tetradic";
  saturationMode?: "professional" | "creative";
  light: ThemeColors;
  dark: ThemeColors;
  customVariables?: {
    light?: Record<string, string>;
    dark?: Record<string, string>;
  };
}

/**
 * Zinc - Cool gray with blue undertones (default)
 * Scheme: Monochromatic with subtle blue-gray undertones
 * Use Case: Enterprise SaaS, Financial Apps, B2B Tools
 */
export const zincTheme: Theme = {
  name: "zinc",
  label: "Zinc",
  style: "muted",
  backgroundMode: "neutral",
  colorScheme: "monochromatic",
  saturationMode: "professional",
  light: {
    background: "0 0% 100%",
    foreground: "240 10% 3.9%",
    card: "0 0% 100%",
    cardForeground: "240 10% 3.9%",
    popover: "0 0% 100%",
    popoverForeground: "240 10% 3.9%",
    primary: "240 5.9% 10%",
    primaryForeground: "0 0% 98%",
    secondary: "240 4.8% 95.9%",
    secondaryForeground: "240 5.9% 10%",
    muted: "240 4.8% 95.9%",
    mutedForeground: "240 3.8% 46.1%",
    accent: "240 4.8% 95.9%",
    accentForeground: "240 5.9% 10%",
    destructive: "0 84.2% 60.2%",
    destructiveForeground: "0 0% 98%",
    border: "240 5.9% 90%",
    input: "240 5.9% 90%",
    ring: "240 5.9% 10%",
    // Add sidebar colors
    sidebar: "240 4.8% 95.9%",
    sidebarForeground: "240 5.3% 26.1%",
    sidebarPrimary: "240 5.9% 10%",
    sidebarPrimaryForeground: "210 40% 98%",
    sidebarAccent: "240 4.8% 92%",
    sidebarAccentForeground: "240 5.9% 10%",
    sidebarBorder: "240 5.9% 90%",
    sidebarRing: "240 5.9% 10%",
  },
  dark: {
    background: "240 10% 3.9%",
    foreground: "0 0% 98%",
    card: "240 10% 3.9%",
    cardForeground: "0 0% 98%",
    popover: "240 10% 3.9%",
    popoverForeground: "0 0% 98%",
    primary: "0 0% 98%",
    primaryForeground: "240 5.9% 10%",
    secondary: "240 3.7% 15.9%",
    secondaryForeground: "0 0% 98%",
    muted: "240 3.7% 15.9%",
    mutedForeground: "240 5% 64.9%",
    accent: "240 3.7% 15.9%",
    accentForeground: "0 0% 98%",
    destructive: "0 62.8% 30.6%",
    destructiveForeground: "0 0% 98%",
    border: "240 3.7% 15.9%",
    input: "240 3.7% 15.9%",
    ring: "240 4.9% 83.9%",
    // Add sidebar colors
    sidebar: "240 3.7% 15.9%",
    sidebarForeground: "240 4.8% 95.9%",
    sidebarPrimary: "0 0% 98%",
    sidebarPrimaryForeground: "222 47% 11%",
    sidebarAccent: "240 3.7% 15.9%",
    sidebarAccentForeground: "240 4.8% 95.9%",
    sidebarBorder: "240 3.7% 15.9%",
    sidebarRing: "0 0% 98%",
  },
};

/**
 * Cyan - Fresh cyan/teal primary
 * Scheme: Triadic (Cyan + Purple + Pink for creative energy)
 * Use Case: Creative SaaS, Design Tools, Social Apps
 */
export const cyanTheme: Theme = {
  name: "cyan",
  label: "Cyan",
  style: "vibrant",
  backgroundMode: "neutral",
  colorScheme: "complementary",
  saturationMode: "professional",
  light: {
    background: "0 0% 100%",
    foreground: "240 10% 3.9%",
    card: "0 0% 100%",
    cardForeground: "240 10% 3.9%",
    popover: "0 0% 100%",
    popoverForeground: "240 10% 3.9%",
    primary: "189 65% 43%",
    primaryForeground: "0 0% 100%",
    secondary: "268 60% 58%",
    secondaryForeground: "0 0% 100%",
    muted: "189 30% 96%",
    mutedForeground: "189 15% 45%",
    accent: "338 78% 60%",
    accentForeground: "0 0% 100%",
    destructive: "0 84.2% 60.2%",
    destructiveForeground: "0 0% 98%",
    border: "189 20% 90%",
    input: "189 20% 90%",
    ring: "189 65% 43%",
    // Add sidebar colors
    sidebar: "189 30% 96%",
    sidebarForeground: "189 15% 26%",
    sidebarPrimary: "189 65% 43%",
    sidebarPrimaryForeground: "0 0% 100%",
    sidebarAccent: "189 30% 92%",
    sidebarAccentForeground: "189 15% 10%",
    sidebarBorder: "189 20% 90%",
    sidebarRing: "189 65% 43%",
  },
  dark: {
    background: "240 10% 3.9%",
    foreground: "0 0% 98%",
    card: "240 10% 3.9%",
    cardForeground: "0 0% 98%",
    popover: "240 10% 3.9%",
    popoverForeground: "0 0% 98%",
    primary: "189 65% 55%",
    primaryForeground: "240 10% 10%",
    secondary: "268 60% 65%",
    secondaryForeground: "240 10% 10%",
    muted: "189 20% 15%",
    mutedForeground: "189 10% 65%",
    accent: "338 78% 65%",
    accentForeground: "0 0% 98%",
    destructive: "0 62.8% 30.6%",
    destructiveForeground: "0 0% 98%",
    border: "240 3.7% 15.9%",
    input: "240 3.7% 15.9%",
    ring: "189 65% 55%",
    // Add sidebar colors
    sidebar: "189 20% 15%",
    sidebarForeground: "189 10% 95%",
    sidebarPrimary: "189 65% 55%",
    sidebarPrimaryForeground: "240 10% 10%",
    sidebarAccent: "189 20% 15%",
    sidebarAccentForeground: "189 10% 95%",
    sidebarBorder: "189 15% 15%",
    sidebarRing: "189 65% 55%",
  },
};

/**
 * Stone - Warm gray with brown undertones
 * Scheme: Monochromatic with warm earth tones
 * Use Case: Editorial, Blogs, Content-focused Apps
 */
export const stoneTheme: Theme = {
  name: "stone",
  label: "Stone",
  style: "muted",
  backgroundMode: "neutral",
  colorScheme: "monochromatic",
  saturationMode: "professional",
  light: {
    background: "0 0% 100%",
    foreground: "20 14.3% 4.1%",
    card: "0 0% 100%",
    cardForeground: "20 14.3% 4.1%",
    popover: "0 0% 100%",
    popoverForeground: "20 14.3% 4.1%",
    primary: "24 9.8% 10%",
    primaryForeground: "60 9.1% 97.8%",
    secondary: "60 4.8% 95.9%",
    secondaryForeground: "24 9.8% 10%",
    muted: "60 4.8% 95.9%",
    mutedForeground: "25 5.3% 44.7%",
    accent: "60 4.8% 95.9%",
    accentForeground: "24 9.8% 10%",
    destructive: "0 84.2% 60.2%",
    destructiveForeground: "60 9.1% 97.8%",
    border: "20 5.9% 90%",
    input: "20 5.9% 90%",
    ring: "20 14.3% 4.1%",
    // Add sidebar colors
    sidebar: "60 4.8% 95.9%",
    sidebarForeground: "25 5.3% 26%",
    sidebarPrimary: "24 9.8% 10%",
    sidebarPrimaryForeground: "60 9.1% 97.8%",
    sidebarAccent: "60 4.8% 92%",
    sidebarAccentForeground: "24 9.8% 10%",
    sidebarBorder: "20 5.9% 90%",
    sidebarRing: "24 9.8% 10%",
  },
  dark: {
    background: "20 14.3% 4.1%",
    foreground: "60 9.1% 97.8%",
    card: "20 14.3% 4.1%",
    cardForeground: "60 9.1% 97.8%",
    popover: "20 14.3% 4.1%",
    popoverForeground: "60 9.1% 97.8%",
    primary: "60 9.1% 97.8%",
    primaryForeground: "24 9.8% 10%",
    secondary: "12 6.5% 15.1%",
    secondaryForeground: "60 9.1% 97.8%",
    muted: "12 6.5% 15.1%",
    mutedForeground: "24 5.4% 63.9%",
    accent: "12 6.5% 15.1%",
    accentForeground: "60 9.1% 97.8%",
    destructive: "0 62.8% 30.6%",
    destructiveForeground: "60 9.1% 97.8%",
    border: "12 6.5% 15.1%",
    input: "12 6.5% 15.1%",
    ring: "24 5.7% 82.9%",
    // Add sidebar colors
    sidebar: "12 6.5% 15.1%",
    sidebarForeground: "24 5.4% 95%",
    sidebarPrimary: "60 9.1% 97.8%",
    sidebarPrimaryForeground: "24 9.8% 10%",
    sidebarAccent: "12 6.5% 15.1%",
    sidebarAccentForeground: "60 9.1% 97.8%",
    sidebarBorder: "12 6.5% 15.1%",
    sidebarRing: "60 9.1% 97.8%",
  },
};

/**
 * Pink - Vibrant pink/magenta primary
 * Scheme: Triadic (Pink + Purple + Cyan for creative energy)
 * Use Case: Fashion, Beauty, Lifestyle Apps
 */
export const pinkTheme: Theme = {
  name: "pink",
  label: "Pink",
  style: "vibrant",
  backgroundMode: "neutral",
  colorScheme: "analogous",
  saturationMode: "creative",
  light: {
    background: "0 0% 100%",
    foreground: "240 10% 3.9%",
    card: "0 0% 100%",
    cardForeground: "240 10% 3.9%",
    popover: "0 0% 100%",
    popoverForeground: "240 10% 3.9%",
    primary: "330 81% 60%",
    primaryForeground: "0 0% 100%",
    secondary: "262 83% 58%",
    secondaryForeground: "0 0% 100%",
    muted: "330 25% 96%",
    mutedForeground: "330 15% 45%",
    accent: "189 85% 55%",
    accentForeground: "0 0% 100%",
    destructive: "0 84.2% 60.2%",
    destructiveForeground: "0 0% 98%",
    border: "330 20% 90%",
    input: "330 20% 90%",
    ring: "330 81% 60%",
    // Add sidebar colors
    sidebar: "330 25% 96%",
    sidebarForeground: "330 15% 26%",
    sidebarPrimary: "330 81% 60%",
    sidebarPrimaryForeground: "0 0% 100%",
    sidebarAccent: "330 25% 92%",
    sidebarAccentForeground: "330 15% 10%",
    sidebarBorder: "330 20% 90%",
    sidebarRing: "330 81% 60%",
  },
  dark: {
    background: "240 10% 3.9%",
    foreground: "0 0% 98%",
    card: "240 10% 3.9%",
    cardForeground: "0 0% 98%",
    popover: "240 10% 3.9%",
    popoverForeground: "0 0% 98%",
    primary: "330 81% 65%",
    primaryForeground: "240 10% 10%",
    secondary: "262 83% 65%",
    secondaryForeground: "240 10% 10%",
    muted: "330 20% 15%",
    mutedForeground: "330 10% 65%",
    accent: "189 85% 60%",
    accentForeground: "0 0% 98%",
    destructive: "0 62.8% 30.6%",
    destructiveForeground: "0 0% 98%",
    border: "240 3.7% 15.9%",
    input: "240 3.7% 15.9%",
    ring: "330 81% 65%",
    // Add sidebar colors
    sidebar: "330 20% 15%",
    sidebarForeground: "330 10% 95%",
    sidebarPrimary: "330 81% 65%",
    sidebarPrimaryForeground: "240 10% 10%",
    sidebarAccent: "330 20% 15%",
    sidebarAccentForeground: "330 10% 95%",
    sidebarBorder: "330 15% 15%",
    sidebarRing: "330 81% 65%",
  },
};

/**
 * Indigo - Deep indigo/purple primary
 * Scheme: Triadic (Indigo + Cyan + Pink for balanced harmony)
 * Use Case: Education, Learning, Tech Apps
 */
export const indigoTheme: Theme = {
  name: "indigo",
  label: "Indigo",
  style: "vibrant",
  backgroundMode: "neutral",
  colorScheme: "analogous",
  saturationMode: "professional",
  light: {
    background: "0 0% 100%",
    foreground: "240 10% 3.9%",
    card: "0 0% 100%",
    cardForeground: "240 10% 3.9%",
    popover: "0 0% 100%",
    popoverForeground: "240 10% 3.9%",
    primary: "239 65% 67%",
    primaryForeground: "0 0% 100%",
    secondary: "189 65% 55%",
    secondaryForeground: "0 0% 100%",
    muted: "239 25% 96%",
    mutedForeground: "239 15% 45%",
    accent: "330 81% 65%",
    accentForeground: "0 0% 100%",
    destructive: "0 84.2% 60.2%",
    destructiveForeground: "0 0% 98%",
    border: "239 20% 90%",
    input: "239 20% 90%",
    ring: "239 65% 67%",
    // Add sidebar colors
    sidebar: "239 25% 96%",
    sidebarForeground: "239 15% 26%",
    sidebarPrimary: "239 65% 67%",
    sidebarPrimaryForeground: "0 0% 100%",
    sidebarAccent: "239 25% 92%",
    sidebarAccentForeground: "239 15% 10%",
    sidebarBorder: "239 20% 90%",
    sidebarRing: "239 65% 67%",
  },
  dark: {
    background: "240 10% 3.9%",
    foreground: "0 0% 98%",
    card: "240 10% 3.9%",
    cardForeground: "0 0% 98%",
    popover: "240 10% 3.9%",
    popoverForeground: "0 0% 98%",
    primary: "239 65% 70%",
    primaryForeground: "240 10% 10%",
    secondary: "189 65% 60%",
    secondaryForeground: "240 10% 10%",
    muted: "239 20% 15%",
    mutedForeground: "239 10% 65%",
    accent: "330 81% 68%",
    accentForeground: "0 0% 98%",
    destructive: "0 62.8% 30.6%",
    destructiveForeground: "0 0% 98%",
    border: "240 3.7% 15.9%",
    input: "240 3.7% 15.9%",
    ring: "239 65% 70%",
    // Add sidebar colors
    sidebar: "239 20% 15%",
    sidebarForeground: "239 10% 95%",
    sidebarPrimary: "239 65% 70%",
    sidebarPrimaryForeground: "240 10% 10%",
    sidebarAccent: "239 20% 15%",
    sidebarAccentForeground: "239 10% 95%",
    sidebarBorder: "239 15% 15%",
    sidebarRing: "239 65% 70%",
  },
};

/**
 * Blue - Cool blue primary with purple secondary and cyan accent
 * Scheme: Analogous (Blue 221° + adjacent colors)
 * Use Case: Tech SaaS, Analytics, Data Dashboards
 */
export const blueTheme: Theme = {
  name: "blue",
  label: "Blue",
  style: "muted",
  backgroundMode: "neutral",
  colorScheme: "analogous",
  saturationMode: "professional",
  light: {
    background: "0 0% 100%",
    foreground: "222.2 84% 4.9%",
    card: "0 0% 100%",
    cardForeground: "222.2 84% 4.9%",
    popover: "0 0% 100%",
    popoverForeground: "222.2 84% 4.9%",
    primary: "221.2 60% 53%",
    primaryForeground: "0 0% 100%",
    secondary: "270 60% 60%",
    secondaryForeground: "0 0% 100%",
    muted: "221 25% 96%",
    mutedForeground: "221 15% 46%",
    accent: "189 65% 50%",
    accentForeground: "0 0% 100%",
    destructive: "0 84.2% 60.2%",
    destructiveForeground: "210 40% 98%",
    border: "221 20% 90%",
    input: "221 20% 90%",
    ring: "221.2 60% 53%",
    // Add sidebar colors
    sidebar: "221 25% 96%",
    sidebarForeground: "221 15% 26%",
    sidebarPrimary: "221.2 60% 53%",
    sidebarPrimaryForeground: "0 0% 100%",
    sidebarAccent: "221 25% 92%",
    sidebarAccentForeground: "221 15% 10%",
    sidebarBorder: "221 20% 90%",
    sidebarRing: "221.2 60% 53%",
  },
  dark: {
    background: "222.2 84% 4.9%",
    foreground: "210 40% 98%",
    card: "222.2 84% 4.9%",
    cardForeground: "210 40% 98%",
    popover: "222.2 84% 4.9%",
    popoverForeground: "210 40% 98%",
    primary: "217.2 70% 60%",
    primaryForeground: "222.2 47% 11%",
    secondary: "270 65% 65%",
    secondaryForeground: "222.2 47% 11%",
    muted: "221 20% 16%",
    mutedForeground: "221 10% 65%",
    accent: "189 65% 55%",
    accentForeground: "0 0% 98%",
    destructive: "0 62.8% 30.6%",
    destructiveForeground: "210 40% 98%",
    border: "221 15% 16%",
    input: "221 15% 16%",
    ring: "224.3 60% 48%",
    // Add sidebar colors
    sidebar: "221 20% 16%",
    sidebarForeground: "221 10% 95%",
    sidebarPrimary: "217.2 70% 60%",
    sidebarPrimaryForeground: "222.2 47% 11%",
    sidebarAccent: "221 20% 16%",
    sidebarAccentForeground: "221 10% 95%",
    sidebarBorder: "221 15% 16%",
    sidebarRing: "217.2 70% 60%",
  },
};

/**
 * Green - Fresh green primary with blue secondary and yellow accent
 * Scheme: Analogous (Green + adjacent colors for natural harmony)
 * Use Case: Health, Environment, Sustainability Apps
 */
export const greenTheme: Theme = {
  name: "green",
  label: "Green",
  style: "muted",
  backgroundMode: "neutral",
  colorScheme: "analogous",
  saturationMode: "professional",
  light: {
    background: "0 0% 100%",
    foreground: "240 10% 3.9%",
    card: "0 0% 100%",
    cardForeground: "240 10% 3.9%",
    popover: "0 0% 100%",
    popoverForeground: "240 10% 3.9%",
    primary: "142 65% 40%",
    primaryForeground: "0 0% 100%",
    secondary: "200 65% 50%",
    secondaryForeground: "0 0% 100%",
    muted: "142 25% 96%",
    mutedForeground: "142 15% 46%",
    accent: "48 70% 55%",
    accentForeground: "0 0% 10%",
    destructive: "0 84.2% 60.2%",
    destructiveForeground: "0 0% 98%",
    border: "142 20% 90%",
    input: "142 20% 90%",
    ring: "142 65% 40%",
    // Add sidebar colors
    sidebar: "142 25% 96%",
    sidebarForeground: "142 15% 26%",
    sidebarPrimary: "142 65% 40%",
    sidebarPrimaryForeground: "0 0% 100%",
    sidebarAccent: "142 25% 92%",
    sidebarAccentForeground: "142 15% 10%",
    sidebarBorder: "142 20% 90%",
    sidebarRing: "142 65% 40%",
  },
  dark: {
    background: "20 14.3% 4.1%",
    foreground: "0 0% 95%",
    card: "24 9.8% 10%",
    cardForeground: "0 0% 95%",
    popover: "0 0% 9%",
    popoverForeground: "0 0% 95%",
    primary: "142 65% 50%",
    primaryForeground: "144 80% 10%",
    secondary: "200 65% 58%",
    secondaryForeground: "144 80% 10%",
    muted: "142 20% 15%",
    mutedForeground: "142 10% 65%",
    accent: "48 70% 60%",
    accentForeground: "0 0% 10%",
    destructive: "0 62.8% 30.6%",
    destructiveForeground: "0 85.7% 97.3%",
    border: "142 15% 15%",
    input: "142 15% 15%",
    ring: "142 65% 40%",
    // Add sidebar colors
    sidebar: "142 20% 15%",
    sidebarForeground: "142 10% 95%",
    sidebarPrimary: "142 65% 50%",
    sidebarPrimaryForeground: "144 80% 10%",
    sidebarAccent: "142 20% 15%",
    sidebarAccentForeground: "142 10% 95%",
    sidebarBorder: "142 15% 15%",
    sidebarRing: "142 65% 50%",
  },
};

/**
 * Red - Bold red primary with orange secondary and pink accent
 * Scheme: Analogous (Red + warm adjacent colors for energetic feel)
 * Use Case: Emergency, Alerts, High-energy Apps
 */
export const redTheme: Theme = {
  name: "red",
  label: "Red",
  style: "vibrant",
  backgroundMode: "neutral",
  colorScheme: "analogous",
  saturationMode: "professional",
  light: {
    background: "0 0% 100%",
    foreground: "0 0% 3.9%",
    card: "0 0% 100%",
    cardForeground: "0 0% 3.9%",
    popover: "0 0% 100%",
    popoverForeground: "0 0% 3.9%",
    primary: "0 60% 51%",
    primaryForeground: "0 0% 100%",
    secondary: "25 65% 55%",
    secondaryForeground: "0 0% 100%",
    muted: "0 25% 96%",
    mutedForeground: "0 15% 45%",
    accent: "340 65% 60%",
    accentForeground: "0 0% 100%",
    destructive: "0 84.2% 60.2%",
    destructiveForeground: "0 0% 98%",
    border: "0 20% 90%",
    input: "0 20% 90%",
    ring: "0 60% 51%",
    // Add sidebar colors
    sidebar: "0 25% 96%",
    sidebarForeground: "0 15% 26%",
    sidebarPrimary: "0 60% 51%",
    sidebarPrimaryForeground: "0 0% 100%",
    sidebarAccent: "0 25% 92%",
    sidebarAccentForeground: "0 15% 10%",
    sidebarBorder: "0 20% 90%",
    sidebarRing: "0 60% 51%",
  },
  dark: {
    background: "0 0% 3.9%",
    foreground: "0 0% 98%",
    card: "0 0% 3.9%",
    cardForeground: "0 0% 98%",
    popover: "0 0% 3.9%",
    popoverForeground: "0 0% 98%",
    primary: "0 60% 58%",
    primaryForeground: "0 0% 10%",
    secondary: "25 65% 60%",
    secondaryForeground: "0 0% 10%",
    muted: "0 20% 15%",
    mutedForeground: "0 10% 64%",
    accent: "340 65% 65%",
    accentForeground: "0 0% 98%",
    destructive: "0 62.8% 30.6%",
    destructiveForeground: "0 0% 98%",
    border: "0 15% 15%",
    input: "0 15% 15%",
    ring: "0 60% 58%",
    // Add sidebar colors
    sidebar: "0 20% 15%",
    sidebarForeground: "0 10% 95%",
    sidebarPrimary: "0 60% 58%",
    sidebarPrimaryForeground: "0 0% 10%",
    sidebarAccent: "0 20% 15%",
    sidebarAccentForeground: "0 10% 95%",
    sidebarBorder: "0 15% 15%",
    sidebarRing: "0 60% 58%",
  },
};

/**
 * Rose - Soft pink-red primary with purple secondary and coral accent
 * Scheme: Analogous (Rose + purple/coral for romantic harmony)
 * Use Case: Wedding, Romance, Lifestyle Apps
 */
export const roseTheme: Theme = {
  name: "rose",
  label: "Rose",
  style: "muted",
  backgroundMode: "neutral",
  colorScheme: "analogous",
  saturationMode: "professional",
  light: {
    background: "0 0% 100%",
    foreground: "240 10% 3.9%",
    card: "0 0% 100%",
    cardForeground: "240 10% 3.9%",
    popover: "0 0% 100%",
    popoverForeground: "240 10% 3.9%",
    primary: "347 65% 50%",
    primaryForeground: "0 0% 100%",
    secondary: "280 65% 58%",
    secondaryForeground: "0 0% 100%",
    muted: "347 25% 96%",
    mutedForeground: "347 15% 46%",
    accent: "12 70% 60%",
    accentForeground: "0 0% 100%",
    destructive: "0 84.2% 60.2%",
    destructiveForeground: "0 0% 98%",
    border: "347 20% 90%",
    input: "347 20% 90%",
    ring: "347 65% 50%",
    // Add sidebar colors
    sidebar: "347 25% 96%",
    sidebarForeground: "347 15% 26%",
    sidebarPrimary: "347 65% 50%",
    sidebarPrimaryForeground: "0 0% 100%",
    sidebarAccent: "347 25% 92%",
    sidebarAccentForeground: "347 15% 10%",
    sidebarBorder: "347 20% 90%",
    sidebarRing: "347 65% 50%",
  },
  dark: {
    background: "20 14.3% 4.1%",
    foreground: "0 0% 95%",
    card: "24 9.8% 10%",
    cardForeground: "0 0% 95%",
    popover: "0 0% 9%",
    popoverForeground: "0 0% 95%",
    primary: "347 65% 58%",
    primaryForeground: "355 100% 10%",
    secondary: "280 65% 65%",
    secondaryForeground: "355 100% 10%",
    muted: "347 20% 15%",
    mutedForeground: "347 10% 65%",
    accent: "12 70% 65%",
    accentForeground: "0 0% 98%",
    destructive: "0 62.8% 30.6%",
    destructiveForeground: "0 85.7% 97.3%",
    border: "347 15% 15%",
    input: "347 15% 15%",
    ring: "347 65% 58%",
    // Add sidebar colors
    sidebar: "347 20% 15%",
    sidebarForeground: "347 10% 95%",
    sidebarPrimary: "347 65% 58%",
    sidebarPrimaryForeground: "355 100% 10%",
    sidebarAccent: "347 20% 15%",
    sidebarAccentForeground: "347 10% 95%",
    sidebarBorder: "347 15% 15%",
    sidebarRing: "347 65% 58%",
  },
};

/**
 * Orange - Warm orange primary with red secondary and yellow accent
 * Scheme: Analogous (Orange + warm adjacent colors for energetic warmth)
 * Use Case: Food, Entertainment, Energy Apps
 */
export const orangeTheme: Theme = {
  name: "orange",
  label: "Orange",
  style: "vibrant",
  backgroundMode: "neutral",
  colorScheme: "analogous",
  saturationMode: "professional",
  light: {
    background: "0 0% 100%",
    foreground: "20 14.3% 4.1%",
    card: "0 0% 100%",
    cardForeground: "20 14.3% 4.1%",
    popover: "0 0% 100%",
    popoverForeground: "20 14.3% 4.1%",
    primary: "25 62% 53%",
    primaryForeground: "0 0% 100%",
    secondary: "0 65% 55%",
    secondaryForeground: "0 0% 100%",
    muted: "25 30% 96%",
    mutedForeground: "25 15% 45%",
    accent: "48 70% 56%",
    accentForeground: "0 0% 10%",
    destructive: "0 84.2% 60.2%",
    destructiveForeground: "60 9.1% 97.8%",
    border: "25 20% 90%",
    input: "25 20% 90%",
    ring: "25 62% 53%",
    // Add sidebar colors
    sidebar: "25 30% 96%",
    sidebarForeground: "25 15% 26%",
    sidebarPrimary: "25 62% 53%",
    sidebarPrimaryForeground: "0 0% 100%",
    sidebarAccent: "25 30% 92%",
    sidebarAccentForeground: "25 15% 10%",
    sidebarBorder: "25 20% 90%",
    sidebarRing: "25 62% 53%",
  },
  dark: {
    background: "20 14.3% 4.1%",
    foreground: "60 9.1% 97.8%",
    card: "20 14.3% 4.1%",
    cardForeground: "60 9.1% 97.8%",
    popover: "20 14.3% 4.1%",
    popoverForeground: "60 9.1% 97.8%",
    primary: "20 65% 56%",
    primaryForeground: "20 14% 10%",
    secondary: "0 65% 60%",
    secondaryForeground: "20 14% 10%",
    muted: "25 20% 15%",
    mutedForeground: "25 10% 64%",
    accent: "48 70% 60%",
    accentForeground: "0 0% 10%",
    destructive: "0 62.8% 30.6%",
    destructiveForeground: "60 9.1% 97.8%",
    border: "25 15% 15%",
    input: "25 15% 15%",
    ring: "20 65% 56%",
    // Add sidebar colors
    sidebar: "25 20% 15%",
    sidebarForeground: "25 10% 95%",
    sidebarPrimary: "20 65% 56%",
    sidebarPrimaryForeground: "20 14% 10%",
    sidebarAccent: "25 20% 15%",
    sidebarAccentForeground: "25 10% 95%",
    sidebarBorder: "25 15% 15%",
    sidebarRing: "20 65% 56%",
  },
};

/**
 * Yellow - Bright yellow primary with orange secondary and green accent
 * Scheme: Analogous (Yellow + warm/cool adjacent colors)
 * Use Case: Optimism, Energy, Creativity Apps
 */
export const yellowTheme: Theme = {
  name: "yellow",
  label: "Yellow",
  style: "vibrant",
  backgroundMode: "neutral",
  colorScheme: "analogous",
  saturationMode: "professional",
  light: {
    background: "0 0% 100%",
    foreground: "20 14.3% 4.1%",
    card: "0 0% 100%",
    cardForeground: "20 14.3% 4.1%",
    popover: "0 0% 100%",
    popoverForeground: "20 14.3% 4.1%",
    primary: "48 62% 53%",
    primaryForeground: "26 83% 14%",
    secondary: "25 70% 55%",
    secondaryForeground: "0 0% 100%",
    muted: "48 30% 96%",
    mutedForeground: "48 15% 45%",
    accent: "142 65% 45%",
    accentForeground: "0 0% 100%",
    destructive: "0 84.2% 60.2%",
    destructiveForeground: "60 9.1% 97.8%",
    border: "48 20% 90%",
    input: "48 20% 90%",
    ring: "48 62% 53%",
    // Add sidebar colors
    sidebar: "48 30% 96%",
    sidebarForeground: "48 15% 26%",
    sidebarPrimary: "48 62% 53%",
    sidebarPrimaryForeground: "26 83% 14%",
    sidebarAccent: "48 30% 92%",
    sidebarAccentForeground: "48 15% 10%",
    sidebarBorder: "48 20% 90%",
    sidebarRing: "48 62% 53%",
  },
  dark: {
    background: "20 14.3% 4.1%",
    foreground: "60 9.1% 97.8%",
    card: "20 14.3% 4.1%",
    cardForeground: "60 9.1% 97.8%",
    popover: "20 14.3% 4.1%",
    popoverForeground: "60 9.1% 97.8%",
    primary: "48 65% 58%",
    primaryForeground: "26 83% 14%",
    secondary: "25 70% 60%",
    secondaryForeground: "26 83% 14%",
    muted: "48 20% 15%",
    mutedForeground: "48 10% 64%",
    accent: "142 65% 52%",
    accentForeground: "26 83% 14%",
    destructive: "0 62.8% 30.6%",
    destructiveForeground: "60 9.1% 97.8%",
    border: "48 15% 15%",
    input: "48 15% 15%",
    ring: "48 65% 58%",
    // Add sidebar colors
    sidebar: "48 20% 15%",
    sidebarForeground: "48 10% 95%",
    sidebarPrimary: "48 65% 58%",
    sidebarPrimaryForeground: "26 83% 14%",
    sidebarAccent: "48 20% 15%",
    sidebarAccentForeground: "48 10% 95%",
    sidebarBorder: "48 15% 15%",
    sidebarRing: "48 65% 58%",
  },
};

/**
 * Violet - Deep purple primary with blue secondary and pink accent
 * Scheme: Analogous (Violet + adjacent purple/blue for mystical harmony)
 * Use Case: Luxury, Premium, Spiritual Apps
 */
export const violetTheme: Theme = {
  name: "violet",
  label: "Violet",
  style: "muted",
  backgroundMode: "neutral",
  colorScheme: "analogous",
  saturationMode: "professional",
  light: {
    background: "0 0% 100%",
    foreground: "224 71.4% 4.1%",
    card: "0 0% 100%",
    cardForeground: "224 71.4% 4.1%",
    popover: "0 0% 100%",
    popoverForeground: "224 71.4% 4.1%",
    primary: "262 65% 58%",
    primaryForeground: "0 0% 100%",
    secondary: "220 65% 55%",
    secondaryForeground: "0 0% 100%",
    muted: "262 25% 96%",
    mutedForeground: "262 15% 46%",
    accent: "330 65% 60%",
    accentForeground: "0 0% 100%",
    destructive: "0 84.2% 60.2%",
    destructiveForeground: "210 20% 98%",
    border: "262 20% 91%",
    input: "262 20% 91%",
    ring: "262 65% 58%",
    // Add sidebar colors
    sidebar: "262 25% 96%",
    sidebarForeground: "262 15% 26%",
    sidebarPrimary: "262 65% 58%",
    sidebarPrimaryForeground: "0 0% 100%",
    sidebarAccent: "262 25% 92%",
    sidebarAccentForeground: "262 15% 10%",
    sidebarBorder: "262 20% 91%",
    sidebarRing: "262 65% 58%",
  },
  dark: {
    background: "224 71.4% 4.1%",
    foreground: "210 20% 98%",
    card: "224 71.4% 4.1%",
    cardForeground: "210 20% 98%",
    popover: "224 71.4% 4.1%",
    popoverForeground: "210 20% 98%",
    primary: "263 65% 62%",
    primaryForeground: "224 71% 10%",
    secondary: "220 65% 60%",
    secondaryForeground: "224 71% 10%",
    muted: "262 20% 17%",
    mutedForeground: "262 10% 65%",
    accent: "330 65% 65%",
    accentForeground: "0 0% 98%",
    destructive: "0 62.8% 30.6%",
    destructiveForeground: "210 20% 98%",
    border: "262 15% 17%",
    input: "262 15% 17%",
    ring: "263 65% 62%",
    // Add sidebar colors
    sidebar: "262 20% 17%",
    sidebarForeground: "262 10% 95%",
    sidebarPrimary: "263 65% 62%",
    sidebarPrimaryForeground: "224 71% 10%",
    sidebarAccent: "262 20% 17%",
    sidebarAccentForeground: "262 10% 95%",
    sidebarBorder: "262 15% 17%",
    sidebarRing: "263 65% 62%",
  },
};

/**
 * Teal - Balanced teal/turquoise primary
 * Scheme: Complementary (Teal + Coral for balanced contrast)
 * Use Case: Modern SaaS, Communication, Collaboration Apps
 */
export const tealTheme: Theme = {
  name: "teal",
  label: "Teal",
  style: "muted",
  backgroundMode: "neutral",
  colorScheme: "complementary",
  saturationMode: "professional",
  light: {
    background: "0 0% 100%",
    foreground: "240 10% 3.9%",
    card: "0 0% 100%",
    cardForeground: "240 10% 3.9%",
    popover: "0 0% 100%",
    popoverForeground: "240 10% 3.9%",
    primary: "173 65% 40%",
    primaryForeground: "0 0% 100%",
    secondary: "43 70% 56%",
    secondaryForeground: "0 0% 100%",
    muted: "173 25% 96%",
    mutedForeground: "173 15% 45%",
    accent: "340 70% 62%",
    accentForeground: "0 0% 100%",
    destructive: "0 84.2% 60.2%",
    destructiveForeground: "0 0% 98%",
    border: "173 20% 90%",
    input: "173 20% 90%",
    ring: "173 65% 40%",
    // Add sidebar colors
    sidebar: "173 25% 96%",
    sidebarForeground: "173 15% 26%",
    sidebarPrimary: "173 65% 40%",
    sidebarPrimaryForeground: "0 0% 100%",
    sidebarAccent: "173 25% 92%",
    sidebarAccentForeground: "173 15% 10%",
    sidebarBorder: "173 20% 90%",
    sidebarRing: "173 65% 40%",
  },
  dark: {
    background: "240 10% 3.9%",
    foreground: "0 0% 98%",
    card: "240 10% 3.9%",
    cardForeground: "0 0% 98%",
    popover: "240 10% 3.9%",
    popoverForeground: "0 0% 98%",
    primary: "173 65% 50%",
    primaryForeground: "240 10% 10%",
    secondary: "43 70% 60%",
    secondaryForeground: "240 10% 10%",
    muted: "173 20% 15%",
    mutedForeground: "173 10% 65%",
    accent: "340 70% 65%",
    accentForeground: "0 0% 98%",
    destructive: "0 62.8% 30.6%",
    destructiveForeground: "0 0% 98%",
    border: "240 3.7% 15.9%",
    input: "240 3.7% 15.9%",
    ring: "173 65% 50%",
    // Add sidebar colors
    sidebar: "173 20% 15%",
    sidebarForeground: "173 10% 95%",
    sidebarPrimary: "173 65% 50%",
    sidebarPrimaryForeground: "240 10% 10%",
    sidebarAccent: "173 20% 15%",
    sidebarAccentForeground: "173 10% 95%",
    sidebarBorder: "173 15% 15%",
    sidebarRing: "173 65% 50%",
  },
};

/**
 * All available preset themes
 */
export const presetThemes: Theme[] = [
  zincTheme,
  stoneTheme,
  cyanTheme,
  pinkTheme,
  indigoTheme,
  tealTheme,
  blueTheme,
  greenTheme,
  redTheme,
  roseTheme,
  orangeTheme,
  yellowTheme,
  violetTheme,
];

/**
 * Get a preset theme by name
 */
export function getPresetTheme(name: string): Theme | undefined {
  return presetThemes.find((theme) => theme.name === name);
}

/**
 * Get the default theme (Zinc)
 */
export function getDefaultTheme(): Theme {
  return zincTheme;
}
