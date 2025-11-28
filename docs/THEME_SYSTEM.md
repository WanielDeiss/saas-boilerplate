# Theme System Documentation

## Overview

The application uses a centralized theme system that allows admins to customize the entire UI color palette. The system supports both light and dark modes, 12 preset themes, random theme generation, and fine-grained color customization.

**Important:** The theme system operates differently based on environment:
- **Development Mode**: Runtime theme changes with full API access
- **Production Mode**: Build-time theme compilation with static CSS for optimal performance

## Architecture

### Components

- **Theme Presets** (`shared/theme-presets.ts`): 12 pre-built themes (Zinc, Cyan, Violet, Rose, Blue, Green, Orange, Red, Slate, Stone, Gray, Neutral)
- **Theme Utils** (`shared/theme-utils.ts`): Color generation, manipulation, and validation utilities
- **useAppTheme Hook** (`client/src/shared/hooks/use-app-theme.tsx`): Loads and applies themes from the backend
- **ThemeToggle Component** (`client/src/shared/components/ThemeToggle.tsx`): User-facing light/dark mode toggle
- **Settings Handlers** (`server/features/settings/settings.handlers.ts`): Theme API endpoints for admin control
- **Database Storage** (`server/shared/storage.ts`): Persists theme settings in PostgreSQL

### Color Tokens

Each theme defines colors for:

**Standard UI Components:**
- `background` - Main background color
- `foreground` - Main text color
- `primary` - Primary brand color (buttons, links)
- `primaryForeground` - Text on primary elements
- `secondary` - Secondary UI elements
- `secondaryForeground` - Text on secondary elements
- `muted` - Muted/disabled elements
- `mutedForeground` - Text on muted elements
- `accent` - Accent color for highlights
- `accentForeground` - Text on accent elements
- `destructive` - Error/danger color
- `destructiveForeground` - Text on destructive elements

**Layout Elements:**
- `card` - Card backgrounds
- `cardForeground` - Text on cards
- `popover` - Popover/dropdown backgrounds
- `popoverForeground` - Text on popovers
- `border` - Border colors
- `input` - Input field borders
- `ring` - Focus ring color

**Sidebar-Specific Colors:**
- `sidebar` - Sidebar background
- `sidebarForeground` - Sidebar text color
- `sidebarPrimary` - Sidebar active/selected items
- `sidebarPrimaryForeground` - Text on sidebar primary elements
- `sidebarAccent` - Sidebar hover states
- `sidebarAccentForeground` - Text on sidebar accent elements
- `sidebarBorder` - Sidebar borders and dividers
- `sidebarRing` - Sidebar focus rings

### Admin Controls

Admins can (via Settings > Theme):

- **Apply Preset Themes**: Choose from 12 professionally designed color schemes
- **Generate Random Themes**: Create new themes with customizable style and background mode
- **Customize Individual Colors**: Fine-tune any color token
- **Enable/Disable User Dark Mode Toggle**: Control whether users can override light/dark mode
- **View Theme History**: See previously applied themes (future feature)
- **Export Themes**: Download theme as JSON, CSS variables, or Tailwind config

### User Controls

Users can:

- **Toggle Light/Dark Mode**: If enabled by admin, switch between light and dark variants
- **See Theme Changes in Real-Time**: Themes update automatically within 1-2 minutes
- **Persist Mode Preference**: Light/dark choice stored in localStorage

## Usage

### Applying a Theme (Admin)

```typescript
import { useApplyTheme } from "@/app/features/settings/use-theme-settings";

const { mutate: applyTheme } = useApplyTheme();

applyTheme(myTheme, {
  onSuccess: () => {
    console.log("Theme applied!");
  }
});
```

### Adding New Color Tokens

1. Update `ThemeColors` interface in `shared/theme-presets.ts`
2. Add colors to all preset themes
3. Update `generateRandomTheme` in `shared/theme-utils.ts`
4. CSS variables are auto-generated from camelCase names

## Environment-Specific Behavior

### Development Mode (`NODE_ENV=development`)

**Features:**
- ✅ Full theme customization UI at `/admin/theme`
- ✅ All theme API endpoints active
- ✅ Runtime theme changes (instant preview)
- ✅ Theme history browsing and restoration
- ✅ Hot reload support

**How it works:**
1. Admin changes theme in UI
2. Theme saved to database (`appSettings` table)
3. Client fetches theme via API
4. CSS variables applied dynamically at runtime

### Production Mode (`NODE_ENV=production`)

**Features:**
- ✅ Theme compiled at build time (static CSS)
- ✅ Better performance (no runtime CSS injection)
- ✅ No API calls for theme loading
- ✅ Users can still toggle dark/light mode
- ⚠️ Theme modification UI hidden
- ⚠️ Theme API endpoints disabled (return 404)

**How it works:**
1. During `npm run build`, theme read from database
2. Static `dist/public/theme.css` generated
3. CSS injected into HTML via Vite plugin
4. Client loads static theme.css (no API call)
5. Dark/light toggle switches between `:root` and `.dark` selectors

### Changing Theme in Production

Since themes are compiled at build time in production:

1. **Switch to development mode**:
   ```bash
   npm run dev
   ```

2. **Change theme in admin UI**:
   - Open `http://localhost:5000/admin/theme`
   - Select preset or generate random theme
   - Click "Apply Theme"

3. **Build with new theme**:
   ```bash
   npm run build
   ```
   - Theme compiler reads from database
   - Generates `dist/public/theme.css`

4. **Deploy new build**:
   ```bash
   npm start
   # Or deploy to hosting platform
   ```

**Result:** Production app now uses the new theme!

## Technical Implementation

### Build Process

**Development:**
```bash
npm run dev
# → Server starts with runtime theme loading
# → Admin can customize theme
# → Client fetches theme from API
```

**Production:**
```bash
npm run build
# → vite build (frontend)
# → tsx scripts/compile-theme.ts (generate theme.css)
# → esbuild server/index.ts (backend)
# → dist/public/theme.css created
# → <link> tag injected into HTML
```

### Key Files

**Build-time Compiler:**
- `scripts/compile-theme.ts` - Reads DB, generates static CSS
- `vite-plugin-theme-css.ts` - Injects CSS link in production HTML

**Middleware:**
- `server/shared/middleware/production-only.ts` - Blocks theme endpoints in prod

**Frontend:**
- `client/src/shared/hooks/use-app-theme.tsx` - Conditional API fetching
- `client/src/app/features/settings/ThemeCustomizer.tsx` - Hides UI in prod
- `client/src/shared/components/layouts/AppSidebar.tsx` - Hides theme link in prod

**Routes:**
- `server/features/settings/settings.routes.ts` - Production blocks added

### API Endpoints

**Active in Both Modes:**
- `GET /api/settings/theme` - Get current theme
- `GET /api/settings/theme/presets` - List presets
- `GET /api/settings/theme/preset/:name` - Get specific preset
- `POST /api/settings/theme/export` - Export theme

**Development Only (404 in Production):**
- `POST /api/settings/theme/generate` - Generate random theme
- `POST /api/settings/theme/apply` - Apply theme
- `GET /api/settings/theme/history` - Theme history
- `POST /api/settings/theme/restore` - Restore from history
- `PUT /api/settings/theme/user-toggle` - Update user toggle setting

## Troubleshooting

### Theme not updating in development
- **Issue**: Theme changes don't apply
- **Fix**: Check browser cache, refetch theme query, verify API response

### Theme not compiling during build
- **Issue**: `dist/public/theme.css` not generated
- **Fix**:
  - Verify DATABASE_URL is set
  - Check theme exists in database
  - Run manually: `npm run theme:compile`
  - Check build logs for errors

### Theme customizer showing in production
- **Issue**: Admin can still access `/admin/theme`
- **Fix**:
  - Verify `NODE_ENV=production` is set
  - Check `import.meta.env.PROD` returns true
  - Clear browser cache and rebuild

### Dark/light toggle not working
- **Issue**: User can't switch modes
- **Fix**:
  - Verify theme.css has both `:root` and `.dark` selectors
  - Check browser console for CSS loading errors
  - Verify `<link>` tag in HTML source
  - Check localStorage has `theme` key

### Colors not applying
- **Issue**: Theme colors don't match design
- **Fix**: Verify CSS variable names match theme keys (camelCase → kebab-case)

### Sidebar wrong color
- **Issue**: Sidebar uses incorrect theme
- **Fix**: Ensure sidebar-specific tokens defined in theme
