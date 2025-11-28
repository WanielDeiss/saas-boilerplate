# Theme Variable Editor Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add an advanced theme variable editor allowing admins to directly edit all 19 CSS variables (light/dark modes) and add custom variables with live preview.

**Architecture:** New collapsible card component inserted between Live Preview and Theme History in ThemeCustomizer. Editable table/form showing all ThemeColors properties with text inputs. Changes update preview theme in real-time. Custom variables stored in extended Theme interface and applied to CSS separately.

**Tech Stack:** React, TypeScript, Tailwind CSS, Radix UI components (Card, Input, Button, Tabs)

---

## Task 1: Extend Theme Type to Support Custom Variables

**Files:**
- Modify: `shared/theme-presets.ts:34-41`
- Modify: `shared/theme-utils.ts:553-568`

**Step 1: Add customVariables field to Theme interface**

In `shared/theme-presets.ts`, update the Theme interface:

```typescript
export interface Theme {
  name: string;
  label: string;
  style?: "vibrant" | "muted";
  backgroundMode?: "neutral" | "colored";
  light: ThemeColors;
  dark: ThemeColors;
  customVariables?: {
    light?: Record<string, string>;
    dark?: Record<string, string>;
  };
}
```

**Step 2: Update applyTheme utility to handle custom variables**

In `shared/theme-utils.ts`, modify the `applyTheme` function:

```typescript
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
```

**Step 3: Commit**

```bash
git add shared/theme-presets.ts shared/theme-utils.ts
git commit -m "feat(theme): extend Theme interface to support custom variables"
```

---

## Task 2: Create ThemeVariableEditor Component

**Files:**
- Create: `client/src/app/features/settings/ThemeVariableEditor.tsx`

**Step 1: Create component file with basic structure**

Create `client/src/app/features/settings/ThemeVariableEditor.tsx`:

```typescript
/**
 * Theme Variable Editor
 *
 * Allows admins to directly edit theme CSS variables for light/dark modes.
 * Supports editing all 19 standard ThemeColors properties and adding custom variables.
 */

import { useState } from "react";
import { Card } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Code2, Plus, Trash2 } from "lucide-react";
import type { Theme, ThemeColors } from "@shared/theme-presets";

interface ThemeVariableEditorProps {
  theme: Theme;
  previewMode: "light" | "dark";
  onThemeChange: (updatedTheme: Theme) => void;
}

export function ThemeVariableEditor({
  theme,
  previewMode,
  onThemeChange
}: ThemeVariableEditorProps) {
  const [editMode, setEditMode] = useState<"light" | "dark">(previewMode);
  const [newVarName, setNewVarName] = useState("");
  const [newVarValue, setNewVarValue] = useState("");

  // Get current colors based on edit mode
  const currentColors = editMode === "light" ? theme.light : theme.dark;
  const currentCustomVars = theme.customVariables?.[editMode] || {};

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold flex items-center gap-2">
          <Code2 className="w-4 h-4" />
          Theme Variable Editor
        </h3>

        {/* Mode Toggle */}
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={editMode === "light" ? "default" : "outline"}
            onClick={() => setEditMode("light")}
          >
            Light Mode
          </Button>
          <Button
            size="sm"
            variant={editMode === "dark" ? "default" : "outline"}
            onClick={() => setEditMode("dark")}
          >
            Dark Mode
          </Button>
        </div>
      </div>

      <p className="text-sm text-muted-foreground mb-4">
        Edit CSS variables directly. Format: HSL without units (e.g., "240 10% 3.9%").
        Changes preview immediately.
      </p>

      {/* Variable List */}
      <div className="space-y-3 max-h-96 overflow-y-auto">
        <div className="text-xs font-semibold text-muted-foreground mb-2">
          Standard Variables
        </div>
        {/* Variables will be rendered here in next step */}
      </div>
    </Card>
  );
}
```

**Step 2: Commit**

```bash
git add client/src/app/features/settings/ThemeVariableEditor.tsx
git commit -m "feat(theme): create ThemeVariableEditor component skeleton"
```

---

## Task 3: Add Variable Input Rendering

**Files:**
- Modify: `client/src/app/features/settings/ThemeVariableEditor.tsx`

**Step 1: Add handler for variable changes**

Add this handler function inside the component:

```typescript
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
```

**Step 2: Render standard variable inputs**

Replace the `{/* Variables will be rendered here in next step */}` comment with:

```typescript
        {Object.entries(currentColors).map(([key, value]) => {
          // Convert camelCase to kebab-case for display
          const displayName = key.replace(/([A-Z])/g, "-$1").toLowerCase();

          return (
            <div key={key} className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent/50">
              <Label className="w-48 text-sm font-mono text-muted-foreground">
                --{displayName}
              </Label>
              <Input
                value={value}
                onChange={(e) => handleVariableChange(key as keyof ThemeColors, e.target.value)}
                className="flex-1 font-mono text-sm"
                placeholder="0 0% 100%"
              />
            </div>
          );
        })}
```

**Step 3: Commit**

```bash
git add client/src/app/features/settings/ThemeVariableEditor.tsx
git commit -m "feat(theme): add standard variable inputs with live editing"
```

---

## Task 4: Add Custom Variables Section

**Files:**
- Modify: `client/src/app/features/settings/ThemeVariableEditor.tsx`

**Step 1: Add custom variable handlers**

Add these handler functions after `handleVariableChange`:

```typescript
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
```

**Step 2: Add custom variables UI**

Add this section after the standard variables closing `</div>` and before the outer closing `</div>`:

```typescript
        {/* Custom Variables Section */}
        {Object.keys(currentCustomVars).length > 0 && (
          <>
            <div className="text-xs font-semibold text-muted-foreground mt-6 mb-2 pt-4 border-t">
              Custom Variables
            </div>

            {Object.entries(currentCustomVars).map(([key, value]) => (
              <div key={key} className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent/50">
                <Input
                  value={key}
                  onChange={(e) => handleCustomVariableChange(key, e.target.value, value)}
                  className="w-48 font-mono text-sm"
                  placeholder="variable-name"
                />
                <Input
                  value={value}
                  onChange={(e) => handleCustomVariableChange(key, key, e.target.value)}
                  className="flex-1 font-mono text-sm"
                  placeholder="0 0% 100%"
                />
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleDeleteCustomVariable(key)}
                  className="text-destructive hover:text-destructive"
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
            Add Custom Variable
          </div>
          <div className="flex items-center gap-3">
            <Input
              value={newVarName}
              onChange={(e) => setNewVarName(e.target.value)}
              className="w-48 font-mono text-sm"
              placeholder="variable-name"
            />
            <Input
              value={newVarValue}
              onChange={(e) => setNewVarValue(e.target.value)}
              className="flex-1 font-mono text-sm"
              placeholder="0 0% 100%"
            />
            <Button
              size="sm"
              onClick={handleAddCustomVariable}
              disabled={!newVarName.trim() || !newVarValue.trim()}
            >
              <Plus className="w-4 h-4 mr-1" />
              Add
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Custom variables will be applied as CSS variables (e.g., --your-variable-name)
          </p>
        </div>
```

**Step 3: Commit**

```bash
git add client/src/app/features/settings/ThemeVariableEditor.tsx
git commit -m "feat(theme): add custom variables editing and management"
```

---

## Task 5: Integrate ThemeVariableEditor into ThemeCustomizer

**Files:**
- Modify: `client/src/app/features/settings/ThemeCustomizer.tsx:572-574`

**Step 1: Import ThemeVariableEditor**

Add import at the top of `ThemeCustomizer.tsx` (around line 37):

```typescript
import { ThemeVariableEditor } from "./ThemeVariableEditor";
```

**Step 2: Add handler for theme changes from editor**

Add this handler function inside ThemeCustomizer component (after line 326):

```typescript
  // Handle theme changes from variable editor
  const handleThemeEdit = (updatedTheme: Theme) => {
    setPreviewTheme(updatedTheme);
    // Also update the base theme ref so transformations work correctly
    baseThemeRef.current = updatedTheme;
  };
```

**Step 3: Insert ThemeVariableEditor component**

Find the Live Preview Card closing tag (around line 572) and insert the ThemeVariableEditor right after it, before the Theme History Card:

```typescript
          {/* Theme Variable Editor */}
          {previewTheme && (
            <ThemeVariableEditor
              theme={previewTheme}
              previewMode={previewMode}
              onThemeChange={handleThemeEdit}
            />
          )}

          {/* Theme History */}
```

**Step 4: Commit**

```bash
git add client/src/app/features/settings/ThemeCustomizer.tsx
git commit -m "feat(theme): integrate ThemeVariableEditor into theme customizer"
```

---

## Task 6: Update applyThemeToPage to Support Custom Variables

**Files:**
- Modify: `client/src/app/features/settings/ThemeCustomizer.tsx:178-191`

**Step 1: Update applyThemeToPage helper**

Replace the `applyThemeToPage` function in ThemeCustomizer.tsx:

```typescript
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
```

**Step 2: Update preview effect to pass custom variables**

Modify the preview effect (around line 84-94) to pass custom variables:

```typescript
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
        mode: currentMode
      };
    }

    // Apply preview theme to page
    const colors = previewMode === "light" ? previewTheme.light : previewTheme.dark;
    const customVars = previewTheme.customVariables?.[previewMode];
    applyThemeToPage(colors, previewMode, customVars);

    // Cleanup: restore original theme when component unmounts
    return () => {
      if (originalThemeRef.current) {
        applyThemeToPage(originalThemeRef.current.colors, originalThemeRef.current.mode as "light" | "dark");
      }
    };
  }, [previewTheme, previewMode]);
```

**Step 3: Commit**

```bash
git add client/src/app/features/settings/ThemeCustomizer.tsx
git commit -m "feat(theme): update preview to apply custom CSS variables"
```

---

## Task 7: Update Theme Application on Frontend

**Files:**
- Modify: `client/src/shared/components/ThemeProvider.tsx`

**Step 1: Check current ThemeProvider implementation**

Read: `client/src/shared/components/ThemeProvider.tsx`

Expected: Component that applies theme on load

**Step 2: Update ThemeProvider to apply custom variables**

Find where theme colors are applied (likely in a useEffect) and update to include custom variables:

```typescript
// Example update (adapt to actual structure):
useEffect(() => {
  if (theme) {
    const colors = isDark ? theme.dark : theme.light;
    const customVars = theme.customVariables?.[isDark ? "dark" : "light"];

    // Apply standard colors
    Object.entries(colors).forEach(([key, value]) => {
      const cssVar = key.replace(/([A-Z])/g, "-$1").toLowerCase();
      document.documentElement.style.setProperty(`--${cssVar}`, value);
    });

    // Apply custom variables
    if (customVars) {
      Object.entries(customVars).forEach(([key, value]) => {
        document.documentElement.style.setProperty(`--${key}`, value);
      });
    }
  }
}, [theme, isDark]);
```

**Step 3: Commit**

```bash
git add client/src/shared/components/ThemeProvider.tsx
git commit -m "feat(theme): apply custom variables in ThemeProvider"
```

---

## Task 8: Test End-to-End Theme Variable Editing

**Files:**
- Manual testing in browser

**Step 1: Start development server**

Run:
```bash
npm run dev
```

Expected: Server starts on port 5000

**Step 2: Navigate to Theme Customizer**

1. Open browser to `http://localhost:5000`
2. Log in as admin user
3. Navigate to Settings → Theme Customizer

Expected: See new "Theme Variable Editor" card between Live Preview and Theme History

**Step 3: Test standard variable editing**

1. Select a preset theme
2. In Theme Variable Editor, change `primary` value to "120 80% 50%" (green)
3. Observe live preview updates

Expected: UI elements (buttons, links) turn green immediately

**Step 4: Test custom variable addition**

1. In "Add Custom Variable" section:
   - Name: `my-brand-color`
   - Value: `280 70% 60%`
2. Click "Add"
3. Open browser DevTools → Elements → `<html>` tag
4. Check Styles panel for `--my-brand-color`

Expected: Custom variable appears in CSS with correct value

**Step 5: Test mode switching**

1. Toggle between "Light Mode" and "Dark Mode" in editor
2. Edit a variable in each mode
3. Toggle preview mode (Light/Dark buttons above)

Expected: Different values per mode, changes persist when switching back

**Step 6: Test custom variable deletion**

1. Add a custom variable
2. Click trash icon next to it

Expected: Variable disappears from list and CSS

**Step 7: Test theme application**

1. Edit several variables
2. Add a custom variable
3. Click "Apply Theme"
4. Refresh page

Expected: Changes persist after refresh (custom variables saved to database)

**Step 8: Document any issues**

If any issues found, create a note in `docs/plans/2025-11-13-theme-variable-editor-issues.md`

---

## Task 9: Add Input Validation (Optional Enhancement)

**Files:**
- Modify: `client/src/app/features/settings/ThemeVariableEditor.tsx`

**Step 1: Add HSL validation regex**

Add at top of component:

```typescript
// HSL validation: "240 10% 3.9%" or "240 10% 3.9"
const HSL_REGEX = /^\d+\s+\d+%\s+\d+(\.\d+)?%?$/;

const isValidHSL = (value: string): boolean => {
  return HSL_REGEX.test(value.trim());
};
```

**Step 2: Add visual feedback for invalid values**

Update input rendering to show validation state:

```typescript
<Input
  value={value}
  onChange={(e) => handleVariableChange(key as keyof ThemeColors, e.target.value)}
  className={`flex-1 font-mono text-sm ${
    !isValidHSL(value) ? "border-destructive focus-visible:ring-destructive" : ""
  }`}
  placeholder="0 0% 100%"
/>
```

**Step 3: Add validation helper text**

Add below the input:

```typescript
{!isValidHSL(value) && (
  <p className="text-xs text-destructive">
    Invalid HSL format. Expected: "240 10% 50%"
  </p>
)}
```

**Step 4: Commit**

```bash
git add client/src/app/features/settings/ThemeVariableEditor.tsx
git commit -m "feat(theme): add HSL format validation to variable editor"
```

---

## Task 10: Update Documentation

**Files:**
- Modify: `docs/ARCHITECTURE.md` (if exists)
- Create: `docs/THEME_CUSTOMIZATION.md`

**Step 1: Create theme customization guide**

Create `docs/THEME_CUSTOMIZATION.md`:

```markdown
# Theme Customization Guide

## Overview

The app supports comprehensive theme customization with 19 standard CSS variables and unlimited custom variables.

## Theme Structure

### Standard Variables (ThemeColors)

Each theme includes light and dark mode configurations with 19 semantic color tokens:

- **Layout**: background, foreground, card, cardForeground, popover, popoverForeground
- **Semantic**: primary, primaryForeground, secondary, secondaryForeground, accent, accentForeground
- **States**: muted, mutedForeground, destructive, destructiveForeground
- **Form Elements**: border, input, ring

### Custom Variables

Admins can add unlimited custom CSS variables per mode (light/dark). These are stored in:

```typescript
theme.customVariables = {
  light: { "my-color": "240 50% 60%" },
  dark: { "my-color": "240 50% 40%" }
}
```

Applied as: `--my-color: 240 50% 60%;`

## Editing Variables

### Via Theme Variable Editor (UI)

1. Navigate to Settings → Theme Customizer
2. Select a preset or generate random theme
3. Open "Theme Variable Editor" card
4. Toggle between Light/Dark mode
5. Edit values directly (HSL format without units)
6. Add custom variables in "Add Custom Variable" section
7. Preview changes in real-time
8. Click "Apply Theme" to save

### Via Code

Edit `shared/theme-presets.ts` to modify preset themes:

```typescript
export const myCustomTheme: Theme = {
  name: "custom",
  label: "My Custom Theme",
  light: {
    primary: "240 100% 50%",
    // ... other variables
  },
  dark: {
    primary: "240 80% 60%",
    // ... other variables
  },
  customVariables: {
    light: { "brand-accent": "120 80% 50%" },
    dark: { "brand-accent": "120 60% 40%" }
  }
};
```

## HSL Color Format

All colors use HSL (Hue, Saturation, Lightness) format **without** the `hsl()` wrapper:

✅ Correct: `"240 10% 3.9%"`
❌ Wrong: `"hsl(240, 10%, 3.9%)"`

- **Hue**: 0-360 (color wheel position)
- **Saturation**: 0-100% (color intensity)
- **Lightness**: 0-100% (brightness)

## Using Custom Variables in Components

Custom variables are applied to CSS and can be used like standard variables:

```tsx
<div className="bg-[hsl(var(--my-brand-color))]">
  Custom colored background
</div>
```

```css
.my-element {
  background-color: hsl(var(--my-brand-color));
}
```

## Architecture

### Storage

Themes are stored in the `app_settings` table with key "theme":

```json
{
  "theme": { /* Theme object */ },
  "userToggleEnabled": true
}
```

### Application Flow

1. **Load**: ThemeProvider fetches current theme on app load
2. **Preview**: ThemeCustomizer applies theme to `<html>` element via `style.setProperty()`
3. **Save**: Admin clicks "Apply Theme" → saves to database → reloads page
4. **Custom Vars**: Applied after standard colors in the same way

### Files

- `shared/theme-presets.ts` - Theme interface and presets
- `shared/theme-utils.ts` - Color generation and manipulation
- `client/src/app/features/settings/ThemeCustomizer.tsx` - Main customizer UI
- `client/src/app/features/settings/ThemeVariableEditor.tsx` - Variable editor
- `client/src/shared/components/ThemeProvider.tsx` - Theme application
- `server/features/settings/` - Theme API endpoints
```

**Step 2: Commit**

```bash
git add docs/THEME_CUSTOMIZATION.md
git commit -m "docs: add theme customization guide"
```

---

## Verification Checklist

After completing all tasks, verify:

- ✅ Theme Variable Editor appears between Live Preview and Theme History
- ✅ All 19 standard variables are editable
- ✅ Changes preview in real-time
- ✅ Light/Dark mode switching works correctly
- ✅ Custom variables can be added with name and value
- ✅ Custom variables can be deleted
- ✅ Custom variables appear in browser DevTools
- ✅ "Apply Theme" saves custom variables to database
- ✅ Theme with custom variables persists after page reload
- ✅ No TypeScript errors (`npm run check`)
- ✅ No console errors in browser

---

## Notes

**DRY Principle**: Custom variable handlers share logic with standard variable handlers where possible

**YAGNI Principle**: No color picker UI (users can add this later if needed). No complex validation (free-text input is simplest).

**TDD**: This is primarily UI work, so manual testing is primary verification method. If adding backend validation, write tests first.

**Frequent Commits**: Commit after each task completion, even for small changes.

## Related Skills

- @superpowers:verification-before-completion - Use before claiming completion
- @superpowers:systematic-debugging - If issues arise during testing
