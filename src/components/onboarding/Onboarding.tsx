import { OnboardingWizard, type WizardStep } from './OnboardingWizard'

interface OnboardingProps {
  steps: WizardStep[]
  isOpen: boolean
  onClose: () => void
  onComplete: () => void
}

export function Onboarding({
  steps,
  isOpen,
  onClose,
  onComplete,
}: OnboardingProps) {
  return (
    <OnboardingWizard
      steps={steps}
      isOpen={isOpen}
      onClose={onClose}
      onComplete={onComplete}
    />
  )
}
