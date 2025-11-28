# UI Polish Standards

This document defines the motion language, loading states, empty states, and interaction patterns used across all features in the application. These standards ensure consistency, polish, and a production-ready user experience.

---

## 1. Motion Language

All animations should be smooth, purposeful, and consistent across the application.

### Core Animation Principles

- **fade-in**: New content appearing (300ms ease-out)
  - Used when: Content loads, modals appear, new items enter the DOM
  - Implementation: `animate-in fade-in duration-300`

- **slide-up**: Dialogs, sheets opening (200ms ease-out)
  - Used when: Dialogs, drawers, bottom sheets open
  - Implementation: `animate-in slide-in-from-bottom-4 duration-200`

- **scale-hover**: Interactive elements hover (150ms ease-in-out, scale-105)
  - Used when: User hovers over cards, buttons, clickable elements
  - Implementation: `transition-transform duration-150 hover:scale-105`

- **pulse**: Loading states (2s infinite)
  - Used when: Content is loading, placeholder states
  - Implementation: `animate-pulse`

- **smooth-transition**: All color/background changes (200ms ease-in-out)
  - Used when: Theme changes, hover states, focus states
  - Implementation: `transition-colors duration-200`

### Animation Guidelines

- Keep animations under 500ms for best perceived performance
- Use `ease-out` for entering elements
- Use `ease-in-out` for state changes
- Never animate layout properties (width, height) on large elements
- Prefer opacity and transform animations for performance

---

## 2. Loading State Standards

All features must implement appropriate loading states to provide feedback during data fetching.

### List/Grid Loading

**Pattern**: Skeleton components matching content shape

```tsx
<LoadingCard variant="list" />
// Displays a skeleton matching the list item structure
```

**When to use**: Loading contact lists, task lists, file grids, any repeating content

**Requirements**:
- Match the skeleton to the actual content structure
- Show 3-5 skeleton items to fill the viewport
- Use `animate-pulse` for the loading animation
- Maintain the same spacing and layout as real content

### Button Loading

**Pattern**: Spinner icon + disabled state

```tsx
<Button disabled={isLoading}>
  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
  Submit
</Button>
```

**When to use**: Form submissions, action buttons, any button that triggers async operations

**Requirements**:
- Disable the button during loading
- Show spinner icon to the left of text
- Keep button text visible (don't replace with "Loading...")
- Use `Loader2` icon from lucide-react with `animate-spin`

### Page Loading

**Pattern**: Full skeleton layout

```tsx
<div className="space-y-6">
  <Skeleton className="h-10 w-1/3" /> {/* Page title */}
  <div className="grid gap-4 md:grid-cols-4">
    <LoadingCard variant="stat" />
    <LoadingCard variant="stat" />
    <LoadingCard variant="stat" />
    <LoadingCard variant="stat" />
  </div>
  <LoadingCard variant="default" />
</div>
```

**When to use**: Initial page load, full page data refresh

**Requirements**:
- Skeleton should match the page structure
- Include skeletons for headers, stats, and main content areas
- Fade in actual content when loaded: `animate-in fade-in duration-500`

### Data Loading

**Pattern**: Skeleton cards/rows

```tsx
{isLoading ? (
  <div className="space-y-2">
    {[1, 2, 3, 4, 5].map((i) => (
      <LoadingCard key={i} variant="list" />
    ))}
  </div>
) : (
  // Actual content
)}
```

**When to use**: Table data, card grids, any structured data display

**Requirements**:
- Show appropriate number of skeletons to fill the visible area
- Use the correct variant (list, stat, default) for the content type
- Replace with actual content using a fade-in animation

---

## 3. Empty State Standards

Every feature must handle empty states gracefully with helpful messaging and clear next actions.

### Empty State Structure

All empty states must include:

1. **Icon**: Lucide icon, 48x48px, `text-muted-foreground`
2. **Heading**: `text-lg font-semibold`
3. **Description**: `text-sm text-muted-foreground`, max-width 448px (max-w-sm)
4. **Primary CTA button**: When applicable (action the user can take)

### Implementation

```tsx
<EmptyState
  icon={Inbox}
  title="No items yet"
  description="Get started by creating your first item"
  action={{
    label: "Create Item",
    onClick: handleCreate
  }}
/>
```

### Empty State Guidelines

**No Results State** (filtered/searched):
```tsx
<EmptyState
  icon={Search}
  title="No results found"
  description={`No results for "${searchTerm}"`}
  // No action - user should modify their search
/>
```

**No Data State** (fresh feature):
```tsx
<EmptyState
  icon={FeatureIcon}
  title="No [items] yet"
  description="Start by adding your first [item]"
  action={{
    label: "Add [Item]",
    onClick: handleAdd
  }}
/>
```

**Error State**:
```tsx
<EmptyState
  icon={AlertCircle}
  title="Something went wrong"
  description="We couldn't load this data. Please try again."
  action={{
    label: "Retry",
    onClick: handleRetry
  }}
/>
```

### Empty State Requirements

- Always center the content within its container
- Fade in the empty state: `animate-in fade-in duration-500`
- Use appropriate, relevant icons from lucide-react
- Keep descriptions concise (1-2 sentences max)
- Only show action button if there's a clear next step
- Use `text-muted-foreground` for icon and description to de-emphasize

---

## 4. Interaction Patterns

Consistent interaction patterns across all interactive elements.

### Hover States

**Standard hover**: Background color change
```tsx
className="transition-colors duration-200 hover:bg-accent"
```

**When to use**: List items, menu items, any selectable element

**Card hover**: Shadow and subtle lift
```tsx
className="hover:shadow-md transition-shadow duration-300"
// Or with lift:
className="hover:shadow-md transition-all duration-300 hover:-translate-y-1"
```

**When to use**: Cards, data items, clickable containers

### Focus States

**Standard focus ring**:
```tsx
className="focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
```

**Requirements**:
- Use `focus-visible` (not `focus`) to only show on keyboard navigation
- Always use the semantic `ring` color token
- Include ring offset for better visibility
- Never remove focus indicators

### Active States

**Standard active**: Scale down slightly
```tsx
className="active:scale-95 transition-transform duration-150"
```

**When to use**: Buttons, clickable cards, interactive elements that should provide tactile feedback

### Combined Interaction Pattern

For fully interactive elements (cards, buttons, list items):

```tsx
className="
  transition-all duration-200
  hover:bg-accent hover:shadow-md
  focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
  active:scale-95
  cursor-pointer
"
```

### Interaction Guidelines

- **Always** include transitions for smooth state changes
- **Always** provide hover feedback on interactive elements
- **Always** support keyboard navigation with focus states
- **Never** use `:focus` - always use `:focus-visible`
- **Never** remove cursor-pointer from clickable elements
- Use semantic color tokens (`bg-accent`, `text-primary`) instead of hardcoded colors
- Keep transition durations consistent:
  - Color changes: 200ms
  - Shadows: 300ms
  - Transforms: 150ms

---

## 5. Component-Specific Patterns

### Avatar Hover
```tsx
<Avatar className="transition-transform duration-200 group-hover:scale-110">
```

### Badge/Chip
```tsx
<Badge className="transition-colors duration-200">
```

### Input Focus
```tsx
<Input className="transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-ring" />
```

### Button Variants

All button variants should include:
- Transition for smooth state changes
- Proper focus-visible ring
- Active state feedback

### Card Interaction
```tsx
<Card className="hover:shadow-md transition-all duration-300 cursor-pointer hover:border-primary/50">
```

---

## 6. Accessibility Requirements

All interaction patterns must meet accessibility standards:

- **Focus indicators**: Always visible during keyboard navigation
- **Color contrast**: Minimum 4.5:1 for text, 3:1 for UI elements
- **Touch targets**: Minimum 44x44px for mobile
- **Keyboard navigation**: All interactive elements accessible via keyboard
- **Screen readers**: Proper ARIA labels and semantic HTML

---

## 7. Dark Mode Considerations

All animation and interaction patterns must work seamlessly in dark mode:

- Use semantic color tokens (never hardcoded colors)
- Test all hover/focus states in both light and dark mode
- Ensure sufficient contrast in both modes
- Verify shadows are visible in dark mode
- Use appropriate opacity values for overlays

---

## 8. Performance Best Practices

- Prefer CSS transforms and opacity for animations (GPU-accelerated)
- Avoid animating layout properties (width, height, margin, padding)
- Use `will-change` sparingly for complex animations
- Debounce expensive operations triggered by user interaction
- Batch DOM updates when possible
- Use React.memo() for components that render loading states

---

## Implementation Checklist

When implementing a new feature, verify:

- [ ] Loading states implemented for all async operations
- [ ] Empty states for no data scenarios
- [ ] Hover effects on all interactive elements
- [ ] Focus rings visible on keyboard navigation
- [ ] Active states provide tactile feedback
- [ ] Animations are smooth and purposeful (not distracting)
- [ ] Dark mode tested and works correctly
- [ ] Responsive behavior verified on mobile, tablet, desktop
- [ ] Accessibility requirements met
- [ ] Performance acceptable (no janky animations)
