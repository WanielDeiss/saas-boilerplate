# Design Guidelines: NoCodeReviews SaaS Boilerplate

## Design Approach

**Selected Framework:** Design System Approach with Modern SaaS Aesthetics

**Primary References:** Linear (developer-focused clarity), Stripe (billing trust), Vercel Dashboard (modern efficiency)

**Design Principles:**
1. **Professional Clarity** - Information hierarchy drives every layout decision
2. **Trustworthy Simplicity** - Clean interfaces build confidence, especially in billing contexts
3. **Efficient Interactions** - Minimize cognitive load, maximize user productivity
4. **Scalable Foundation** - Generic enough to adapt to any SaaS vertical

---

## Typography System

### Font Families
- **Primary:** Inter (via Google Fonts CDN)
  - Headings: 600 (Semibold), 700 (Bold)
  - Body: 400 (Regular), 500 (Medium)
- **Monospace:** JetBrains Mono (for code snippets, API keys, technical data)
  - Weight: 400

### Type Scale
- **Hero/Landing H1:** text-5xl (48px), font-bold, leading-tight
- **Dashboard H1:** text-3xl (30px), font-semibold, leading-tight
- **Section Headers (H2):** text-2xl (24px), font-semibold
- **Card Headers (H3):** text-lg (18px), font-semibold
- **Body Text:** text-base (16px), font-normal, leading-relaxed
- **Secondary Text:** text-sm (14px), font-medium
- **Captions/Labels:** text-xs (12px), font-medium, uppercase tracking-wide

---

## Layout System

### Spacing Primitives
**Core Units:** 2, 4, 8, 16, 24, 32 (Tailwind units)

**Application:**
- Component internal padding: p-4, p-6, p-8
- Section spacing: py-16, py-24, py-32
- Card gaps: gap-4, gap-6
- Form field spacing: space-y-4
- Grid gaps: gap-6, gap-8

### Container Strategy
- **Max-width Containers:**
  - Landing pages: max-w-7xl (1280px)
  - Dashboard content: max-w-6xl (1152px)
  - Forms/Settings: max-w-2xl (672px)
  - Chat interfaces: max-w-4xl (896px)

### Grid Patterns
- **Dashboard Cards:** grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- **Feature Showcases:** grid grid-cols-1 md:grid-cols-2 gap-8
- **Settings Tabs:** Single column on mobile, horizontal tabs on desktop

---

## Component Library

### Navigation

**Header (Global)**
- Fixed top navigation: h-16, border-b
- Logo left, navigation center, user menu right
- Main nav links: hover state with underline transition
- Mobile: Hamburger menu with slide-in drawer (MobileNav component)

**Dashboard Sidebar** (Optional for complex apps)
- w-64 fixed sidebar on desktop
- Collapsible to w-16 (icon-only mode)
- Hidden on mobile (hidden md:flex), replaced by MobileNav
- Full-height drawer on mobile using Sheet component (MobileNav)

**User Menu (Dropdown)**
- Avatar + Name trigger
- Dropdown items: Profile, Settings, Billing, Logout
- Language switcher at bottom

### Cards & Containers

**Standard Card**
- Subtle border, rounded-lg (consistent with implementation)
- p-6 padding
- Hover state: subtle shadow lift
- Header: flex justify-between items-center mb-4

**Card Title Sizes** (using size variants):
- `size="sm"`: text-lg - For cards in grids and compact layouts
- `size="md"`: text-xl - Default size for standard cards
- `size="lg"`: text-2xl - For prominent hero cards

**Dashboard Widget Card**
- Metric cards: Large number display, small label, optional trend indicator
- Status cards: Icon + Title + Description + Action button
- Chart cards: Header + Chart area + Footer legend

**Pricing Cards**
- Three-column layout (Free, Pro, Enterprise)
- Highlighted "Recommended" tier with border accent
- Feature list with checkmark icons
- Bottom-aligned CTA buttons

### Forms & Inputs

**Form Layout**
- Vertical stacking: space-y-6
- Label above input: text-sm font-medium mb-2
- Input height: h-9 (matches buttons and icons)
- Focus states: ring-2 outline-none
- Error messages: text-sm text-destructive mt-1

**Form Error States** (NEW):
- Use Input component with `error` prop for visual feedback
- Error border: border-destructive with focus-visible:ring-destructive
- Error messages display below input with role="alert"
- ARIA attributes: aria-invalid and aria-describedby automatically added
- Example:
```tsx
<Input
  id="email"
  error={!!errors.email}
  errorMessage={errors.email}
  value={email}
  onChange={handleChange}
/>
```

**Input Variants**
- Text inputs: Full-width, rounded-md, px-4
- Textareas: min-h-32, resize-vertical
- Selects: Custom styled with chevron icon
- Checkboxes/Radios: Radix UI primitives with custom styling

**Buttons**
- **Primary:** Solid background, white text, min-h-9, px-4, rounded-md, font-medium
- **Secondary:** Border style, transparent background
- **Ghost:** No border, minimal hover background
- **Sizes:** sm (min-h-8 px-3), default (min-h-9 px-4), lg (min-h-10 px-8)
- **Note:** Heights use min-h to accommodate dynamic content from AI or long text

### AI Chat Widget

**Floating Widget**
- Bottom-right position: bottom-4 right-4
- Closed state: Circular button, w-14 h-14, shadow-lg
- Open state: Card w-96, h-[600px], flex flex-col
- Message bubbles: User (right-aligned), Assistant (left-aligned)
- Input bar: Sticky bottom, h-16, px-4

**Message Styling**
- User messages: Solid background, rounded-lg, max-w-xs, ml-auto
- AI messages: Border style, rounded-lg, max-w-sm
- Typing indicator: Three animated dots
- Quick action buttons: Pill-shaped, text-xs, px-3 py-1.5

### Data Display

**Tables**
- Striped rows or border-bottom separation
- Header: font-semibold, uppercase, text-xs, tracking-wide
- Row height: h-12 minimum
- Action column: Right-aligned, icon buttons

**Status Badges**
- Pill shape: rounded-full, px-3 py-1, text-xs, font-medium
- States: Active (green), Canceled (gray), Past Due (amber), Unpaid (red)

**Progress Indicators**
- Usage bars: h-2, rounded-full, with percentage label
- Loading states: Skeleton screens with pulse animation

**Empty States** (NEW):
- Component: EmptyState from @/shared/components/ui/empty-state
- Structure: Icon (48x48px in muted circle) + Title + Description + Optional CTA
- Icon container: rounded-full bg-muted p-6 mb-4
- Icon: h-12 w-12 text-muted-foreground
- Title: text-lg font-semibold mb-2
- Description: text-sm text-muted-foreground max-w-sm mb-6
- Action button: Optional, uses Button component variant="default"
- Example usage:
```tsx
<EmptyState
  icon={TrendingUp}
  title="No Activity Yet"
  description="Start using your dashboard to see metrics and insights appear here."
  action={{
    label: "Get Started",
    onClick: () => navigate('/settings'),
  }}
/>
```

---

## Page-Specific Layouts

### Landing Page
**Structure:**
1. **Hero Section** (h-screen or min-h-[600px])
   - Large headline, subheadline, dual CTAs (primary + secondary)
   - Hero image/illustration on right (60% width on desktop)
   - Optional: Social proof badges below CTAs

2. **Features Grid** (py-24)
   - 3-column grid on desktop, single column mobile
   - Icon + Title + Description per feature
   - Subtle hover lift effect

3. **Pricing Section** (py-24)
   - Three-tier comparison cards
   - Centered, max-w-6xl container
   - Feature comparison table below cards

4. **Trust Section** (py-16)
   - Customer logos or testimonials
   - 2-3 column layout
   - Quote style testimonials with avatar + name + role

5. **CTA Banner** (py-16)
   - Full-width background treatment
   - Centered headline + button
   - Final conversion opportunity

**Footer**
- Four-column layout: Product, Company, Resources, Legal
- Newsletter signup in first column
- Social links + copyright at bottom

### Dashboard
**Layout:**
- Welcome header: h-32, flex items-center justify-between
- Greeting: "Welcome back, [Name]"
- Quick stats row: 3-4 metric cards
- Main content: 2-column or 3-column grid of feature cards
- Subscription status card: Prominent placement, expandable details

### Settings Pages
**Tab Navigation:**
- Horizontal tabs on desktop, vertical stack on mobile
- Tab sections: Profile | Account | Billing
- Active tab: Underline indicator
- Content area: max-w-2xl, px-8 py-6

**Profile Settings:**
- Avatar upload: Circular preview, 96x96, center-aligned
- Form fields: Two-column on desktop (First Name | Last Name)
- Save button: Bottom-right, sticky position

**Billing Settings:**
- Current plan card at top: Large badge + details
- Action buttons: Upgrade, Manage, Cancel (hierarchical spacing)
- Usage meter: Progress bar + label
- Invoice history table below

### AI Agent Dashboard
**Layout:**
- Split view: Sidebar (w-80) + Main area
- Sidebar: Model selector dropdown, conversation history
- Main area: Chat interface with streaming responses
- Provider switcher: Pills at top (OpenAI | Anthropic | Google)
- Code blocks: Syntax highlighted, copy button in header

---

## Dark Mode Guidelines

### Implementation Strategy

**Theme System:** Class-based dark mode using Tailwind CSS with CSS custom properties

**How It Works:**
- ThemeProvider component manages theme state (light/dark/system)
- Theme toggle in sidebar footer and user dropdown menu
- `.dark` class applied to `<html>` element triggers all dark mode overrides
- All colors defined as CSS custom properties in `client/src/index.css`

### Semantic Color Tokens

**CRITICAL RULE:** ✅ **ALWAYS use semantic tokens** | ❌ **NEVER use hardcoded Tailwind colors**

#### Token Reference Table

| Token | Usage | Example Use Cases |
|-------|-------|-------------------|
| `bg-background` | Page/main backgrounds | body, main containers |
| `bg-card` | Card backgrounds | Card components, modals |
| `bg-popover` | Overlay backgrounds | Dropdowns, dialogs, tooltips |
| `bg-primary` | Primary action backgrounds | CTA buttons, active badges |
| `bg-secondary` | Secondary action backgrounds | Secondary buttons, inactive badges |
| `bg-muted` | Subtle backgrounds | Disabled states, code blocks |
| `bg-accent` | Hover backgrounds | Table row hover, menu item hover |
| `text-foreground` | Primary text | Headings, body text, labels |
| `text-muted-foreground` | Secondary text | Descriptions, placeholders, captions |
| `text-primary` | Accent text | Links, highlighted text, icons |
| `text-primary-foreground` | Text on primary bg | Button text, badge text |
| `text-secondary-foreground` | Text on secondary bg | Secondary button text |
| `text-destructive` | Error/danger text | Error messages, delete actions |
| `border` | Default borders | Card borders, dividers |
| `border-input` | Form element borders | Input, Select, Textarea borders |

### Common Mistakes to Avoid

❌ **DON'T DO THIS:**
```tsx
// Hardcoded colors - will not adapt to dark mode
<div className="bg-white text-gray-900 border-gray-200">
<button className="bg-blue-600 text-white">Click me</button>
<span className="text-green-600">Success</span>
<div className="bg-green-100 text-green-800">Status badge</div>
```

✅ **DO THIS INSTEAD:**
```tsx
// Semantic tokens - automatically adapts to dark mode
<div className="bg-background text-foreground border">
<button className="bg-primary text-primary-foreground">Click me</button>
<span className="text-primary">Success</span>
<Badge variant="default">Status badge</Badge>
```

### Form Elements & Dark Mode

**Native HTML Elements:**
When using native HTML elements (not Radix UI components), you MUST include semantic color tokens:

```tsx
// ✅ CORRECT: Native select with semantic tokens
<select className="px-3 py-2 border border-input bg-background text-foreground rounded-md">
  <option value="">Choose...</option>
</select>

// ❌ WRONG: Missing color tokens
<select className="px-3 py-2 border rounded-md">
  <option value="">Choose...</option>
</select>
```

**Radix UI Components:**
Prefer Radix UI components (from `@shared/components/ui/`) over native elements:
- Select component (instead of `<select>`)
- Dialog component (instead of native modal)
- Dropdown Menu (instead of custom dropdowns)

These components already use semantic tokens internally.

### Icon Colors

**Default Icon Color:** Use `text-muted-foreground` for most icons

**Accent Icons:** Use `text-primary` for emphasized icons

**Action Icons:** Use `text-destructive` for delete/remove actions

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

### Status Badges & Indicators

**Use Badge Component Variants:**
- `variant="default"` → Active/positive states (green in light, adapts to dark)
- `variant="secondary"` → Neutral/inactive states (gray)
- `variant="destructive"` → Error/danger states (red)

```tsx
// ✅ CORRECT
<Badge variant="default">Active</Badge>
<Badge variant="secondary">Inactive</Badge>
<Badge variant="destructive">Error</Badge>

// ❌ WRONG
<span className="bg-green-100 text-green-800">Active</span>
<span className="bg-gray-100 text-gray-800">Inactive</span>
```

### Dark Mode Testing Checklist

**Before marking any feature complete, verify:**
- [ ] Toggle to dark mode in the UI (sidebar footer or user menu)
- [ ] All text is readable (no invisible or low-contrast text)
- [ ] Form inputs have visible borders and backgrounds
- [ ] Hover states are visible on interactive elements
- [ ] Status badges are readable in both modes
- [ ] Icons maintain appropriate contrast
- [ ] No hardcoded Tailwind colors (`text-[color]-[number]` or `bg-[color]-[number]`)
- [ ] Cards and containers have appropriate backgrounds

### Using `dark:` Variants (Advanced)

**When to use `dark:` prefixes:** RARELY. Only for decorative elements or special cases.

The semantic token system handles 99% of dark mode needs automatically. Use `dark:` variants ONLY for:
- Decorative borders or shadows with specific color requirements
- Avatar rings or overlays
- Special visual effects that need different treatment in dark mode

```tsx
// ✅ Acceptable use case (decorative border on avatar)
<div className="after:border-black/10 dark:after:border-white/10">

// ❌ Don't use for standard UI elements
<div className="text-gray-900 dark:text-white"> // Use text-foreground instead
```

### Elevation System

The boilerplate includes a sophisticated elevation system that automatically adapts to dark mode:

**Utility Classes:**
- `hover-elevate` → Subtle shadow on hover
- `active-elevate-2` → Pressed state shadow
- `hover:bg-accent` → Hover background (adapts to theme)

These use CSS custom properties that adjust based on theme.

---

## Responsive Strategy

### Breakpoints
- Mobile: < 640px (sm)
- Tablet: 640px - 1024px (md-lg)
- Desktop: > 1024px (xl+)

### Mobile Adaptations
- Stack all multi-column layouts to single column
- **Mobile Navigation Pattern** (NEW):
  - Use MobileNav component (Sheet-based drawer)
  - Hamburger menu in header (Menu icon, md:hidden)
  - Desktop sidebar hidden on mobile (hidden md:flex)
  - Touch-friendly targets (min h-11 for tap areas)
  - Full navigation list in drawer with ScrollArea
  - Auto-close on navigation
- Full-width buttons and cards
- Reduce heading sizes by 1 step
- Increase touch target sizes (min h-11 for mobile, h-9 for desktop)
- Hide non-essential sidebar content

---

## Animations & Transitions

**Minimal Motion Philosophy** - Animations enhance, never distract

**Approved Transitions:**
- Button hover: transform scale-105, duration-200
- Card hover: shadow-md lift, duration-300
- Page transitions: fade-in, duration-400
- Dropdown menus: slide-down, duration-200
- Loading states: pulse animation

**Avoid:**
- Auto-playing carousels
- Parallax scrolling
- Excessive page animations
- Animated backgrounds

---

## Component Implementation Standards

### Pre-Implementation Checklist

Before creating or modifying any UI component, ensure:

1. ✅ **Uses semantic color tokens** - No hardcoded Tailwind colors like `text-blue-600` or `bg-green-100`
2. ✅ **Tested in dark mode** - Toggle theme and verify visibility/contrast
3. ✅ **Uses elevation system** - Apply `hover-elevate` for interactive elements
4. ✅ **Follows spacing primitives** - Use p-4, p-6, gap-4, gap-6 (not arbitrary values)
5. ✅ **Includes focus states** - All interactive elements have `focus-visible:ring-2`
6. ✅ **Has accessible labels** - ARIA labels or sr-only text for icon-only buttons
7. ✅ **Uses Radix UI when available** - Prefer component library over custom implementations

### Component Selection Guide

**When to use Radix UI components vs. native HTML:**

| Element Type | Prefer | Alternative | Reason |
|--------------|--------|-------------|---------|
| Select dropdown | Radix `<Select>` | Native `<select>` | Better styling control, consistent dark mode |
| Modal/Dialog | Radix `<Dialog>` | Custom modal | Accessibility, focus trap, animations |
| Dropdown menu | Radix `<DropdownMenu>` | Custom dropdown | Keyboard navigation, positioning |
| Tooltip | Radix `<Tooltip>` | Custom tooltip | Positioning, delay, accessibility |
| Toggle | Radix `<Switch>` | Checkbox styled | Better UX for on/off states |
| Text input | `<Input>` component | Native `<input>` | Consistent styling |
| Button | `<Button>` component | Native `<button>` | Variant system, consistent styling |

**Exception:** Use native elements when:
- Server-side rendering requires it
- Progressive enhancement is critical
- MUST add semantic color tokens if using native elements

### Status Color System

**For standard statuses, use Badge variants:**
```tsx
<Badge variant="default">Active</Badge>      // Green-ish (primary color)
<Badge variant="secondary">Inactive</Badge>  // Gray
<Badge variant="destructive">Failed</Badge>  // Red
```

**For custom statuses, add to theme:**

1. Define CSS custom property in `client/src/index.css`:
```css
:root {
  --status-trialing: 59 130 246; /* Blue */
}
.dark {
  --status-trialing: 96 165 250; /* Lighter blue for dark mode */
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

3. Use in components:
```tsx
<span className="bg-status-trialing/10 text-status-trialing">Trialing</span>
```

### Adding New UI Components

**Step-by-step process:**

1. **Check if component exists** in `client/src/shared/components/ui/`
2. **Check Radix UI library** - Is there a primitive you can style?
3. **Create component file** in `client/src/shared/components/ui/[component-name].tsx`
4. **Import semantic tokens** - Use Tailwind classes with semantic tokens
5. **Add variants** using `class-variance-authority` (cva) if multiple styles needed
6. **Test in dark mode** - Toggle theme and verify
7. **Add to barrel export** in `client/src/shared/components/ui/index.ts` (if it exists)

**Example component structure:**
```tsx
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@shared/lib/utils"

const componentVariants = cva(
  "base classes with semantic tokens",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary: "bg-secondary text-secondary-foreground",
      },
      size: {
        sm: "text-sm p-2",
        md: "text-base p-4",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
)

interface ComponentProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof componentVariants> {}

const Component = React.forwardRef<HTMLDivElement, ComponentProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(componentVariants({ variant, size }), className)}
        {...props}
      />
    )
  }
)
Component.displayName = "Component"

export { Component }
```

### Form Validation Patterns

**Always use Zod for validation:**
```tsx
import { z } from "zod"

const formSchema = z.object({
  email: z.string().email("Invalid email address"),
  name: z.string().min(2, "Name must be at least 2 characters"),
})
```

**Display errors below inputs:**
```tsx
{errors.email && (
  <p className="text-sm text-destructive mt-1">{errors.email}</p>
)}
```

### Loading States

**Use consistent loading patterns:**

**Skeleton Component** (Recommended):
- Use Skeleton component from @/shared/components/ui/skeleton
- Automatically includes animate-pulse and bg-muted
```tsx
import { Skeleton } from "@/shared/components/ui/skeleton";

// Card skeleton
<Card>
  <CardHeader>
    <Skeleton className="h-4 w-[250px]" />
  </CardHeader>
  <CardContent>
    <Skeleton className="h-8 w-full mb-2" />
    <Skeleton className="h-4 w-3/4" />
  </CardContent>
</Card>
```

**Manual Skeleton Screens** (when Skeleton component isn't suitable):
```tsx
<div className="animate-pulse space-y-4">
  <div className="h-4 bg-muted rounded w-3/4"></div>
  <div className="h-4 bg-muted rounded w-1/2"></div>
</div>
```

**Spinner:**
```tsx
<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
```

**Button Loading State:**
```tsx
import { Loader2 } from "lucide-react";

<Button disabled={isLoading}>
  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
  {isLoading ? "Loading..." : "Submit"}
</Button>
```

---

## Accessibility Standards

- **Keyboard Navigation:** All interactive elements focusable, visible focus rings
- **Screen Readers:** Semantic HTML, ARIA labels where needed
- **Contrast:** Minimum 4.5:1 for text, 3:1 for UI components
- **Form Labels:** Always visible, properly associated with inputs
- **Error Messaging:** Clear, actionable, announced to screen readers

---

## Images

**Hero Section:** Large hero image showing a clean dashboard interface or abstract tech illustration (1200x800px recommended). Position on right side of hero, 50-60% width on desktop, full-width on mobile.

**Feature Icons:** Use Heroicons (via CDN) for all interface icons - outline style for general UI, solid style for filled states.

**Avatar Placeholders:** Use initials with subtle gradient backgrounds when no avatar uploaded.

**Empty States:** Simple illustrations for empty dashboards, no subscriptions, etc. (400x300px, centered).