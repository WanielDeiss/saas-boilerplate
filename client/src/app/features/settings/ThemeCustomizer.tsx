/**
 * Theme Customizer - Admin Page
 *
 * Allows admins to customize and manage the app's color theme.
 * Features:
 * - 12 preset themes
 * - Random theme generation with harmonious colors
 * - Live preview
 * - Theme history browsing
 * - Export themes
 * - User dark/light toggle control
 */

import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Shuffle, Save, History, Download, Eye, Check, Palette } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { useToast } from "@/shared/hooks/use-toast";
import { useAuth } from "@/shared/hooks/use-auth";
import { Switch } from "@/shared/components/ui/switch";
import { Label } from "@/shared/components/ui/label";
import { Badge } from "@/shared/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import type { Theme } from "@shared/theme-presets";
import { applyStyleToColors, applyBackgroundMode, type ColorScheme, type SaturationMode } from "@shared/theme-utils";
import {
  useThemeSettings,
  usePresetThemes,
  usePresetTheme,
  useGenerateTheme,
  useApplyTheme,
  useThemeHistory,
  useRestoreTheme,
  useUpdateThemeUserToggle,
  exportTheme,
} from "./use-theme-settings";
import { ThemeVariableEditor } from "./ThemeVariableEditor";

export function ThemeCustomizer() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { user } = useAuth();
  const [previewTheme, setPreviewTheme] = useState<Theme | null>(null);
  const [previewMode, setPreviewMode] = useState<"light" | "dark">("light");
  const [styleMode, setStyleMode] = useState<"vibrant" | "muted">("muted");
  const [backgroundMode, setBackgroundMode] = useState<"neutral" | "colored">("neutral");
  const [selectedPreset, setSelectedPreset] = useState<string>("");
  const [colorScheme, setColorScheme] = useState<ColorScheme | undefined>(undefined);
  const [saturationMode, setSaturationMode] = useState<SaturationMode>("professional");

  // API hooks
  const { data: currentSettings, isLoading: isLoadingSettings } = useThemeSettings();
  const { data: presetThemes, isLoading: isLoadingPresets } = usePresetThemes();
  const generateTheme = useGenerateTheme();
  const applyThemeMutation = useApplyTheme();
  const restoreTheme = useRestoreTheme();
  const updateUserToggle = useUpdateThemeUserToggle();

  // Check if user is admin
  const isAdmin = user?.role === "admin";

  // Only load theme history for admins (limit 10)
  const { data: themeHistory, isLoading: isLoadingHistory } = useThemeHistory(10, isAdmin);

  // Load preset theme when selected
  const { data: presetThemeData } = usePresetTheme(selectedPreset);

  // Store original theme to restore later
  const originalThemeRef = useRef<{ colors: any; mode: string; customVariables?: Record<string, string> } | null>(null);

  // Apply preview theme to entire page
  useEffect(() => {
    if (!previewTheme) return;

    // Save original theme on first preview
    if (!originalThemeRef.current && currentSettings?.theme) {
      const root = document.documentElement;
      const currentMode = root.classList.contains("dark") ? "dark" : "light";
      const currentColors = currentMode === "dark" ? currentSettings.theme.dark : currentSettings.theme.light;

      originalThemeRef.current = {
        colors: currentColors,
        mode: currentMode,
        customVariables: currentSettings.theme.customVariables?.[currentMode]
      };
    }

    // Apply preview theme to page
    const colors = previewMode === "light" ? previewTheme.light : previewTheme.dark;
    const customVars = previewTheme.customVariables?.[previewMode];
    applyThemeToPage(colors, previewMode, customVars);

    // Cleanup: restore original theme when component unmounts
    return () => {
      if (originalThemeRef.current) {
        applyThemeToPage(
          originalThemeRef.current.colors,
          originalThemeRef.current.mode as "light" | "dark",
          originalThemeRef.current.customVariables
        );
      }
    };
  }, [previewTheme, previewMode]);

  // Store the base theme (without transformations) for presets
  const baseThemeRef = useRef<Theme | null>(null);
  const isRandomThemeRef = useRef<boolean>(false);

  // Initialize preview theme with current theme on load
  useEffect(() => {
    if (currentSettings?.theme && !previewTheme) {
      setPreviewTheme(currentSettings.theme);
      baseThemeRef.current = currentSettings.theme;
      isRandomThemeRef.current = false;

      // Set initial style and background mode from current theme
      if (currentSettings.theme.style) {
        setStyleMode(currentSettings.theme.style);
      }
      if (currentSettings.theme.backgroundMode) {
        setBackgroundMode(currentSettings.theme.backgroundMode);
      }
    }
  }, [currentSettings]);

  // Load preset theme when selected
  useEffect(() => {
    if (presetThemeData?.theme) {
      baseThemeRef.current = presetThemeData.theme;
      isRandomThemeRef.current = false; // Mark as preset theme

      // Apply transformations immediately
      const primaryHsl = presetThemeData.theme.light.primary.match(/^(\d+)/);
      const themeHue = primaryHsl ? parseInt(primaryHsl[1]) : 240;

      const transformedTheme = {
        ...presetThemeData.theme,
        style: styleMode,
        backgroundMode: backgroundMode,
        light: applyBackgroundMode(
          applyStyleToColors(presetThemeData.theme.light, "light", styleMode),
          "light",
          backgroundMode,
          themeHue
        ),
        dark: applyBackgroundMode(
          applyStyleToColors(presetThemeData.theme.dark, "dark", styleMode),
          "dark",
          backgroundMode,
          themeHue
        ),
      };
      setPreviewTheme(transformedTheme);
    }
  }, [presetThemeData]);

  // Re-transform when style/background changes (ONLY for preset themes)
  useEffect(() => {
    // Skip if it's a random theme or no base theme available
    if (isRandomThemeRef.current || !baseThemeRef.current || !previewTheme) return;

    // Only transform preset themes (we have their base data)
    const primaryHsl = baseThemeRef.current.light.primary.match(/^(\d+)/);
    const themeHue = primaryHsl ? parseInt(primaryHsl[1]) : 240;

    const transformedTheme = {
      ...baseThemeRef.current,
      style: styleMode,
      backgroundMode: backgroundMode,
      light: applyBackgroundMode(
        applyStyleToColors(baseThemeRef.current.light, "light", styleMode),
        "light",
        backgroundMode,
        themeHue
      ),
      dark: applyBackgroundMode(
        applyStyleToColors(baseThemeRef.current.dark, "dark", styleMode),
        "dark",
        backgroundMode,
        themeHue
      ),
    };

    setPreviewTheme(transformedTheme);
  }, [styleMode, backgroundMode]);

  // Helper function to apply theme colors to entire page
  const applyThemeToPage = (colors: any, mode: "light" | "dark", customVars?: Record<string, string>) => {
    const root = document.documentElement;

    // Update mode class
    root.classList.remove("light", "dark");
    root.classList.add(mode);

    // Apply all color CSS variables
    Object.entries(colors).forEach(([key, value]) => {
      const cssVar = key.replace(/([A-Z])/g, "-$1").toLowerCase();
      root.style.setProperty(`--${cssVar}`, value as string);
    });

    // Apply custom variables if provided
    if (customVars) {
      Object.entries(customVars).forEach(([key, value]) => {
        root.style.setProperty(`--${key}`, value);
      });
    }
  };

  // Handle randomize
  const handleRandomize = async () => {
    try {
      const result = await generateTheme.mutateAsync({
        style: styleMode,
        backgroundMode: backgroundMode,
        colorScheme: colorScheme,
        saturationMode: saturationMode,
      });
      // Store the generated theme as base (it already has transformations applied)
      baseThemeRef.current = result.theme;
      isRandomThemeRef.current = true; // Mark as random (already transformed by backend)
      setPreviewTheme(result.theme);
      setSelectedPreset(""); // Clear preset selection
      toast({
        title: t("themeCustomizer.themeGenerated"),
        description: t("themeCustomizer.themeGeneratedDesc", { style: styleMode, background: backgroundMode }),
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: t("themeCustomizer.failedGenerate"),
        description: error instanceof Error ? error.message : "Unknown error",
      });
    }
  };

  // Handle apply theme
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
      console.log("Applying theme:", previewTheme);

      await applyThemeMutation.mutateAsync(previewTheme);

      // Clear original theme ref so it doesn't restore on unmount
      originalThemeRef.current = null;

      toast({
        title: t("themeCustomizer.applyTheme"),
        description: t("themeCustomizer.themeApplied", { theme: previewTheme.label }),
      });

      // Reload the page to apply the new theme
      window.location.reload();
    } catch (error) {
      console.error("Failed to apply theme:", error);
      console.error("Theme data:", previewTheme);

      let errorMessage = "Unknown error";

      if (error instanceof Error) {
        errorMessage = error.message;

        // If authentication error, show a more helpful message
        if (errorMessage.includes("not logged in") || errorMessage.includes("session has expired")) {
          toast({
            variant: "destructive",
            title: t("themeCustomizer.authRequired"),
            description: t("themeCustomizer.sessionExpired"),
            duration: 10000, // Show for 10 seconds
          });
          return;
        }
      } else if (typeof error === 'string') {
        errorMessage = error;
      }

      toast({
        variant: "destructive",
        title: t("themeCustomizer.failedApply"),
        description: errorMessage,
      });
    }
  };

  // Handle restore from history
  const handleRestore = async (historyId: string) => {
    try {
      const result = await restoreTheme.mutateAsync(historyId);
      setPreviewTheme(result.theme);
      toast({
        title: t("themeCustomizer.restore"),
        description: t("themeCustomizer.restore") + " " + t("themeCustomizer.applyTheme") + " " + t("common.save"),
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: t("themeCustomizer.failedRestore"),
        description: error instanceof Error ? error.message : "Unknown error",
      });
    }
  };

  // Handle user toggle
  const handleUserToggle = async (enabled: boolean) => {
    try {
      await updateUserToggle.mutateAsync(enabled);
      toast({
        title: t("themeCustomizer.settingUpdated"),
        description: enabled ? t("themeCustomizer.toggleEnabled") : t("themeCustomizer.toggleDisabled"),
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: t("themeCustomizer.failedUpdateSetting"),
        description: error instanceof Error ? error.message : "Unknown error",
      });
    }
  };

  // Handle export
  const handleExport = async (format: "tailwind" | "css" | "json", mode: "light" | "dark" | "both") => {
    try {
      await exportTheme(format, mode);
      toast({
        title: t("themeCustomizer.themeExported"),
        description: t("themeCustomizer.exportedAs", { format, mode }),
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: t("themeCustomizer.failedExport"),
        description: error instanceof Error ? error.message : "Unknown error",
      });
    }
  };

  // Handle theme changes from variable editor
  const handleThemeEdit = (updatedTheme: Theme) => {
    setPreviewTheme(updatedTheme);
    // Also update the base theme ref so transformations work correctly
    baseThemeRef.current = updatedTheme;
  };

  // Check if in production mode
  const isProduction = import.meta.env.PROD;

  // Hide theme customizer in production - theme is compiled at build time
  if (isProduction) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-8 max-w-md text-center">
          <Palette className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-xl font-semibold mb-2">Theme Customizer Disabled</h2>
          <p className="text-muted-foreground mb-4">
            Theme customization is disabled in production mode. Themes are compiled at build time for optimal performance.
          </p>
          <p className="text-sm text-muted-foreground">
            To change the theme: Update in development mode → Deploy new build
          </p>
        </Card>
      </div>
    );
  }

  // Check admin access
  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-8 max-w-md text-center">
          <Palette className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-xl font-semibold mb-2">{t("themeCustomizer.adminAccessRequired")}</h2>
          <p className="text-muted-foreground">
            {t("themeCustomizer.adminPrivileges")}
          </p>
        </Card>
      </div>
    );
  }

  if (isLoadingSettings || isLoadingPresets) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-muted-foreground">{t("themeCustomizer.loadingThemeSettings")}</div>
      </div>
    );
  }

  const currentTheme = currentSettings?.theme;
  const userToggleEnabled = currentSettings?.userToggleEnabled ?? false;

  return (
    <div className="container mx-auto py-8 px-4 max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t("themeCustomizer.title")}</h1>
            <p className="text-muted-foreground mt-2">
              {t("themeCustomizer.subtitle")}
            </p>
          </div>
          <Badge variant="default" className="text-sm">
            <Palette className="w-3 h-3 mr-1" />
            {t("themeCustomizer.adminOnly")}
          </Badge>
        </div>
      </div>

      {/* Current Theme Info */}
      <Card className="p-6 mb-6 bg-accent/50">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-lg mb-1">{t("themeCustomizer.currentActiveTheme")}</h3>
            <p className="text-sm text-muted-foreground">
              {currentTheme?.label || t("themeCustomizer.defaultTheme")}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Label htmlFor="user-toggle" className="text-sm">
                {t("themeCustomizer.allowUserToggle")}
              </Label>
              <Switch
                id="user-toggle"
                checked={userToggleEnabled}
                onCheckedChange={handleUserToggle}
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel - Theme Selection */}
        <div className="lg:col-span-1 space-y-6">
          {/* Randomize Button */}
          <Card className="p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Shuffle className="w-4 h-4" />
              {t("themeCustomizer.randomTheme")}
            </h3>

            {/* Color Scheme Selection */}
            <div className="space-y-2 mb-4">
              <Label htmlFor="color-scheme" className="text-sm font-medium">
                {t("themeCustomizer.colorScheme")}
              </Label>
              <Select
                value={colorScheme || "random"}
                onValueChange={(value: string) => setColorScheme(value === "random" ? undefined : value as ColorScheme)}
              >
                <SelectTrigger id="color-scheme">
                  <SelectValue placeholder={t("themeCustomizer.selectColorScheme")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="random">{t("themeCustomizer.randomScheme")}</SelectItem>
                  <SelectItem value="monochromatic">{t("themeCustomizer.monochromatic")}</SelectItem>
                  <SelectItem value="analogous">{t("themeCustomizer.analogous")}</SelectItem>
                  <SelectItem value="complementary">{t("themeCustomizer.complementary")}</SelectItem>
                  <SelectItem value="split-complementary">{t("themeCustomizer.splitComplementary")}</SelectItem>
                  <SelectItem value="triadic">{t("themeCustomizer.triadic")}</SelectItem>
                  <SelectItem value="tetradic">{t("themeCustomizer.tetradic")}</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {t("themeCustomizer.colorSchemeDescription")}
              </p>
            </div>

            {/* Saturation Mode */}
            <div className="space-y-2 mb-4">
              <Label className="text-sm font-medium">
                {t("themeCustomizer.saturationMode")}
              </Label>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={saturationMode === "professional" ? "default" : "outline"}
                  onClick={() => setSaturationMode("professional")}
                  className="flex-1"
                >
                  {t("themeCustomizer.professional")}
                </Button>
                <Button
                  size="sm"
                  variant={saturationMode === "creative" ? "default" : "outline"}
                  onClick={() => setSaturationMode("creative")}
                  className="flex-1"
                >
                  {t("themeCustomizer.creative")}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                {saturationMode === "professional"
                  ? t("themeCustomizer.professionalDesc")
                  : t("themeCustomizer.creativeDesc")}
              </p>
            </div>

            <Button
              onClick={handleRandomize}
              disabled={generateTheme.isPending}
              className="w-full"
              size="lg"
            >
              <Shuffle className="w-4 h-4 mr-2" />
              {generateTheme.isPending ? t("themeCustomizer.generating") : t("themeCustomizer.randomize")}
            </Button>
            <p className="text-xs text-muted-foreground mt-3">
              {t("themeCustomizer.randomThemeDesc")}
            </p>
          </Card>

          {/* Preset Themes */}
          <Card className="p-6">
            <h3 className="font-semibold mb-4">{t("themeCustomizer.presetThemes")}</h3>
            <div className="space-y-2">
              {presetThemes?.presets.map((preset) => (
                <Button
                  key={preset.name}
                  variant={selectedPreset === preset.name ? "default" : "outline"}
                  className="w-full justify-start"
                  onClick={() => setSelectedPreset(preset.name)}
                >
                  {selectedPreset === preset.name && (
                    <Check className="w-4 h-4 mr-2" />
                  )}
                  {preset.label}
                </Button>
              ))}
            </div>
          </Card>

          {/* Theme Actions */}
          {previewTheme && (
            <Card className="p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Save className="w-4 h-4" />
                {t("common.actions")}
              </h3>
              <div className="space-y-3">
                <Button
                  onClick={handleApplyTheme}
                  disabled={applyThemeMutation.isPending}
                  className="w-full"
                  variant="default"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {applyThemeMutation.isPending ? t("themeCustomizer.applying") : t("themeCustomizer.applyTheme")}
                </Button>

                <div className="pt-3 border-t">
                  <Label className="text-xs text-muted-foreground mb-2 block">
                    {t("themeCustomizer.exportTheme")}
                  </Label>
                  <div className="grid grid-cols-3 gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleExport("tailwind", "both")}
                    >
                      {t("themeCustomizer.tailwind")}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleExport("css", "both")}
                    >
                      {t("themeCustomizer.css")}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleExport("json", "both")}
                    >
                      {t("themeCustomizer.json")}
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Right Panel - Live Preview Info and History */}
        <div className="lg:col-span-2 space-y-6">
          {/* Live Preview Info */}
          <Card className="p-6 bg-primary/5 border-primary/20">
            <div className="flex items-start gap-3">
              <Eye className="w-5 h-5 text-primary mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-lg mb-2">
                  {previewTheme ? t("themeCustomizer.livePreview", { theme: previewTheme.label }) : t("themeCustomizer.themePreview")}
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {previewTheme
                    ? t("themeCustomizer.previewDescription")
                    : t("themeCustomizer.selectPreset")}
                </p>

                <div className="flex flex-wrap gap-3">
                  {/* Mode Toggle */}
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-medium">{t("themeCustomizer.mode")}</Label>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant={previewMode === "light" ? "default" : "outline"}
                        onClick={() => setPreviewMode("light")}
                      >
                        {t("themeCustomizer.light")}
                      </Button>
                      <Button
                        size="sm"
                        variant={previewMode === "dark" ? "default" : "outline"}
                        onClick={() => setPreviewMode("dark")}
                      >
                        {t("themeCustomizer.dark")}
                      </Button>
                    </div>
                  </div>

                  {/* Style Toggle */}
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-medium">{t("themeCustomizer.style")}</Label>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant={styleMode === "muted" ? "default" : "outline"}
                        onClick={() => setStyleMode("muted")}
                      >
                        {t("themeCustomizer.muted")}
                      </Button>
                      <Button
                        size="sm"
                        variant={styleMode === "vibrant" ? "default" : "outline"}
                        onClick={() => setStyleMode("vibrant")}
                      >
                        {t("themeCustomizer.vibrant")}
                      </Button>
                    </div>
                  </div>

                  {/* Background Mode Toggle */}
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-medium">{t("themeCustomizer.background")}</Label>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant={backgroundMode === "neutral" ? "default" : "outline"}
                        onClick={() => setBackgroundMode("neutral")}
                      >
                        {t("themeCustomizer.neutral")}
                      </Button>
                      <Button
                        size="sm"
                        variant={backgroundMode === "colored" ? "default" : "outline"}
                        onClick={() => setBackgroundMode("colored")}
                      >
                        {t("themeCustomizer.colored")}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Theme Variable Editor */}
          {previewTheme && (
            <ThemeVariableEditor
              theme={previewTheme}
              previewMode={previewMode}
              onThemeChange={handleThemeEdit}
            />
          )}

          {/* Theme History */}
          <Card className="p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <History className="w-4 h-4" />
              {t("themeCustomizer.themeHistory")}
            </h3>

            {isLoadingHistory ? (
              <div className="text-sm text-muted-foreground">{t("themeCustomizer.loadingHistory")}</div>
            ) : !themeHistory?.history.length ? (
              <div className="text-sm text-muted-foreground">{t("themeCustomizer.noHistoryYet")}</div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {themeHistory.history.map((entry) => {
                  const theme = entry.themeData as Theme;
                  return (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="font-medium text-sm">{theme.label || "Custom Theme"}</div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(entry.createdAt).toLocaleString()}
                          {entry.isActive && (
                            <Badge variant="default" className="ml-2 text-xs">
                              {t("common.active")}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRestore(entry.id)}
                        disabled={restoreTheme.isPending}
                      >
                        <History className="w-3 h-3 mr-1" />
                        {t("themeCustomizer.restore")}
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
