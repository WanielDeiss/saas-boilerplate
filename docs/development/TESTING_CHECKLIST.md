# Theme and Sidebar Bugfixes - Testing Checklist

## Manual Testing Guide

This checklist covers all fixes implemented in the theme and sidebar bugfix initiative (2025-11-14).

### Bug Fix 1: Sidebar Minimized Width
- [ ] Open the application
- [ ] Click the sidebar minimize button
- [ ] Verify sidebar width is 64px (4rem) when minimized
- [ ] Verify icons are clearly visible with adequate padding
- [ ] Verify no icon clipping occurs

### Bug Fix 2: Sidebar Background Color Respects Theme
- [ ] Go to Settings > Theme
- [ ] Apply different preset themes (Zinc, Cyan, Violet, Rose, etc.)
- [ ] Verify sidebar background color changes with each theme
- [ ] Verify sidebar foreground text color changes appropriately
- [ ] Test both light and dark modes for each theme

### Bug Fix 3: Dark Mode Toggle Visibility
- [ ] Login as admin user
- [ ] Go to Settings > Theme
- [ ] Toggle "Allow user theme control" OFF
- [ ] Verify dark mode toggle button disappears from sidebar
- [ ] Toggle "Allow user theme control" ON
- [ ] Verify dark mode toggle button appears in sidebar

### Bug Fix 4: Dark Mode Toggle Functionality
- [ ] Ensure "Allow user theme control" is enabled
- [ ] Click the dark mode toggle button
- [ ] Verify theme switches between light and dark
- [ ] Verify toggle icon changes (Moon <-> Sun)
- [ ] Verify all colors update correctly
- [ ] Refresh page and verify theme persists

### Bug Fix 5: Avatar Image Rendering
- [ ] **With Valid Avatar URL:**
  - [ ] Verify user avatar image displays correctly
  - [ ] Verify border appears correctly in light mode
  - [ ] Verify border appears correctly in dark mode

- [ ] **Without Avatar URL:**
  - [ ] Verify fallback initials display (first letter of name)
  - [ ] Verify fallback background color is visible
  - [ ] Verify initials are centered and readable

- [ ] **With Broken Avatar URL:**
  - [ ] Verify NO broken image icon appears
  - [ ] Verify fallback initials display instead
  - [ ] Check browser console for no errors

### Bug Fix 6: Theme Propagation to All Users
- [ ] **Setup:** Open app in two different browser windows/tabs
  - Window A: Login as admin
  - Window B: Login as regular user (or same user)

- [ ] **Test Immediate Propagation:**
  - [ ] In Window A (admin), apply a new theme
  - [ ] In Window B, wait up to 1 minute
  - [ ] Verify theme updates in Window B

- [ ] **Test Focus-Based Refetch:**
  - [ ] In Window A, apply a different theme
  - [ ] Switch focus to Window B (click on it)
  - [ ] Verify theme updates immediately or within seconds

- [ ] **Test Polling:**
  - [ ] In Window A, apply a theme
  - [ ] Leave Window B idle (no focus changes)
  - [ ] Wait up to 2 minutes
  - [ ] Verify theme updates in Window B

### Bug Fix 7: Generated Themes Include Sidebar Colors
- [ ] Go to Settings > Theme
- [ ] Click "Generate Random Theme"
- [ ] Apply the generated theme
- [ ] Verify sidebar background color changes
- [ ] Verify sidebar text color is readable
- [ ] Generate multiple random themes and verify sidebar colors are unique each time

### Bug Fix 8: All Preset Themes Include Sidebar Colors
For each preset theme (Zinc, Cyan, Violet, Rose, Blue, Green, Orange, Red, Slate, Stone, Gray, Neutral):

- [ ] Apply the preset theme
- [ ] Verify sidebar background color is appropriate
- [ ] Verify sidebar text is readable
- [ ] Switch to dark mode
- [ ] Verify sidebar dark mode colors are appropriate
- [ ] Verify sidebar text remains readable

## Cross-Browser Testing

Repeat all tests in:
- [ ] Chrome/Chromium
- [ ] Firefox
- [ ] Safari (if available)
- [ ] Edge

## Accessibility Testing

- [ ] Verify all sidebar text meets WCAG contrast requirements
- [ ] Verify dark mode toggle has descriptive aria-label
- [ ] Verify avatar fallback initials are visible to screen readers
- [ ] Test keyboard navigation through themed components

## Performance Testing

- [ ] Open DevTools Performance tab
- [ ] Apply multiple themes in quick succession
- [ ] Verify no memory leaks
- [ ] Verify theme switching is smooth (< 100ms)
- [ ] Verify no layout shifts occur during theme changes

## Regression Testing

- [ ] Verify all previous functionality still works:
  - [ ] User authentication
  - [ ] Dashboard widgets
  - [ ] Settings tabs
  - [ ] Subscription management
  - [ ] Support chat widget
  - [ ] All navigation links

## Production Build Testing

After running `npm run build`:

- [ ] Start production server with `npm run start`
- [ ] Repeat all core functionality tests
- [ ] Verify no console errors
- [ ] Verify CSS is properly bundled
- [ ] Verify theme CSS variables are applied

## Known Limitations

Document any issues found during testing:

1. _[Add any issues found here]_
2. _[Add any issues found here]_

## Sign-Off

- [ ] All critical tests passed
- [ ] No regressions detected
- [ ] Documentation reviewed
- [ ] Ready for deployment

**Tested by:** _________________

**Date:** _________________

**Notes:** _________________
