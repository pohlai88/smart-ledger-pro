import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Calculator, 
  Upload, 
  Table, 
  FileArrowDown,
  Cursor,
  Sparkle
} from '@phosphor-icons/react'
import { cn } from '@/lib/utils'

export interface WizardStep {
  id: string
  title: string
  content: string
  illustration: React.ReactNode
  pointerHint?: {
    text: string
    direction: 'top' | 'bottom' | 'left' | 'right'
  }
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

  const handleSkip = () => {
    onClose()
    setCurrentStep(0)
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-background/95 backdrop-blur-md"
          onClick={handleSkip}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', duration: 0.5 }}
          className="relative z-10 w-full max-w-3xl"
        >
          <Card className="shadow-2xl border-primary/20 overflow-hidden">
            <CardContent className="p-0">
              <div className="grid md:grid-cols-2 gap-0">
                <div className="bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 p-8 md:p-12 flex items-center justify-center relative overflow-hidden">
                  
                  <motion.div
                    key={currentStep}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4 }}
                    className="relative z-10"
                  >
                    {step.illustration}
                  </motion.div>

                  {step.pointerHint && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.6 }}
                      className={cn(
                        "absolute flex items-center gap-2 text-sm font-medium text-primary",
                        step.pointerHint.direction === 'bottom' && "bottom-8 left-1/2 -translate-x-1/2",
                        step.pointerHint.direction === 'top' && "top-8 left-1/2 -translate-x-1/2",
                        step.pointerHint.direction === 'left' && "left-8 top-1/2 -translate-y-1/2",
                        step.pointerHint.direction === 'right' && "right-8 top-1/2 -translate-y-1/2"
                      )}
                    >
                      <motion.div
                        animate={{
                          x: step.pointerHint.direction === 'right' ? [0, 8, 0] : step.pointerHint.direction === 'left' ? [0, -8, 0] : 0,
                          y: step.pointerHint.direction === 'bottom' ? [0, 8, 0] : step.pointerHint.direction === 'top' ? [0, -8, 0] : 0,
                        }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                      >
                        <Cursor className="w-6 h-6" weight="fill" />
                      </motion.div>
                      <span className="hidden md:inline">{step.pointerHint.text}</span>
                    </motion.div>
                  )}
                </div>

                <div className="p-8 md:p-12 flex flex-col">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <Sparkle className="w-4 h-4 text-primary" weight="fill" />
                        Step {currentStep + 1} of {steps.length}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleSkip}
                        className="h-8 px-3 text-xs"
                      >
                        Skip Tour
                      </Button>
                    </div>

                    <motion.div
                      key={currentStep}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <h2 className="text-2xl font-semibold text-foreground mb-4">
                        {step.title}
                      </h2>
                      <p className="text-base text-muted-foreground leading-relaxed">
                        {step.content}
                      </p>
                    </motion.div>
                  </div>

                  <div className="space-y-6 mt-8">
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs font-medium text-muted-foreground">
                        <span>Progress</span>
                        <span>{Math.round(progress)}%</span>
                      </div>
                      <Progress value={progress} className="h-2" />
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <Button
                        variant="outline"
                        onClick={handlePrevious}
                        disabled={currentStep === 0}
                        className="gap-2"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        Back
                      </Button>

                      <Button
                        onClick={handleNext}
                        className="gap-2 min-w-[120px]"
                      >
                        {isLastStep ? (
                          <>
                            <Check className="w-4 h-4" />
                            Finish
                          </>
                        ) : (
                          <>
                            Next
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </Button>
                    </div>

                    <div className="flex gap-2 justify-center pt-2">
                      {steps.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentStep(index)}
                          className={cn(
                            "h-2 rounded-full transition-all duration-300",
                            index === currentStep 
                              ? "w-8 bg-primary" 
                              : "w-2 bg-border hover:bg-border/80"
                          )}
                          aria-label={`Go to step ${index + 1}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
