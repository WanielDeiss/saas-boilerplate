# Design System Developer Reference

**Quick reference guide for implementing UI components with bulletproof dark mode support**

---

## Table of Contents

1. [Semantic Color Token Reference](#semantic-color-token-reference)
2. [Common Patterns & Code Examples](#common-patterns--code-examples)
3. [Component Decision Tree](#component-decision-tree)
4. [Dark Mode Troubleshooting](#dark-mode-troubleshooting)
5. [Status & State Indicators](#status--state-indicators)
6. [Form Elements Best Practices](#form-elements-best-practices)
7. [Anti-Patterns to Avoid](#anti-patterns-to-avoid)

---

## Semantic Color Token Reference

### Complete Token Map

| Category | Token | Light Mode | Dark Mode | Usage |
|----------|-------|------------|-----------|-------|
| **Backgrounds** |
| | `bg-background` | White | Dark gray | Main page background |
| | `bg-card` | White | Slightly lighter dark | Card backgrounds |
| | `bg-popover` | White | Dark gray | Dropdowns, dialogs, tooltips |
| | `bg-primary` | Green/brand color | Adjusted green | Primary CTAs, active badges |
| | `bg-secondary` | Light gray | Dark gray | Secondary buttons, inactive states |
| | `bg-muted` | Very light gray | Darker gray | Disabled states, code blocks |
| | `bg-accent` | Light blue-gray | Dark blue-gray | Hover backgrounds |
| | `bg-destructive` | Red | Adjusted red | Error/danger backgrounds |
| **Text Colors** |
| | `text-foreground` | Near black | Near white | Primary text, headings |
| | `text-muted-foreground` | Gray | Light gray | Secondary text, placeholders |
| | `text-primary` | Green/brand | Adjusted green | Links, accent text, icons |
| | `text-primary-foreground` | White | Dark | Text on primary backgrounds |
| | `text-secondary-foreground` | Dark gray | Light gray | Text on secondary backgrounds |
| | `text-destructive` | Red | Light red | Error messages, delete actions |
| **Borders** |
| | `border` | Light gray | Dark gray | Default borders |
| | `border-input` | Medium gray | Medium-dark gray | Form element borders |
| | `border-primary-border` | Green | Adjusted green | Primary element borders |

### Quick Selection Guide

**Need to style...** | **Use this token:**
--- | ---
Page background | `bg-background`
Card/modal background | `bg-card`
Primary button | `bg-primary text-primary-foreground`
Secondary button | `bg-secondary text-secondary-foreground`
Heading text | `text-foreground`
Description text | `text-muted-foreground`
Link or icon | `text-primary`
Form input | `border-input bg-background text-foreground`
Error message | `text-destructive`
Border/divider | `border`

---

## Common Patterns & Code Examples

### 1. Cards with Proper Dark Mode

```tsx
// ✅ CORRECT
<Card className="hover-elevate">
  <CardHeader>
    <CardTitle>User Statistics</CardTitle>
  </CardHeader>
  <CardContent>
    <p className="text-muted-foreground">Description text here</p>
  </CardContent>
</Card>

// ❌ WRONG
<div className="bg-white border-gray-200 rounded-lg p-6">
  <h3 className="text-gray-900">User Statistics</h3>
  <p className="text-gray-600">Description text here</p>
</div>
```

### 2. Buttons with Variants

```tsx
// ✅ CORRECT - Using Button component
<Button variant="default">Primary Action</Button>
<Button variant="secondary">Secondary Action</Button>
<Button variant="ghost">Tertiary Action</Button>
<Button variant="destructive">Delete</Button>

// ❌ WRONG - Hardcoded colors
<button className="bg-blue-600 text-white">Click me</button>
```

### 3. Form Inputs

```tsx
// ✅ CORRECT - Using Input component
<div className="space-y-2">
  <Label htmlFor="email">Email</Label>
  <Input
    id="email"
    type="email"
    placeholder="you@example.com"
  />
  {error && <p className="text-sm text-destructive">{error}</p>}
</div>

// ⚠️ ACCEPTABLE - Native input with semantic tokens
<input
  type="text"
  className="h-10 w-full rounded-md border border-input bg-background px-3 text-foreground"
/>

// ❌ WRONG - Missing semantic tokens
<input
  type="text"
  className="border rounded px-3 py-2"
/>
```

### 4. Select Dropdowns

```tsx
// ✅ CORRECT - Using Radix UI Select component
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@shared/components/ui/select';

<Select value={value} onValueChange={setValue}>
  <SelectTrigger>
    <SelectValue placeholder="Choose an option" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="option1">Option 1</SelectItem>
    <SelectItem value="option2">Option 2</SelectItem>
  </SelectContent>
</Select>

// ⚠️ ACCEPTABLE - Native select with semantic tokens
<select className="px-3 py-2 border border-input bg-background text-foreground rounded-md">
  <option value="">Choose an option</option>
  <option value="1">Option 1</option>
</select>

// ❌ WRONG - Native select without semantic tokens
<select className="px-3 py-2 border rounded-md">
  <option value="">Choose an option</option>
</select>
```

### 5. Status Badges

```tsx
// ✅ CORRECT - Using Badge component
<Badge variant="default">Active</Badge>
<Badge variant="secondary">Pending</Badge>
<Badge variant="destructive">Failed</Badge>

// ❌ WRONG - Hardcoded colors
<span className="bg-green-100 text-green-800 px-2 py-1 rounded">Active</span>
```

### 6. Icons with Proper Colors

```tsx
// ✅ CORRECT
<Search className="h-4 w-4 text-muted-foreground" />
<TrendingUp className="h-4 w-4 text-primary" />
<Trash2 className="h-4 w-4 text-destructive" />

// ❌ WRONG
<Search className="h-4 w-4 text-gray-500" />
<TrendingUp className="h-4 w-4 text-blue-600" />
<Trash2 className="h-4 w-4 text-red-600" />
```

### 7. Tables with Hover States

```tsx
// ✅ CORRECT
<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Name</TableHead>
      <TableHead>Status</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow className="hover:bg-accent">
      <TableCell className="font-medium">John Doe</TableCell>
      <TableCell>
        <Badge variant="default">Active</Badge>
      </TableCell>
    </TableRow>
  </TableBody>
</Table>

// ❌ WRONG
<table>
  <thead className="bg-gray-50">
    <tr>
      <th className="text-gray-900">Name</th>
    </tr>
  </thead>
</table>
```

### 8. Loading States

```tsx
// ✅ CORRECT - Skeleton with semantic tokens
<div className="animate-pulse space-y-4">
  <div className="h-4 bg-muted rounded w-3/4"></div>
  <div className="h-4 bg-muted rounded w-1/2"></div>
</div>

// ✅ CORRECT - Spinner
<div className="flex items-center justify-center min-h-[400px]">
  <div className="text-center">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
    <p className="text-muted-foreground">Loading...</p>
  </div>
</div>

// ❌ WRONG
<div className="h-4 bg-gray-200 rounded"></div>
```

---

## Component Decision Tree

```
Need to add an element?
│
├─ Is there a component in client/src/shared/components/ui/?
│  ├─ YES → Use that component (e.g., Button, Input, Card)
│  └─ NO → Continue
│
├─ Is there a Radix UI primitive?
│  ├─ YES → Use Radix component (e.g., Select, Dialog, DropdownMenu)
│  └─ NO → Continue
│
├─ Need a standard HTML element?
│  ├─ Form input → Use <Input> component
│  ├─ Button → Use <Button> component
│  ├─ Select → Use Radix <Select> component
│  └─ Other → Use native element WITH semantic tokens
│
└─ Creating new component → Follow Component Implementation Standards
```

### Component Preferences

**Tier 1 - Always Use:**
- `<Button>` instead of `<button>`
- `<Input>` instead of `<input type="text">`
- `<Card>`, `<CardHeader>`, `<CardContent>` instead of `<div>` wrappers
- `<Badge>` instead of `<span>` with custom styling
- `<Table>`, `<TableRow>`, etc. instead of native `<table>`

**Tier 2 - Strongly Prefer:**
- Radix `<Select>` instead of native `<select>`
- Radix `<Dialog>` instead of custom modals
- Radix `<DropdownMenu>` instead of custom dropdowns
- Radix `<Tooltip>` instead of custom tooltips

**Tier 3 - Use When Necessary:**
- Native `<select>` with semantic tokens (only if Radix Select has constraints)
- Native `<input type="checkbox">` with semantic tokens (only if Switch doesn't fit)

---

## Dark Mode Troubleshooting

### Problem: Text is invisible in dark mode

**Diagnosis:** Using hardcoded text colors
```tsx
// ❌ Problem
<p className="text-gray-900">Some text</p>
```

**Solution:** Use semantic tokens
```tsx
// ✅ Fix
<p className="text-foreground">Some text</p>
// or
<p className="text-muted-foreground">Some text</p>
```

---

### Problem: Form inputs have no visible border in dark mode

**Diagnosis:** Using generic `border` without semantic tokens
```tsx
// ❌ Problem
<input className="border rounded px-3 py-2" />
```

**Solution:** Add semantic tokens
```tsx
// ✅ Fix
<input className="border border-input bg-background text-foreground rounded px-3 py-2" />
```

---

### Problem: Status badges are unreadable in dark mode

**Diagnosis:** Using hardcoded background/text colors
```tsx
// ❌ Problem
<span className="bg-green-100 text-green-800">Active</span>
```

**Solution:** Use Badge component
```tsx
// ✅ Fix
<Badge variant="default">Active</Badge>
```

---

### Problem: Icons have wrong color in dark mode

**Diagnosis:** Using Tailwind color classes
```tsx
// ❌ Problem
<Icon className="text-blue-600" />
```

**Solution:** Use semantic tokens
```tsx
// ✅ Fix
<Icon className="text-primary" />
// or
<Icon className="text-muted-foreground" />
```

---

### Problem: Card has no background in dark mode

**Diagnosis:** Using hardcoded white background
```tsx
// ❌ Problem
<div className="bg-white border rounded p-6">
```

**Solution:** Use semantic tokens or Card component
```tsx
// ✅ Fix
<Card>
  <CardContent>...</CardContent>
</Card>
// or
<div className="bg-card border rounded p-6">
```

---

## Status & State Indicators

### Standard Status Badges

```tsx
// User roles
<Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
  {user.role}
</Badge>

// Subscription status
<Badge variant={
  status === 'active' ? 'default' :
  status === 'past_due' ? 'destructive' :
  'secondary'
}>
  {status}
</Badge>

// Boolean states
<Badge variant={isVerified ? 'default' : 'secondary'}>
  {isVerified ? 'Verified' : 'Not Verified'}
</Badge>
```

### Custom Status Colors (Advanced)

**Only if Badge variants don't fit your use case:**

1. Add to `client/src/index.css`:
```css
:root {
  --status-trialing: 59 130 246; /* Blue in light mode */
}

.dark {
  --status-trialing: 96 165 250; /* Lighter blue in dark mode */
}
```

2. Add to `tailwind.config.ts`:
```ts
colors: {
  status: {
    trialing: "rgb(var(--status-trialing))",
  },
},
```

3. Use in component:
```tsx
<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-status-trialing/10 text-status-trialing">
  Trialing
</span>
```

---

## Form Elements Best Practices

### Input with Label and Error

```tsx
<div className="space-y-2">
  <Label htmlFor="email">Email address</Label>
  <Input
    id="email"
    type="email"
    placeholder="you@example.com"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    className={errors.email ? 'border-destructive' : ''}
  />
  {errors.email && (
    <p className="text-sm text-destructive">{errors.email}</p>
  )}
</div>
```

### Select with Label

```tsx
<div className="space-y-2">
  <Label htmlFor="role">User Role</Label>
  <Select value={role} onValueChange={setRole}>
    <SelectTrigger id="role">
      <SelectValue placeholder="Select a role" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="user">User</SelectItem>
      <SelectItem value="admin">Admin</SelectItem>
    </SelectContent>
  </Select>
</div>
```

### Form Layout

```tsx
<form onSubmit={handleSubmit} className="space-y-6">
  <div className="space-y-2">
    <Label htmlFor="name">Name</Label>
    <Input id="name" />
  </div>

  <div className="space-y-2">
    <Label htmlFor="email">Email</Label>
    <Input id="email" type="email" />
  </div>

  <div className="flex justify-end gap-2">
    <Button type="button" variant="secondary" onClick={onCancel}>
      Cancel
    </Button>
    <Button type="submit" disabled={isSubmitting}>
      {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Save Changes
    </Button>
  </div>
</form>
```

---

## Anti-Patterns to Avoid

### ❌ 1. Hardcoded Tailwind Colors

```tsx
// DON'T
<div className="bg-white text-gray-900 border-gray-200">
<button className="bg-blue-600 text-white">
<span className="text-green-600">Success</span>
```

### ❌ 2. Using `dark:` Variants for Standard Elements

```tsx
// DON'T - over-engineering
<div className="text-gray-900 dark:text-white">

// DO - use semantic tokens
<div className="text-foreground">
```

### ❌ 3. Custom Styled Elements Instead of Components

```tsx
// DON'T
<div className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
  Click me
</div>

// DO
<Button>Click me</Button>
```

### ❌ 4. Mixing Native and Component Elements

```tsx
// DON'T - inconsistent
<select>...</select>
<Input />
<button>...</button>

// DO - consistent
<Select>...</Select>
<Input />
<Button>...</Button>
```

### ❌ 5. Skipping Dark Mode Testing

```tsx
// DON'T - assume it works
export default function MyComponent() {
  return <div className="bg-white">Content</div>
}

// DO - test in both modes
// 1. Implement with semantic tokens
// 2. Toggle to dark mode in UI
// 3. Verify visibility and contrast
```

### ❌ 6. Creating Custom Status Badges

```tsx
// DON'T
<span className="bg-green-100 text-green-800 px-2 py-1 rounded-full">
  Active
</span>

// DO
<Badge variant="default">Active</Badge>
```

---

## Testing Workflow

### Pre-Deployment Checklist

Before pushing any UI changes:

1. **Visual Test:**
   - [ ] Open the affected page/component
   - [ ] Toggle to dark mode (sidebar footer or user menu)
   - [ ] Verify all elements are visible
   - [ ] Check hover states work

2. **Code Review:**
   - [ ] Search for `text-[color]-[number]` patterns
   - [ ] Search for `bg-[color]-[number]` patterns (except `bg-background`, `bg-card`, etc.)
   - [ ] Verify form inputs have `border-input bg-background text-foreground`
   - [ ] Verify icons use `text-primary` or `text-muted-foreground`

3. **Component Validation:**
   - [ ] Using `<Button>` not `<button>`
   - [ ] Using `<Input>` not `<input>`
   - [ ] Using `<Badge>` not `<span>` for status
   - [ ] Using `<Card>` not custom divs for cards

4. **Accessibility Check:**
   - [ ] Tab through interactive elements
   - [ ] Verify focus rings are visible
   - [ ] Check labels are associated with inputs

---

## Quick Reference Commands

### Search for Dark Mode Issues

```bash
# Find hardcoded text colors
grep -r "text-gray-\|text-blue-\|text-green-\|text-red-" client/src/app/features/

# Find hardcoded backgrounds
grep -r "bg-white\|bg-gray-\|bg-blue-\|bg-green-" client/src/app/features/

# Find native selects
grep -r "<select" client/src/app/features/

# Find native inputs without Input component
grep -r '<input' client/src/app/features/ | grep -v 'Input'
```

### Verify Semantic Token Usage

```bash
# Should return many results (good)
grep -r "text-foreground\|text-muted-foreground\|bg-background\|bg-card" client/src/

# Should return few/no results (good if few)
grep -r "text-gray-900\|bg-white" client/src/app/
```

---

## Additional Resources

- **Design Guidelines:** `/design_guidelines.md` - Complete design system documentation
- **Architecture:** `/docs/ARCHITECTURE.md` - Project architecture principles
- **Contributing:** `/docs/CONTRIBUTING.md` - How to add features
- **UI Components:** `/client/src/shared/components/ui/` - Browse existing components
- **Theme Config:** `/client/src/index.css` - CSS custom properties for theming
- **Tailwind Config:** `/tailwind.config.ts` - Tailwind theme configuration

---

**Last Updated:** 2025-11-10
