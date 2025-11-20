# Onboarding Tour Implementation Guide

## Overview

The Ledger AI application includes a comprehensive first-time user onboarding system with an interactive guided tour that helps new users understand key features through spotlight highlighting and step-by-step instructions.

## Components

### 1. WelcomeDialog (`/src/components/onboarding/WelcomeDialog.tsx`)

A friendly dialog that greets first-time users before the tour starts.

**Features:**
- Welcoming message with app overview
- Two clear action buttons: "Start Tour" and "Skip for Now"
- Professional design with Sparkle icon branding
- Automatically triggers on first visit

### 2. OnboardingTour (`/src/components/onboarding/OnboardingTour.tsx`)

The main tour component that provides interactive guidance.

**Features:**
- **Spotlight Effect**: Dims the background and highlights target elements with an SVG mask
- **Animated Cursor**: Shows a moving cursor pointer to draw attention to highlighted elements
- **Progress Tracking**: Visual progress bar showing current step and total steps
- **Responsive Positioning**: Automatically positions tooltips to avoid viewport edges
- **Smooth Transitions**: Framer Motion animations for professional feel
- **Navigation Controls**: Previous, Next, Skip Tour, and Finish buttons
- **Adaptive Placement**: Tooltips can be positioned top, bottom, left, or right of targets

### 3. Tour Steps Configuration (`/src/components/onboarding/tour-steps.ts`)

Defines the tour steps for Ledger AI.

**Current Tour Flow:**
1. Welcome to Ledger AI (header)
2. Navigate Your Workspace (tabs)
3. Natural Language Entry (transaction input)
4. Upload Receipts & Invoices (document upload button)
5. Review Your Transactions (journal entries list)
6. Manage Chart of Accounts (accounts tab)
7. Generate Financial Reports (reports tab)

## Technical Implementation

### Data Attributes for Tour Targets

The tour uses `data-tour` attributes to identify elements to highlight:

```tsx
// In App.tsx
<header data-tour="header">
<TabsList data-tour="tabs">
<TabsTrigger data-tour="accounts-tab">
<TabsTrigger data-tour="reports-tab">

// In TransactionEntry.tsx
<Textarea data-tour="transaction-input">
<TabsTrigger data-tour="document-upload">

// In JournalEntryList.tsx
<Card data-tour="journal-list">
```

### Persistence

The onboarding state is persisted using the `useKV` hook:

```typescript
const [hasCompletedTour, setHasCompletedTour] = useKV<boolean>('onboarding-completed', false)
```

This ensures:
- Tour doesn't repeat on subsequent visits
- User can manually trigger tour anytime via "How to Use" button
- State survives page refreshes

### Tour Lifecycle

1. **First Visit**:
   - `hasCompletedTour` is `false`
   - After 500ms delay, `WelcomeDialog` appears
   - User clicks "Start Tour" → Tour begins
   - User clicks "Skip for Now" → Tour is marked as completed

2. **Manual Restart**:
   - User clicks "How to Use" button in header
   - App switches to "transactions" tab
   - After 300ms delay, tour restarts

3. **Tour Completion**:
   - User clicks "Finish" on last step
   - Success toast appears
   - `hasCompletedTour` is set to `true`

## Customization Guide

### Adding New Tour Steps

Edit `/src/components/onboarding/tour-steps.ts`:

```typescript
export const ledgerAITourSteps: TourStep[] = [
  // ... existing steps
  {
    id: 'new-feature',
    target: '[data-tour="new-feature"]',
    title: 'New Feature Title',
    content: 'Explanation of what this feature does and how to use it.',
    placement: 'bottom', // 'top' | 'bottom' | 'left' | 'right'
    spotlightPadding: 10, // pixels of padding around highlighted element
  },
]
```

Then add the corresponding `data-tour` attribute to your component:

```tsx
<div data-tour="new-feature">
  {/* Your component content */}
</div>
```

### Styling Customization

The tour uses Tailwind CSS and follows the app's design system:

- **Spotlight Border**: `border-primary` with pulse animation
- **Backdrop**: `bg-background/80 backdrop-blur-sm`
- **Tooltip Card**: Uses shadcn Card component with `shadow-2xl`
- **Cursor**: Phosphor Icons `Cursor` component with animation

### Animation Timing

Adjust animation timing in `OnboardingTour.tsx`:

```typescript
// Cursor pointer animation
<motion.div
  animate={{
    x: [0, 10, 0],
    y: [0, 10, 0],
  }}
  transition={{
    duration: 2, // Change this for speed
    repeat: Infinity,
    ease: "easeInOut",
  }}
>
```

## Accessibility Features

- **Keyboard Navigation**: Dialog and tour support keyboard navigation
- **Skip Option**: Users can always skip or close the tour
- **Screen Reader Support**: Uses semantic HTML and ARIA labels from shadcn components
- **Focus Management**: Dialog components handle focus trapping

## Best Practices

1. **Keep Steps Concise**: 5-7 steps is ideal for user attention span
2. **Highlight One Thing**: Each step should focus on a single feature
3. **Provide Context**: Explain both "what" and "why" for each feature
4. **Allow Skipping**: Never force users to complete the tour
5. **Test Responsiveness**: Verify tooltip positioning on different screen sizes
6. **Update with Features**: Keep tour in sync with app changes

## Troubleshooting

### Tour Element Not Highlighting

**Problem**: Element isn't being highlighted or tour shows incorrectly

**Solutions**:
- Verify `data-tour` attribute exists on target element
- Check that element is rendered when tour step activates
- Ensure element is visible (not `display: none`)
- Add delay if element loads asynchronously

### Tooltip Positioned Incorrectly

**Problem**: Tooltip appears off-screen or in wrong location

**Solutions**:
- Adjust `placement` property in tour step
- Increase viewport bounds checking in `calculateTooltipPosition`
- Modify `spotlightPadding` for better spacing

### Tour Not Starting Automatically

**Problem**: First-time users don't see the tour

**Solutions**:
- Check browser console for errors
- Verify `hasCompletedTour` is properly initialized
- Confirm `useKV` hook is working (check browser storage)
- Check timing delays in `useEffect`

## Future Enhancements

Potential improvements for the onboarding system:

- [ ] Multiple tour tracks (beginner, advanced, specific features)
- [ ] Interactive elements during tour (let users try actions)
- [ ] Video clips or animated GIFs in tooltips
- [ ] Analytics tracking for tour completion rates
- [ ] Contextual help that appears during actual feature use
- [ ] Tour branching based on user responses
- [ ] Localization for multiple languages

## API Reference

### TourStep Interface

```typescript
interface TourStep {
  id: string                    // Unique identifier for step
  target: string                // CSS selector for element to highlight
  title: string                 // Step heading
  content: string               // Step description/instructions
  placement?: 'top' | 'bottom' | 'left' | 'right'  // Tooltip position
  spotlightPadding?: number     // Padding around highlighted element (default: 8)
}
```

### OnboardingTour Props

```typescript
interface OnboardingTourProps {
  steps: TourStep[]            // Array of tour steps
  isOpen: boolean              // Controls tour visibility
  onClose: () => void          // Called when tour is skipped/closed
  onComplete: () => void       // Called when tour is completed
}
```

### WelcomeDialog Props

```typescript
interface WelcomeDialogProps {
  isOpen: boolean              // Controls dialog visibility
  onStartTour: () => void      // Called when user starts tour
  onSkip: () => void           // Called when user skips tour
}
```

## File Structure

```
src/components/onboarding/
├── OnboardingTour.tsx      # Main tour component with spotlight
├── WelcomeDialog.tsx       # Initial welcome dialog
├── tour-steps.ts           # Tour step definitions
└── index.ts                # Barrel exports
```

## Dependencies

- `framer-motion`: Animation library for smooth transitions
- `@phosphor-icons/react`: Icon library for cursor and UI icons
- `@radix-ui/*`: Accessible component primitives (via shadcn)
- `@github/spark/hooks`: useKV for persistence
