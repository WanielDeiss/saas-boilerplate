# Fix HMR Crashes & Simplify Theme System

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Eliminate persistent server restart loops and radically simplify the overengineered theme system

**Root Cause Analysis:**
- Server crashes persist even in old commits → NOT a code problem
- `node_modules/` directory is MISSING → dependencies not installed
- Vite cache issues + complex theme plugin causing HMR failures

**Architecture:** Two-phase approach:
1. **Emergency Fix:** Restore working environment (dependencies, caches)
2. **Structural Fix:** Simplify theme system to basic Tailwind + CSS variables

**Tech Stack:** Node.js, Vite, React, Tailwind CSS, Drizzle ORM

---

## PHASE 1: EMERGENCY FIX (15 minutes)

### Task 1: Restore Dependencies & Clear Caches

**Problem:** `node_modules/` missing, causing cascading failures

**Files:**
- Check: `package.json`
- Check: `package-lock.json`
- Clean: `.vite/`, `dist/`, `.cache/`, `node_modules/.cache/`

**Step 1: Verify package.json integrity**

```bash
cat package.json | grep -A 3 '"name"'
```

Expected output: Valid JSON with project name

**Step 2: Clean all caches and build artifacts**

```bash
# Remove all cache directories
rm -rf dist/
rm -rf node_modules/
rm -rf .vite/
rm -rf .cache/

# Clean npm cache
npm cache clean --force
```

Expected: Directories deleted, cache cleared

**Step 3: Fresh install dependencies**

```bash
npm install
```

Expected:
```
added 1234 packages in 45s
```

**Step 4: Verify critical dependencies installed**

```bash
ls node_modules/vite node_modules/react node_modules/drizzle-orm
```

Expected: All three directories exist

**Step 5: Test server starts without crashes**

```bash
npm run dev
```

Expected:
```
[express] serving on port 5000
```

Server should stay running (NOT restart in loop)

**Step 6: Commit emergency fix**

```bash
git add .
git commit -m "fix: restore node_modules and clear caches to resolve HMR crash loop"
```

---

## PHASE 2: SIMPLIFY THEME SYSTEM (60 minutes)

**Current Problem:**
- 1731 lines of theme code (theme-presets.ts + theme-utils.ts)
- Complex database storage for theme settings
- Custom Vite plugins causing conflicts
- Theme history tracking (unnecessary complexity)

**Target State:**
- Simple Tailwind config with CSS variables
- Basic light/dark mode toggle
- No database theme storage
- No theme history/versioning

### Task 2: Remove Theme Database Tables

**Files:**
- Modify: `shared/schema.ts` (remove theme tables)
- Create: `migrations/remove-theme-tables.sql`
- Modify: `server/shared/storage.ts` (remove theme methods)

**Step 1: Identify theme-related database code**

```bash
grep -n "theme\|Theme" shared/schema.ts | head -20
```

**Step 2: Create migration to drop tables**

File: `migrations/2025-11-18-remove-theme-tables.sql`

```sql
-- Drop theme history table
DROP TABLE IF EXISTS theme_history;

-- Remove theme setting from app_settings
DELETE FROM app_settings WHERE key = 'theme';
DELETE FROM app_settings WHERE key = 'theme_user_toggle';
```

**Step 3: Remove theme tables from schema**

File: `shared/schema.ts`

Find and DELETE:
```typescript
// Remove entire themeHistory table definition
export const themeHistory = pgTable("theme_history", { ... });

// Remove theme-related app_settings validation
```

**Step 4: Apply migration**

```bash
psql $DATABASE_URL < migrations/2025-11-18-remove-theme-tables.sql
```

Expected: `DROP TABLE` success messages

**Step 5: Remove theme storage methods**

File: `server/shared/storage.ts`

Remove these methods:
- `getAppSetting(key: "theme")`
- `setAppSetting(key: "theme", ...)`
- `saveThemeToHistory(...)`
- `getThemeHistory(...)`

**Step 6: Verify database cleanup**

```bash
psql $DATABASE_URL -c "\dt" | grep theme
```

Expected: No output (no theme tables)

**Step 7: Commit database cleanup**

```bash
git add shared/schema.ts migrations/ server/shared/storage.ts
git commit -m "refactor: remove theme database tables and storage methods"
```

---

### Task 3: Remove Theme Backend Routes & Handlers

**Files:**
- Delete: `server/features/settings/settings.handlers.ts` (theme-related handlers)
- Modify: `server/features/settings/settings.routes.ts` (remove theme routes)
- Delete: `server/features/settings/settings.schema.ts` (theme schemas)

**Step 1: Identify theme routes**

```bash
grep -n "theme" server/features/settings/settings.routes.ts
```

**Step 2: Remove theme route handlers**

File: `server/features/settings/settings.routes.ts`

DELETE these routes:
```typescript
settingsRouter.get("/theme", handlers.getCurrentTheme);
settingsRouter.get("/theme/presets", handlers.getPresetThemes);
settingsRouter.get("/theme/preset/:name", handlers.getPresetTheme);
settingsRouter.post("/theme/generate", authenticate, requireAdmin, handlers.generateTheme);
settingsRouter.post("/theme/apply", authenticate, requireAdmin, handlers.applyTheme);
settingsRouter.get("/theme/history", authenticate, requireAdmin, handlers.getThemeHistory);
settingsRouter.post("/theme/restore", authenticate, requireAdmin, handlers.restoreTheme);
settingsRouter.put("/theme/user-toggle", authenticate, requireAdmin, handlers.updateThemeUserToggle);
settingsRouter.post("/theme/export", authenticate, requireAdmin, handlers.exportTheme);
```

**Step 3: Remove theme handler functions**

File: `server/features/settings/settings.handlers.ts`

DELETE all functions:
- `getCurrentTheme`
- `getPresetThemes`
- `getPresetTheme`
- `generateTheme`
- `applyTheme`
- `getThemeHistory`
- `restoreTheme`
- `updateThemeUserToggle`
- `exportTheme`

**Step 4: Remove theme validation schemas**

File: `server/features/settings/settings.schema.ts`

DELETE:
```typescript
export const generateThemeInput = z.object({ ... });
export const applyThemeInput = z.object({ ... });
export const restoreThemeInput = z.object({ ... });
export const updateThemeUserToggleInput = z.object({ ... });
export const exportThemeInput = z.object({ ... });
```

**Step 5: Verify server still compiles**

```bash
npm run check
```

Expected: No TypeScript errors

**Step 6: Commit backend cleanup**

```bash
git add server/features/settings/
git commit -m "refactor: remove all theme API routes and handlers"
```

---

### Task 4: Delete Theme Utility Files

**Files:**
- Delete: `shared/theme-presets.ts` (971 lines)
- Delete: `shared/theme-utils.ts` (760 lines)
- Delete: `scripts/apply-theme-migration.ts`

**Step 1: Remove theme files**

```bash
git rm shared/theme-presets.ts
git rm shared/theme-utils.ts
git rm scripts/apply-theme-migration.ts
```

**Step 2: Verify no imports remain**

```bash
grep -r "theme-presets\|theme-utils" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules .
```

Expected: Only frontend files (we'll fix next)

**Step 3: Commit file deletions**

```bash
git commit -m "refactor: delete 1731 lines of theme utility code"
```

---

### Task 5: Remove Frontend Theme Components

**Files:**
- Delete: `client/src/app/features/settings/ThemeCustomizer.tsx`
- Delete: `client/src/app/features/settings/ThemeVariableEditor.tsx`
- Delete: `client/src/app/features/settings/use-theme-settings.tsx`
- Modify: `client/src/app/features/settings/Settings.tsx` (remove theme tab)

**Step 1: Remove theme settings tab**

File: `client/src/app/features/settings/Settings.tsx`

BEFORE:
```tsx
<Tabs defaultValue="profile">
  <TabsList>
    <TabsTrigger value="profile">Profile</TabsTrigger>
    <TabsTrigger value="theme">Theme</TabsTrigger> {/* DELETE */}
  </TabsList>
  <TabsContent value="theme"> {/* DELETE */}
    <ThemeCustomizer />
  </TabsContent>
</Tabs>
```

AFTER:
```tsx
<Tabs defaultValue="profile">
  <TabsList>
    <TabsTrigger value="profile">Profile</TabsTrigger>
  </TabsList>
  {/* Theme tab removed */}
</Tabs>
```

**Step 2: Delete theme component files**

```bash
git rm client/src/app/features/settings/ThemeCustomizer.tsx
git rm client/src/app/features/settings/ThemeVariableEditor.tsx
git rm client/src/app/features/settings/use-theme-settings.tsx
```

**Step 3: Verify no broken imports**

```bash
npm run check
```

Expected: No TypeScript errors

**Step 4: Commit frontend cleanup**

```bash
git add client/src/app/features/settings/
git commit -m "refactor: remove theme customization UI components"
```

---

### Task 6: Simplify Theme to Basic Dark Mode Toggle

**Files:**
- Modify: `client/src/shared/hooks/use-app-theme.tsx` → `use-theme.tsx` (simplify)
- Modify: `client/src/shared/components/ThemeToggle.tsx` (simplify)
- Create: `client/src/styles/themes.css` (basic CSS variables)

**Step 1: Create simple CSS variables file**

File: `client/src/styles/themes.css`

```css
/* Light mode (default) */
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --card: 0 0% 100%;
  --card-foreground: 222.2 84% 4.9%;
  --popover: 0 0% 100%;
  --popover-foreground: 222.2 84% 4.9%;
  --primary: 222.2 47.4% 11.2%;
  --primary-foreground: 210 40% 98%;
  --secondary: 210 40% 96.1%;
  --secondary-foreground: 222.2 47.4% 11.2%;
  --muted: 210 40% 96.1%;
  --muted-foreground: 215.4 16.3% 46.9%;
  --accent: 210 40% 96.1%;
  --accent-foreground: 222.2 47.4% 11.2%;
  --destructive: 0 84.2% 60.2%;
  --destructive-foreground: 210 40% 98%;
  --border: 214.3 31.8% 91.4%;
  --input: 214.3 31.8% 91.4%;
  --ring: 222.2 84% 4.9%;
  --radius: 0.5rem;
}

/* Dark mode */
.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  --card: 222.2 84% 4.9%;
  --card-foreground: 210 40% 98%;
  --popover: 222.2 84% 4.9%;
  --popover-foreground: 210 40% 98%;
  --primary: 210 40% 98%;
  --primary-foreground: 222.2 47.4% 11.2%;
  --secondary: 217.2 32.6% 17.5%;
  --secondary-foreground: 210 40% 98%;
  --muted: 217.2 32.6% 17.5%;
  --muted-foreground: 215 20.2% 65.1%;
  --accent: 217.2 32.6% 17.5%;
  --accent-foreground: 210 40% 98%;
  --destructive: 0 62.8% 30.6%;
  --destructive-foreground: 210 40% 98%;
  --border: 217.2 32.6% 17.5%;
  --input: 217.2 32.6% 17.5%;
  --ring: 212.7 26.8% 83.9%;
}
```

**Step 2: Import in main index.css**

File: `client/src/index.css`

ADD at top:
```css
@import './styles/themes.css';
```

**Step 3: Simplify theme hook**

File: `client/src/shared/hooks/use-theme.tsx` (rename from use-app-theme.tsx)

```tsx
import { useEffect, useState } from "react";

export function useTheme() {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    // Check localStorage
    const stored = localStorage.getItem("theme");
    if (stored === "light" || stored === "dark") return stored;

    // Check system preference
    if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === "light" ? "dark" : "light");
  };

  return { theme, setTheme, toggleTheme };
}
```

**Step 4: Simplify ThemeToggle component**

File: `client/src/shared/components/ThemeToggle.tsx`

```tsx
import { Moon, Sun } from "lucide-react";
import { Button } from "./ui/button";
import { useTheme } from "../hooks/use-theme";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label="Toggle theme"
    >
      {theme === "light" ? (
        <Moon className="h-5 w-5" />
      ) : (
        <Sun className="h-5 w-5" />
      )}
    </Button>
  );
}
```

**Step 5: Update App.tsx to use new hook**

File: `client/src/App.tsx`

REPLACE:
```tsx
import { useAppTheme } from "./shared/hooks/use-app-theme";

function App() {
  useAppTheme(); // Complex hook with API calls
  // ...
}
```

WITH:
```tsx
import { useTheme } from "./shared/hooks/use-theme";

function App() {
  useTheme(); // Simple hook, no API calls
  // ...
}
```

**Step 6: Remove old theme hook file**

```bash
git rm client/src/shared/hooks/use-app-theme.tsx
```

**Step 7: Test theme toggle works**

```bash
npm run dev
```

Manual test:
1. Click moon/sun icon in header
2. Page should switch light ↔ dark
3. Refresh page - theme should persist

**Step 8: Commit simplified theme system**

```bash
git add client/src/
git commit -m "refactor: replace complex theme system with simple dark mode toggle"
```

---

### Task 7: Clean Up Vite Config

**Files:**
- Modify: `vite.config.ts` (already done in previous fix)

**Step 1: Verify simplified config**

File: `vite.config.ts`

Should have:
```typescript
resolve: {
  alias: {
    "@shared": path.resolve(import.meta.dirname, "shared"),
    // No custom plugin needed
  }
}
```

**Step 2: Verify no theme-related plugins**

```bash
grep -i "theme" vite.config.ts
```

Expected: No matches

**Step 3: Test Vite builds successfully**

```bash
npm run build
```

Expected:
```
✓ built in 15.42s
```

**Step 4: Commit if any changes needed**

```bash
git add vite.config.ts
git commit -m "refactor: remove theme-related Vite plugins"
```

---

### Task 8: Final Verification & Documentation

**Files:**
- Update: `docs/ARCHITECTURE.md` (remove theme references)
- Update: `README.md` (update features list)

**Step 1: Update architecture docs**

File: `docs/ARCHITECTURE.md`

FIND and REMOVE sections about:
- Theme customization system
- Theme database tables
- Theme API endpoints

ADD simple note:
```markdown
## Theming

Simple dark/light mode toggle using Tailwind CSS + CSS variables.
- No database storage
- No server-side theme management
- User preference stored in localStorage
```

**Step 2: Count lines removed**

```bash
git diff HEAD~8..HEAD --shortstat
```

Expected: Should show ~2000+ lines deleted

**Step 3: Full test suite**

```bash
# Type check
npm run check

# Build
npm run build

# Start server
npm run dev
```

All should pass without errors

**Step 4: Final commit**

```bash
git add docs/
git commit -m "docs: update architecture to reflect simplified theme system"
```

**Step 5: Create summary commit**

```bash
git log --oneline HEAD~8..HEAD > /tmp/commits.txt
echo "

SUMMARY: Removed ~2000 lines of overengineered theme code
- Deleted theme database tables & migrations
- Removed theme API routes & handlers
- Deleted theme utility files (1731 lines)
- Removed theme UI components
- Replaced with simple dark/light mode toggle (50 lines)

RESULT: Faster, simpler, more maintainable
" >> /tmp/commits.txt

cat /tmp/commits.txt
```

---

## Rollback Plan (If Things Break)

If something goes catastrophically wrong:

```bash
# Create safety branch first
git branch backup-before-theme-simplification HEAD

# If need to rollback
git reset --hard backup-before-theme-simplification
```

---

## Success Criteria

✅ Server starts without restart loops
✅ No `node_modules` missing errors
✅ Dark/light mode toggle works
✅ Theme persists on page refresh
✅ No theme-related API calls
✅ Build completes successfully
✅ ~2000 lines of code removed

---

## Estimated Time

- Phase 1 (Emergency): 15 minutes
- Phase 2 (Simplification): 60 minutes
- **Total: ~75 minutes**

---

Plan complete and saved to `docs/plans/2025-11-18-fix-hmr-crashes-and-simplify-themes.md`.

**Two execution options:**

**1. Subagent-Driven (this session)** - I dispatch fresh subagent per task, review between tasks, fast iteration

**2. Parallel Session (separate)** - Open new session with executing-plans, batch execution with checkpoints

**Which approach do you prefer?**
