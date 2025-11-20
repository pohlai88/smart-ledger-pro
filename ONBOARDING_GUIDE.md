# Onboarding System Implementation Guide

## Overview

The Ledger AI application features a modern SaaS-style onboarding system with two modes designed to help new users understand key features through immersive, interactive experiences inspired by Notion and Linear.

## Onboarding Modes

### 1. Interactive Tutorial (Recommended)

A modal-based wizard that provides hands-on learning with interactive demos and real examples.

**Features:**
- Full-screen modal experience with rich content
- Interactive demos (try entering transactions, see examples)
- Visual illustrations using icon compositions and gradients
- Educational content with accounting principles explained
- Progress tracking with step indicators
- Can skip or go back to previous steps
- Self-contained learning environment before entering main app

**Use Case:** Best for first-time users who want a comprehensive introduction

### 2. Quick Tour

A spotlight-based tour that highlights real UI elements with contextual tooltips.

**Features:**
- Darkened overlay with spotlight effect on specific elements
- Positioned tooltips next to highlighted elements
- Animated borders drawing attention to features
- Quick overview of main interface sections
- Navigate at your own pace

**Use Case:** Best for experienced users who want a quick overview

## Components

### WelcomeDialog (`/src/components/onboarding/WelcomeDialog.tsx`)

Initial dialog that greets first-time users and lets them choose their onboarding mode.

**Features:**
- Two clear options: Interactive Tutorial (recommended) or Quick Tour
- Professional design with icon differentiation
- Skip option available
- Automatically triggers 500ms after first app load

### OnboardingWizard (`/src/components/onboarding/OnboardingWizard.tsx`)

Modal-based wizard component for the Interactive Tutorial mode.

**Features:**
- Large modal dialog (max-w-3xl) with header, content area, and footer
- Step-by-step progression with smooth transitions
- Rich content support (ReactNode) allowing custom interactive components
- Progress bar showing completion percentage
- Step indicators (dots) for navigation
- Previous/Next/Skip controls
- Scrollable content area for longer steps
- Framer Motion animations for polish

**Props:**
- `steps: WizardStep[]` - Array of wizard steps
- `isOpen: boolean` - Controls visibility
- `onClose: () => void` - Called when user closes/skips
- `onComplete: () => void` - Called when user completes tutorial

**WizardStep Interface:**
```typescript
interface WizardStep {
  id: string
  title: string
  description: string
  content: ReactNode          // Rich interactive content
  canProgress?: boolean       // Control next button state
  illustration?: ReactNode    // Optional visual at top
}
```

### OnboardingTour (`/src/components/onboarding/OnboardingTour.tsx`)

Spotlight-based tour component for Quick Tour mode.

**Features:**
- SVG mask spotlight effect
- Animated glowing borders
- Responsive tooltip positioning
- Smooth transitions between steps
- Progress tracking

### Wizard Steps Configuration (`/src/components/onboarding/wizard-steps-new.tsx`)

Defines the Interactive Tutorial steps with rich content.

**Current Tutorial Flow:**
1. **Welcome** - Overview with feature grid
2. **Try Natural Language Entry** - Interactive demo where users can type transactions
3. **Understanding Journal Entries** - Visual explanation of debits/credits with examples
4. **Chart of Accounts** - Hierarchical structure visualization
5. **Financial Reports** - Overview of available reports
6. **Complete** - Quick start tips and next steps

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

### State Management

The onboarding state is persisted using the `useKV` hook:

```typescript
const [hasCompletedTour, setHasCompletedTour] = useKV<boolean>('onboarding-completed', false)
```

This ensures:
- Tutorial doesn't repeat on subsequent visits
- User can manually trigger tutorial/tour anytime via "How to Use" button
- State survives page refreshes

### Onboarding Lifecycle

1. **First Visit**:
   - `hasCompletedTour` is `false`
   - After 500ms delay, `WelcomeDialog` appears
   - User chooses Interactive Tutorial or Quick Tour
   - After completion or skip, `hasCompletedTour` set to `true`

2. **Manual Restart**:
   - User clicks "How to Use" button in header
   - `OnboardingChoiceDialog` appears
   - User chooses mode to replay
   - Tutorial/tour launches

3. **Return Visits**:
   - `hasCompletedTour` is `true`
   - No automatic prompts
   - User can access via "How to Use" button anytime

## Creating Custom Tutorial Steps

To add or modify wizard steps, edit `/src/components/onboarding/wizard-steps-new.tsx`:

```typescript
export const createLedgerAIWizardSteps = (): WizardStep[] => {
  return [
    {
      id: 'unique-step-id',
      title: 'Step Title',
      description: 'Description that appears under the title',
      canProgress: true,  // Controls if Next button is enabled
      illustration: (
        // Optional JSX for visual at top of step
        <div>Custom illustration</div>
      ),
      content: (
        // Main content area - can be any JSX
        <div className="space-y-4">
          <Card>Interactive component</Card>
          <p>Educational content</p>
        </div>
      ),
    },
    // ... more steps
  ]
}
```

### Interactive Step Example

The transaction demo step shows how to create interactive content:

```typescript
function TransactionDemoStep() {
  const [input, setInput] = useState('')
  const [showResult, setShowResult] = useState(false)

  return (
    <div className="space-y-4">
      <Input 
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Try entering a transaction..."
      />
      {showResult && <ResultDisplay />}
    </div>
  )
}
```

## Tour Mode (Spotlight)

For the Quick Tour mode with spotlight effects, edit `/src/components/onboarding/tour-steps.ts`.

Tour steps use `data-tour` attributes to target elements:

```tsx
// In your components
<div data-tour="target-id">Content to highlight</div>
```

Then reference in tour steps:

```typescript
{
  id: 'step-1',
  target: '[data-tour="target-id"]',
  title: 'Feature Name',
  content: 'Explanation of this feature',
  placement: 'bottom',
  spotlightPadding: 12
}
```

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

1. **Keep Steps Focused**: 5-7 steps is ideal for user attention span
2. **Interactive Over Passive**: Let users try features in the tutorial rather than just reading
3. **Visual Learning**: Use illustrations and examples to show concepts
4. **Provide Context**: Explain both "what" and "why" for each feature
5. **Allow Flexibility**: Users can skip, go back, or navigate directly to steps
6. **Test Both Modes**: Verify both Interactive Tutorial and Quick Tour work properly
7. **Update with Features**: Keep tutorials in sync with app changes

## Design Philosophy

The onboarding follows modern SaaS best practices:

- **Learn by Doing**: Interactive demos let users try features in a safe environment
- **Progressive Disclosure**: Information is revealed step-by-step, not all at once
- **Visual Hierarchy**: Uses cards, colors, and spacing to guide attention
- **Immersive Experience**: Modal tutorial creates focus without real app distractions
- **Quick Alternative**: Quick Tour for users who just want highlights
- **Always Accessible**: "How to Use" button makes onboarding replayable anytime

## Troubleshooting

### Tutorial Not Appearing

**Problem**: First-time users don't see the welcome dialog

**Solutions**:
- Check browser console for errors
- Verify `hasCompletedTour` is properly initialized with `useKV`
- Confirm 500ms delay timer in `App.tsx` is working
- Check that `isOpen` prop is correctly passed to components

### Interactive Demo Not Working

**Problem**: Input fields or buttons in tutorial steps don't respond

**Solutions**:
- Verify component state management (useState) is working
- Check for console errors in custom step components
- Ensure event handlers are properly bound
- Test in isolation outside the wizard first

### Modal Positioning Issues

**Problem**: Modal appears off-center or cut off

**Solutions**:
- Check `max-w-3xl` and `max-h-[90vh]` constraints
- Verify overflow settings on content area
- Test on different screen sizes
- Adjust padding/margins if needed

## API Reference

### WizardStep Interface

```typescript
interface WizardStep {
  id: string                      // Unique identifier
  title: string                   // Step heading in dialog header
  description: string             // Subtitle/description text
  content: ReactNode              // Main content area (can be any JSX)
  canProgress?: boolean           // Controls if Next button is enabled (default: true)
  illustration?: ReactNode        // Optional visual at top of content
}
```

### OnboardingWizard Props

```typescript
interface OnboardingWizardProps {
  steps: WizardStep[]            // Array of wizard steps
  isOpen: boolean                // Controls wizard visibility
  onClose: () => void            // Called when wizard is closed/skipped
  onComplete: () => void         // Called when user completes all steps
}
```

### TourStep Interface

```typescript
interface TourStep {
  id: string                     // Unique identifier
  target: string                 // CSS selector for element to highlight
  title: string                  // Step heading
  content: string                // Step description/instructions
  placement?: 'top' | 'bottom' | 'left' | 'right'  // Tooltip position
  spotlightPadding?: number      // Padding around highlighted element
}
```

## File Structure

```
src/components/onboarding/
├── Onboarding.tsx                  # Main wrapper component
├── OnboardingWizard.tsx            # Modal-based Interactive Tutorial
├── OnboardingTour.tsx              # Spotlight-based Quick Tour
├── WelcomeDialog.tsx               # Initial choice dialog
├── OnboardingChoiceDialog.tsx      # Manual restart choice dialog
├── wizard-steps-new.tsx            # Tutorial step definitions
├── tour-steps.ts                   # Quick tour step definitions
└── index.ts                        # Barrel exports
```

## Dependencies

- `framer-motion`: Animation library for smooth transitions
- `@phosphor-icons/react`: Icon library for visual elements
- `@radix-ui/*`: Accessible component primitives (via shadcn Dialog)
- `@github/spark/hooks`: useKV for state persistence
- `shadcn/ui`: Pre-built components (Dialog, Card, Button, Input, etc.)
