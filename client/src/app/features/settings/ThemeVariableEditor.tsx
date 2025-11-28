/**
 * Theme Variable Editor
 *
 * Allows admins to directly edit theme CSS variables for light/dark modes.
 * Supports editing all 19 standard ThemeColors properties and adding custom variables.
 * Uses Hex color format for user-friendly input, stores as HSL internally.
 */

import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Card } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Code2, Plus, Trash2, AlertCircle } from "lucide-react";
import type { Theme, ThemeColors } from "@shared/theme-presets";
import { hslToHex, hexToHsl } from "@shared/theme-utils";

interface ThemeVariableEditorProps {
  theme: Theme;
  previewMode: "light" | "dark";
  onThemeChange: (updatedTheme: Theme) => void;
}

/**
 * Validate Hex color format
 */
function isValidHex(hex: string): boolean {
  return /^#?[0-9A-Fa-f]{6}$/.test(hex);
}

/**
 * Safely convert HSL to Hex with error handling
 */
function safeHslToHex(hsl: string): string {
  try {
    return hslToHex(hsl);
  } catch {
    return "#000000"; // Fallback to black
  }
}

/**
 * Color Input Component - Color Picker + Hex Input
 */
interface ColorInputProps {
  value: string; // HSL string
  onChange: (hslValue: string) => void;
  placeholder?: string;
}

function ColorInput({ value, onChange, placeholder = "#3B82F6" }: ColorInputProps) {
  const { t } = useTranslation();
  const [hexInput, setHexInput] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Convert HSL to Hex for display
  const hexValue = useMemo(() => safeHslToHex(value), [value]);

  // Update hex input when external value changes
  useMemo(() => {
    setHexInput(hexValue);
    setError(null);
  }, [hexValue]);

  // Handle color picker change
  const handleColorPickerChange = (newHex: string) => {
    try {
      const hslValue = hexToHsl(newHex);
      setHexInput(newHex);
      setError(null);
      onChange(hslValue);
    } catch (err) {
      setError(t("themeVariableEditor.invalidColor"));
    }
  };

  // Handle text input change
  const handleHexInputChange = (inputValue: string) => {
    setHexInput(inputValue);

    // Auto-add # if missing
    const normalizedHex = inputValue.startsWith("#") ? inputValue : `#${inputValue}`;

    // Validate hex format
    if (!isValidHex(normalizedHex)) {
      setError(t("themeVariableEditor.invalidHex"));
      return;
    }

    try {
      const hslValue = hexToHsl(normalizedHex);
      setError(null);
      onChange(hslValue);
    } catch (err) {
      setError(t("themeVariableEditor.invalidColor"));
    }
  };

  return (
    <div className="flex items-center gap-3 flex-1">
      {/* Color Preview Swatch */}
      <div
        className="w-10 h-10 rounded border border-input flex-shrink-0"
        style={{ backgroundColor: hexValue }}
        title={t("themeVariableEditor.preview", { value: hexValue })}
      />

      {/* Native Color Picker */}
      <input
        type="color"
        value={hexValue}
        onChange={(e) => handleColorPickerChange(e.target.value)}
        className="w-12 h-10 cursor-pointer rounded border border-input flex-shrink-0"
        title={t("themeVariableEditor.clickToPick")}
      />

      {/* Hex Text Input */}
      <div className="flex-1 min-w-0">
        <Input
          value={hexInput}
          onChange={(e) => handleHexInputChange(e.target.value)}
          placeholder={placeholder}
          className={`font-mono text-sm ${error ? "border-destructive" : ""}`}
        />
        {error && (
          <div className="flex items-center gap-1 text-xs text-destructive mt-1">
            <AlertCircle className="w-3 h-3" />
            {error}
          </div>
        )}
      </div>
    </div>
  );
}

export function ThemeVariableEditor({
  theme,
  previewMode,
  onThemeChange
}: ThemeVariableEditorProps) {
  const { t } = useTranslation();
  const [editMode, setEditMode] = useState<"light" | "dark">(previewMode);
  const [newVarName, setNewVarName] = useState("");
  const [newVarValue, setNewVarValue] = useState("");

  // Get current colors based on edit mode
  const currentColors = editMode === "light" ? theme.light : theme.dark;
  const currentCustomVars = theme.customVariables?.[editMode] || {};

  // Handle standard variable change
  const handleVariableChange = (key: keyof ThemeColors, value: string) => {
    const updatedTheme = { ...theme };

    if (editMode === "light") {
      updatedTheme.light = { ...updatedTheme.light, [key]: value };
    } else {
      updatedTheme.dark = { ...updatedTheme.dark, [key]: value };
    }

    onThemeChange(updatedTheme);
  };

  // Handle custom variable change
  const handleCustomVariableChange = (oldKey: string, newKey: string, value: string) => {
    const updatedTheme = { ...theme };

    // Initialize customVariables if not exists
    if (!updatedTheme.customVariables) {
      updatedTheme.customVariables = {};
    }

    // Initialize mode-specific custom vars if not exists
    if (!updatedTheme.customVariables[editMode]) {
      updatedTheme.customVariables[editMode] = {};
    }

    // Remove old key if name changed
    if (oldKey !== newKey && updatedTheme.customVariables[editMode]![oldKey]) {
      delete updatedTheme.customVariables[editMode]![oldKey];
    }

    // Set new value
    updatedTheme.customVariables[editMode]![newKey] = value;

    onThemeChange(updatedTheme);
  };

  // Handle custom variable deletion
  const handleDeleteCustomVariable = (key: string) => {
    const updatedTheme = { ...theme };

    if (updatedTheme.customVariables?.[editMode]) {
      delete updatedTheme.customVariables[editMode]![key];
    }

    onThemeChange(updatedTheme);
  };

  // Handle adding new custom variable
  const handleAddCustomVariable = () => {
    if (!newVarName.trim() || !newVarValue.trim()) return;

    const updatedTheme = { ...theme };

    // Initialize customVariables if not exists
    if (!updatedTheme.customVariables) {
      updatedTheme.customVariables = {};
    }

    if (!updatedTheme.customVariables[editMode]) {
      updatedTheme.customVariables[editMode] = {};
    }

    // Add new variable
    updatedTheme.customVariables[editMode]![newVarName] = newVarValue;

    onThemeChange(updatedTheme);

    // Reset inputs
    setNewVarName("");
    setNewVarValue("");
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold flex items-center gap-2">
          <Code2 className="w-4 h-4" />
          {t("themeVariableEditor.title")}
        </h3>

        {/* Mode Toggle */}
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={editMode === "light" ? "default" : "outline"}
            onClick={() => setEditMode("light")}
          >
            {t("themeVariableEditor.lightMode")}
          </Button>
          <Button
            size="sm"
            variant={editMode === "dark" ? "default" : "outline"}
            onClick={() => setEditMode("dark")}
          >
            {t("themeVariableEditor.darkMode")}
          </Button>
        </div>
      </div>

      <p className="text-sm text-muted-foreground mb-4">
        {t("themeVariableEditor.editDescription")}
      </p>

      {/* Variable List */}
      <div className="space-y-3 max-h-96 overflow-y-auto">
        <div className="text-xs font-semibold text-muted-foreground mb-2">
          {t("themeVariableEditor.standardVariables")}
        </div>
        {Object.entries(currentColors).map(([key, value]) => {
          // Convert camelCase to kebab-case for display
          const displayName = key.replace(/([A-Z])/g, "-$1").toLowerCase();

          return (
            <div key={key} className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent/50">
              <Label className="w-48 text-sm font-mono text-muted-foreground flex-shrink-0">
                --{displayName}
              </Label>
              <ColorInput
                value={value}
                onChange={(hslValue) => handleVariableChange(key as keyof ThemeColors, hslValue)}
              />
            </div>
          );
        })}

        {/* Custom Variables Section */}
        {Object.keys(currentCustomVars).length > 0 && (
          <>
            <div className="text-xs font-semibold text-muted-foreground mt-6 mb-2 pt-4 border-t">
              {t("themeVariableEditor.customVariables")}
            </div>

            {Object.entries(currentCustomVars).map(([key, value]) => (
              <div key={key} className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent/50">
                <Input
                  value={key}
                  onChange={(e) => handleCustomVariableChange(key, e.target.value, value)}
                  className="w-48 font-mono text-sm flex-shrink-0"
                  placeholder={t("themeVariableEditor.variableName")}
                />
                <ColorInput
                  value={value}
                  onChange={(hslValue) => handleCustomVariableChange(key, key, hslValue)}
                />
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleDeleteCustomVariable(key)}
                  className="text-destructive hover:text-destructive flex-shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </>
        )}

        {/* Add Custom Variable Form */}
        <div className="mt-6 pt-4 border-t">
          <div className="text-xs font-semibold text-muted-foreground mb-3">
            {t("themeVariableEditor.addCustomVariable")}
          </div>
          <div className="flex items-center gap-3">
            <Input
              value={newVarName}
              onChange={(e) => setNewVarName(e.target.value)}
              className="w-48 font-mono text-sm flex-shrink-0"
              placeholder={t("themeVariableEditor.variableName")}
            />
            <ColorInput
              value={newVarValue || "0 0% 50%"}
              onChange={(hslValue) => setNewVarValue(hslValue)}
            />
            <Button
              size="sm"
              onClick={handleAddCustomVariable}
              disabled={!newVarName.trim() || !newVarValue.trim()}
              className="flex-shrink-0"
            >
              <Plus className="w-4 h-4 mr-1" />
              {t("common.add")}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {t("themeVariableEditor.customVariableHelp")}
          </p>
        </div>
      </div>
    </Card>
  );
}
