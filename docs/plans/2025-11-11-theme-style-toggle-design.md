# Theme Style Toggle Design

**Date:** 2025-11-11
**Status:** Approved
**Author:** Claude (with user collaboration)

## Overview

Add a "Vibrant" vs "Muted" style toggle to the theme customizer that controls background color saturation in light mode. This gives administrators comprehensive control over the app's color intensity while maintaining the existing theme structure.

## Problem Statement

Currently, the theme customizer in light mode applies very low saturation (5%) to background colors, making them appear nearly white/gray regardless of the selected theme. Only button colors show noticeable color. This limits the visual impact of different themes and brand customization options.

## Solution

Implement a global style toggle in the theme customizer UI that allows administrators to choose between:

- **Muted** (5-10% saturation) - Current subtle, professional appearance
- **Vibrant** (20-30% saturation) - Noticeable, colorful backgrounds

The style setting applies to all themes (presets and randomly generated) and is saved with the theme configuration.

## Design Decisions

### 1. Global vs Per-Theme Setting

**Decision:** Global toggle in the UI that applies to the currently previewed theme.

**Rationale:**
- Admins apply one theme at a time to the entire app
- Simpler than maintaining 24 preset variants (12 themes × 2 styles)
- More intuitive UX with real-time preview
- Prevents visual inconsistency from mixing styles

**Trade-offs:**
- ✅ Simple, discoverable UI
- ✅ Preview both styles instantly before applying
- ✅ One source of truth for style preference
- ⚠️ Can't mix styles across different themes (unnecessary anyway)

### 2. Which Elements Get Color Treatment

**Decision:** Apply style transformation to all background-related properties in light mode only.

**Affected properties:**
- `background`
- `card`
- `secondary`
- `muted`
- `accent`
- `border`
- `input`

**Unaffected:**
- Primary colors (already vibrant)
- Foreground/text colors
- Dark mode (already shows color well)

### 3. Color Calculation Strategy

**Decision:** Runtime transformation function that modifies saturation and lightness.

**Vibrant transformation (light mode only):**
- Saturation: multiply by 3, cap at 30% (5% → 15-25%, 10% → 30%)
- Lightness: reduce by 4%, min 90% (98% → 94%, 96% → 92%)

**Muted:** Keep original values (no transformation)

## Data Model

### Theme Interface Extension

```typescript
export interface Theme {
  name: string;
  label: string;
  style: "vibrant" | "muted";  // NEW
  light: ThemeColors;
  dark: ThemeColors;
}
```

### Database Storage

No schema migration needed. Existing JSONB fields (`theme_history.theme_data`, `app_settings.value`) will store the new `style` property.

**Backward compatibility:** Themes without `style` field default to `"muted"`.

## Implementation Plan

### Phase 1: Core Utilities (shared/)

**File:** `shared/theme-presets.ts`
- Add `style: "vibrant" | "muted"` to `Theme` interface

**File:** `shared/theme-utils.ts`
- Add `applyStyleToColors(colors, mode, style)` function
  - Transform background properties based on style
  - Only affect light mode
  - Use parseHSL/formatHSL for color manipulation
- Update `generateRandomTheme(name, style)` to accept style parameter
  - Generate base muted colors
  - Apply style transformation before returning

### Phase 2: Backend API (server/)

**File:** `server/features/settings/settings.schema.ts`
- Add `style: z.enum(["vibrant", "muted"])` to `themeSchema`

**File:** `server/features/settings/settings.handlers.ts`
- Update `generateTheme` handler:
  - Accept `style` from request body
  - Pass to `generateRandomTheme()`
  - Default to `"muted"` if not provided

**File:** `server/shared/storage.ts` (if needed)
- Add backward compatibility: default missing `style` to `"muted"`

### Phase 3: Frontend UI (client/)

**File:** `client/src/app/features/settings/ThemeCustomizer.tsx`
- Add state: `const [styleMode, setStyleMode] = useState<"vibrant" | "muted">("muted")`
- Add UI toggle next to Light/Dark buttons:
  ```tsx
  <div className="flex gap-2">
    <Button variant={styleMode === "muted" ? "default" : "outline"}>Muted</Button>
    <Button variant={styleMode === "vibrant" ? "default" : "outline"}>Vibrant</Button>
  </div>
  ```
- Add effect to reapply style when `styleMode` changes:
  - Transform `previewTheme.light` colors
  - Update live preview
- Update `handlePresetSelect`:
  - Apply current `styleMode` to loaded preset
- Update `handleRandomize`:
  - Pass `styleMode` to API call

**File:** `client/src/app/features/settings/use-theme-settings.tsx`
- Update `useGenerateTheme` mutation:
  - Accept `options?: { style?: "vibrant" | "muted" }`
  - Send `style` in request body
  - Default to `"muted"`

### Phase 4: Testing

**Visual Tests:**
- [ ] All 12 presets display correctly in both styles
- [ ] Light mode backgrounds show noticeable color difference (vibrant vs muted)
- [ ] Dark mode unaffected by style toggle
- [ ] WCAG AA contrast ratios maintained (4.5:1 minimum)

**Functional Tests:**
- [ ] Toggle style → preview updates immediately
- [ ] Select preset → applies current style
- [ ] Randomize → generates with current style
- [ ] Apply theme → saves with correct style
- [ ] Restore from history → preserves style
- [ ] Load old theme without style → defaults to muted

**Edge Cases:**
- [ ] Rapid style toggling → smooth transitions
- [ ] Switch light/dark while changing style → both update
- [ ] Preview multiple presets with different styles → correct colors

## User Flow

1. Admin navigates to `/settings` (Theme Customizer)
2. Current active theme loads with its saved style
3. Admin can:
   - Click "Randomize" → generates theme with current style setting
   - Select preset (e.g., "Blue") → applies with current style setting
   - Toggle "Muted/Vibrant" → preview updates in real-time
   - Toggle "Light/Dark" → preview both modes
4. Admin clicks "Apply Theme" → saves theme with selected style
5. All users see the new theme with the chosen style

## Migration Strategy

**Existing themes in database:**
- Add default value logic: `theme.style || "muted"`
- No database migration needed (JSONB handles new fields)
- Existing themes continue working with muted style

**Preset themes:**
- Store as muted (current values)
- Apply transformation at runtime based on user selection

## Files to Modify

```
shared/
├── theme-presets.ts          # Add style to Theme interface
└── theme-utils.ts            # Add applyStyleToColors(), update generateRandomTheme()

server/features/settings/
├── settings.schema.ts        # Add style validation
└── settings.handlers.ts      # Update generateTheme handler

client/src/app/features/settings/
├── ThemeCustomizer.tsx       # Add style toggle UI and logic
└── use-theme-settings.tsx    # Update generateTheme mutation
```

## Success Criteria

- ✅ Style toggle visible and functional in theme customizer
- ✅ Vibrant mode shows noticeable background colors (20-30% saturation)
- ✅ Muted mode maintains current subtle appearance (5-10% saturation)
- ✅ Preview updates in real-time when toggling style
- ✅ Applied themes save style preference
- ✅ All 12 presets work with both styles
- ✅ Random generation respects style setting
- ✅ Backward compatible with existing themes
- ✅ WCAG AA contrast maintained in both styles

## Future Enhancements

- Custom saturation slider (not just two presets)
- Per-element style control (e.g., vibrant cards but muted background)
- Additional style presets (e.g., "Ultra Vibrant" at 40-50%)
- Style scheduling (auto-switch based on time of day)
