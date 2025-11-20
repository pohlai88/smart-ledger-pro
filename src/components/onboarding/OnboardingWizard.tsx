import { useState, ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { ArrowRight, ArrowLeft, Check, X, Sparkle } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'

export interface WizardStep {
  id: string
  title: string
  description: string
  content: ReactNode
  canProgress?: boolean
  illustration?: ReactNode
}

interface OnboardingWizardProps {
  steps: WizardStep[]
  isOpen: boolean
  onClose: () => void
  onComplete: () => void
}

export function OnboardingWizard({ steps, isOpen, onClose, onComplete }: OnboardingWizardProps) {
  const [currentStep, setCurrentStep] = useState(0)

  const step = steps[currentStep]
  const progress = ((currentStep + 1) / steps.length) * 100
  const isLastStep = currentStep === steps.length - 1
  const canProgress = step?.canProgress !== false

  const handleNext = () => {
    if (isLastStep) {
      handleComplete()
    } else {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleComplete = () => {
    onComplete()
    setCurrentStep(0)
  }

  const handleClose = () => {
    onClose()
    setCurrentStep(0)
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] p-0 overflow-hidden">
        <div className="flex flex-col h-full max-h-[90vh]">
          <DialogHeader className="px-8 pt-8 pb-4 border-b border-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Sparkle className="w-5 h-5 text-primary" weight="fill" />
                </div>
                <div>
                  <DialogTitle className="text-2xl">{step?.title}</DialogTitle>
                  <DialogDescription className="text-sm text-muted-foreground mt-1">
                    Step {currentStep + 1} of {steps.length}
                  </DialogDescription>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClose}
                className="h-8 w-8 p-0"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="mt-4">
              <Progress value={progress} className="h-1.5" />
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-8 py-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {step?.illustration && (
                  <div className="flex justify-center">
                    {step.illustration}
                  </div>
                )}
                
                <div className="text-base text-muted-foreground leading-relaxed">
                  {step?.description}
                </div>

                {step?.content && (
                  <div className="space-y-4">
                    {step.content}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="border-t border-border px-8 py-6 bg-muted/30">
            <div className="flex items-center justify-between gap-4">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentStep === 0}
                className="gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous
              </Button>

              <div className="flex gap-1.5">
                {steps.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentStep(index)}
                    className={cn(
                      "h-2 rounded-full transition-all duration-300",
                      index === currentStep 
                        ? "w-8 bg-primary" 
                        : index < currentStep
                        ? "w-2 bg-primary/50"
                        : "w-2 bg-border hover:bg-muted-foreground/30"
                    )}
                    aria-label={`Go to step ${index + 1}`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                {!isLastStep && (
                  <Button
                    variant="ghost"
                    onClick={handleClose}
                  >
                    Skip
                  </Button>
                )}
                <Button
                  onClick={handleNext}
                  disabled={!canProgress}
                  className="gap-2"
                >
                  {isLastStep ? (
                    <>
                      <Check className="w-4 h-4" />
                      Get Started
                    </>
                  ) : (
                    <>
                      Next
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
