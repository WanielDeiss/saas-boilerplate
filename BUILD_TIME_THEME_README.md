# Build-Time Theme System - Quick Reference

## What Changed?

The theme system now operates differently based on environment for better performance in production.

## TL;DR

- **Development**: Theme changes work at runtime (as before)
- **Production**: Theme compiled into static CSS at build time
- **To change production theme**: Update in dev → Deploy new build

## Development Mode

```bash
npm run dev
```

✅ Everything works as before:
- Admin can change theme at `/admin/theme`
- All API endpoints active
- Hot reload works
- Instant theme changes

## Production Mode

```bash
npm run build
npm start
```

✅ Optimized for performance:
- Theme baked into `dist/public/theme.css`
- No runtime CSS injection
- No API calls for theme loading
- Users can still toggle dark/light mode

❌ Theme customization disabled:
- `/admin/theme` shows disabled message
- Theme API endpoints return 404
- To change: Update in dev → Build → Deploy

## How to Change Theme in Production

### Step 1: Development
```bash
npm run dev
# Open http://localhost:5000/admin/theme
# Select/generate theme
# Click "Apply Theme"
```

### Step 2: Build
```bash
npm run build
# → Theme compiled from database
# → dist/public/theme.css generated
```

### Step 3: Deploy
```bash
npm start
# Production app now uses new theme!
```

## Files Created

1. **`scripts/compile-theme.ts`**
   - Reads theme from database
   - Generates static CSS file
   - Runs during `npm run build`

2. **`server/shared/middleware/production-only.ts`**
   - Blocks theme endpoints in production
   - Returns helpful 404 messages

3. **`vite-plugin-theme-css.ts`**
   - Injects `<link>` to theme.css in production HTML

## Files Modified

1. **`server/features/settings/settings.routes.ts`**
   - Added production blocks to theme endpoints

2. **`client/src/app/features/settings/ThemeCustomizer.tsx`**
   - Hides UI in production mode

3. **`client/src/shared/components/layouts/AppSidebar.tsx`**
   - Hides theme settings link in production

4. **`client/src/shared/hooks/use-app-theme.tsx`**
   - Skips API call in production
   - Uses static CSS instead

5. **`package.json`**
   - Updated build script: `vite build && tsx scripts/compile-theme.ts && esbuild...`
   - Added: `npm run theme:compile` command

6. **`vite.config.ts`**
   - Added theme CSS injection plugin

7. **`docs/THEME_SYSTEM.md`**
   - Updated with environment-specific behavior

## Testing

### Test Development
```bash
NODE_ENV=development npm run dev
# ✓ /admin/theme accessible
# ✓ Theme changes work
# ✓ API endpoints respond
```

### Test Production
```bash
npm run build
NODE_ENV=production npm start
# ✓ /admin/theme shows disabled message
# ✓ Theme API endpoints return 404
# ✓ theme.css loaded
# ✓ Dark/light toggle works
```

### Verify Build
```bash
npm run build
ls dist/public/theme.css  # Should exist
cat dist/public/theme.css # Should have :root and .dark
cat dist/public/index.html | grep theme.css # Should find <link>
```

## Benefits

### Development
- ✅ Hot reload
- ✅ Rapid iteration
- ✅ Full theme customization
- ✅ Theme history

### Production
- ✅ Better performance (no runtime CSS injection)
- ✅ Smaller bundle (no theme code in frontend)
- ✅ Faster load (no API call)
- ✅ Static assets (CDN cacheable)
- ✅ Secure (no unauthorized changes)

## Important Notes

1. **Dark/light toggle still works in production**
   - Switches between `:root` and `.dark` CSS
   - No API calls needed

2. **Theme must exist in database before build**
   - Compiler reads from `appSettings` table
   - Falls back to default theme if none exists

3. **Environment variable required**
   - Production: `NODE_ENV=production`
   - Development: `NODE_ENV=development`

4. **Backwards compatible**
   - Existing features work as before
   - No breaking changes for users

## Quick Commands

```bash
# Development with hot reload
npm run dev

# Build with theme compilation
npm run build

# Run production server
npm start

# Manually compile theme (optional)
npm run theme:compile

# Type check
npm run check
```

## Need Help?

See full documentation in:
- `docs/THEME_SYSTEM.md` - Complete theme system documentation
- `scripts/compile-theme.ts` - Build-time compiler with comments
- `server/shared/middleware/production-only.ts` - Middleware logic

## Summary

This implementation creates a **best-of-both-worlds** theme system:

- **Development**: Full customization with runtime changes
- **Production**: Optimized static CSS with no overhead

The workflow is simple: **Update in dev → Deploy new build**.

Theme changes in production now require a deployment, but this is intentional for:
- Better performance
- Security
- Controlled releases
- Static asset optimization
