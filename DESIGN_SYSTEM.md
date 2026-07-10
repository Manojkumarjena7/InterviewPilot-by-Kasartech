# InterviewPilot Design System

## Overview

InterviewPilot v1.1 features a modern, professional design system inspired by leading SaaS platforms like Linear, Notion, Vercel, and Stripe. The system emphasizes clarity, accessibility, and visual hierarchy.

## Color Palette

### Primary Colors
- **Primary Blue** (`#0ea5e9`): Main action color, focus states, active navigation
- **Secondary Purple** (`#a855f7`): Accents, secondary actions

### Semantic Colors
- **Success Green** (`#22c55e`): Positive states, confirmations
- **Warning Amber** (`#eab308`): Warnings, requires attention
- **Danger Red** (`#ef4444`): Destructive actions, errors
- **Neutral Grays** (`#fafafa` → `#171717`): Text, backgrounds, borders

### Usage
```tsx
// Primary actions
<Button variant="primary">Create</Button>

// Success states
<Badge variant="success">Completed</Badge>

// Danger zone
<Button variant="danger">Delete</Button>
```

## Typography

### Scale
- **Display** - 48px, 3rem (h1)
- **Heading 1** - 36px, 2.25rem (h2)
- **Heading 2** - 30px, 1.875rem (h3)
- **Heading 3** - 24px, 1.5rem (h4)
- **Body Large** - 16px, 1rem (lg)
- **Body** - 14px, 0.875rem (base, sm)
- **Small** - 12px, 0.75rem (xs)
- **Tiny** - 11px, 0.6875rem (2xs)

### Font Family
- **Sans Serif**: System fonts (system-ui, -apple-system, sans-serif)
- **Monospace**: ui-monospace, monospace (for code)

### Weight
- **Bold** (700): Headlines, critical content
- **Semibold** (600): Section headers, labels
- **Medium** (500): Form labels, emphasized text
- **Regular** (400): Body text, descriptions

## Spacing Scale

Consistent 4px base unit for rhythm and alignment:
- `0.25rem` (1px) - Minimal spacing
- `0.5rem` (2px) - Tight spacing
- `1rem` (4px) - Small spacing
- `1.5rem` (6px) - Default spacing
- `2rem` (8px) - Medium spacing
- `3rem` (12px) - Comfortable spacing
- `4rem` (16px) - Section spacing
- `6rem` (24px) - Major sections

## Border Radius

- **sm** - `0.375rem` (3px): Small buttons, subtle elements
- **md** - `0.5rem` (4px): Default for most components
- **lg** - `0.75rem` (6px): Cards, major components
- **xl** - `1rem` (8px): Larger components, modals
- **2xl** - `1.5rem` (12px): Large cards, sections
- **full** - `9999px` - Fully rounded badges, avatars

## Shadows

- **xs** - Minimal elevation
- **sm** - Default cards
- **md** - Medium elevation
- **lg** - Elevated components (dropdowns, modals)
- **xl** - Top-level overlays
- **2xl** - Maximum elevation

Example:
```css
box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
```

## Component Variants

### Button
```tsx
<Button variant="primary" />      // Main CTA
<Button variant="secondary" />    // Alternative action
<Button variant="tertiary" />     // Subtle action
<Button variant="danger" />       // Destructive
<Button variant="outline" />      // Bordered
```

### Badge
```tsx
<Badge variant="primary" />
<Badge variant="success" />
<Badge variant="danger" />
<Badge variant="warning" />
```

### Card
```tsx
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>
  <CardContent>Content</CardContent>
  <CardFooter>Actions</CardFooter>
</Card>
```

## Layout System

### Container Widths
- **Fluid** - Full width with padding
- **sm** - `max-w-2xl` (42rem)
- **md** - `max-w-4xl` (56rem)
- **lg** - `max-w-6xl` (72rem)
- **xl** - `max-w-7xl` (80rem)

### Grid
```tsx
// Responsive grid
<div className="grid-responsive">
  {/* 1 col mobile, 2 col tablet, 3 col desktop, 4 col xl */}
</div>
```

### Padding
```tsx
// Section padding
<div className="section-padding">
  {/* Responsive padding: 1.5rem mobile, 2rem tablet, 3rem desktop */}
</div>
```

## Animations

### Subtle Transitions
- **Duration**: 200ms
- **Easing**: ease-out
- **Uses**: Hover states, focus changes, transitions

```tsx
<div className="transition-subtle">Content</div>
```

### Animations
- **fade-in** - Smooth opacity transition
- **slide-in** - Subtle upward slide
- **pulse-subtle** - Gentle pulse effect (2s)
- **spin-slow** - Slow spinner (3s)

## Form Design

### Input States
- **Default** - Light border, clean
- **Focus** - Blue border, ring highlight
- **Error** - Red border and ring
- **Disabled** - Gray background, no interaction

### Labels
- All form fields have associated labels
- Labels are uppercase, small, and gray
- Required fields marked with red asterisk

### Validation
- Error messages appear below field in red
- Inline validation errors on input
- Form-level errors at top in red banner

## Icons

Uses **Lucide React** for consistent, clean icons:
- Size: 16px (small), 20px (default), 24px (large)
- Color: Inherit from text color or explicit
- Stroke Width: 2px (default)

```tsx
import { ChevronRight, AlertCircle } from "lucide-react";

<ChevronRight className="h-5 w-5" />
```

## Dark Mode

Design system supports both light and dark modes via CSS variables. Currently light mode is primary with dark mode support built in.

```css
@supports (selector(::-webkit-scrollbar)) {
  /* Custom scrollbar styling for light mode */
}
```

## Accessibility

- **Contrast Ratio**: Minimum 4.5:1 for text
- **Focus States**: All interactive elements have clear focus rings
- **Keyboard Navigation**: Full support via semantic HTML
- **Screen Readers**: ARIA labels where needed
- **Motion**: No auto-play animations, respects `prefers-reduced-motion`

## Responsive Design

### Breakpoints (Tailwind)
- **Mobile First** - All styles default to mobile
- **sm** - 640px (tablets)
- **md** - 768px (large tablets)
- **lg** - 1024px (laptops)
- **xl** - 1280px (desktops)
- **2xl** - 1536px (large desktops)

### Mobile Considerations
- Touch targets minimum 44x44px
- Stack layouts vertically on mobile
- Sidebar collapses to drawer
- Full-width content on narrow screens

## Best Practices

### Color Usage
1. Use semantic colors (success, warning, danger)
2. Don't use red for neutral content
3. Ensure sufficient contrast
4. Consider colorblind users

### Typography
1. Use consistent heading hierarchy
2. Line length 50-75 characters for body text
3. Adequate line-height (1.5-1.8)
4. Limit font weights to 3 maximum

### Spacing
1. Use spacing scale consistently
2. White space aids visual hierarchy
3. Group related content
4. Match padding within components

### Components
1. Use variants for different contexts
2. Keep components focused and simple
3. Document component props
4. Test with real content

## Implementation

All styles are defined in:
- **Tailwind Config** - `tailwind.config.ts`
- **Global Styles** - `src/app/globals.css`
- **Component Files** - `src/components/ui/*.tsx`

Use Tailwind's `cn()` utility to merge classNames:
```tsx
import { cn } from "@/lib/utils/format";

className={cn(
  "base classes",
  isActive && "active classes",
  customClass
)}
```
