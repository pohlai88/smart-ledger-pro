import { useState } from 'react'
import { OnboardingWizard, type WizardStep } from './OnboardingWizard'
import { OnboardingTour, type TourStep } from './OnboardingTour'

interface OnboardingProps {
  mode: 'wizard' | 'tour'
  wizardSteps?: WizardStep[]
  tourSteps?: TourStep[]
  isOpen: boolean
  onClose: () => void
  onComplete: () => void
}

export function Onboarding({
  mode,
  wizardSteps = [],
  tourSteps = [],
  isOpen,
  onClose,
  onComplete,
}: OnboardingProps) {
  const [completed, setCompleted] = useState(false)

  const handleComplete = () => {
    setCompleted(true)
    onComplete()
  }

  if (!isOpen || completed) return null

  if (mode === 'wizard') {
    return (
      <OnboardingWizard
        steps={wizardSteps}
        isOpen={isOpen}
        onClose={onClose}
        onComplete={handleComplete}
      />
    )
  }

  if (mode === 'tour') {
    return (
      <OnboardingTour
        steps={tourSteps}
        isOpen={isOpen}
        onClose={onClose}
        onComplete={handleComplete}
      />
    )
  }

  return null
}
