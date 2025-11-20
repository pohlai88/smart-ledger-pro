import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { ArrowRight, ArrowLeft, Check, X, Sparkle } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'

export interface WizardStep {
  id: string
  target?: string
  title: string
  content: string
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'center'
  spotlightPadding?: number
  action?: {
    type: 'click' | 'input' | 'none'
    instruction?: string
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
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null)
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 })
  const observerRef = useRef<ResizeObserver | null>(null)

  const step = steps[currentStep]
  const progress = ((currentStep + 1) / steps.length) * 100
  const isLastStep = currentStep === steps.length - 1

  useEffect(() => {
    if (!isOpen || !step) return

    if (!step.target) {
      setTargetRect(null)
      return
    }

    const updatePosition = () => {
      const element = document.querySelector(step.target!)
      if (element) {
        const rect = element.getBoundingClientRect()
        setTargetRect(rect)
        calculateTooltipPosition(rect, step.placement || 'right')
      }
    }

    updatePosition()

    observerRef.current = new ResizeObserver(updatePosition)
    const element = document.querySelector(step.target)
    if (element) {
      observerRef.current.observe(element)
    }

    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)

    return () => {
      observerRef.current?.disconnect()
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [isOpen, currentStep, step])

  const calculateTooltipPosition = (rect: DOMRect, placement: string) => {
    const tooltipWidth = 420
    const tooltipHeight = 300
    const spacing = 24

    let top = 0
    let left = 0

    switch (placement) {
      case 'bottom':
        top = rect.bottom + spacing
        left = rect.left + rect.width / 2 - tooltipWidth / 2
        break
      case 'top':
        top = rect.top - tooltipHeight - spacing
        left = rect.left + rect.width / 2 - tooltipWidth / 2
        break
      case 'right':
        top = rect.top + rect.height / 2 - tooltipHeight / 2
        left = rect.right + spacing
        break
      case 'left':
        top = rect.top + rect.height / 2 - tooltipHeight / 2
        left = rect.left - tooltipWidth - spacing
        break
      case 'center':
        top = window.innerHeight / 2 - tooltipHeight / 2
        left = window.innerWidth / 2 - tooltipWidth / 2
        break
    }

    left = Math.max(20, Math.min(left, window.innerWidth - tooltipWidth - 20))
    top = Math.max(20, Math.min(top, window.innerHeight - tooltipHeight - 20))

    setTooltipPosition({ top, left })
  }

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

  const padding = step?.spotlightPadding || 12

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 pointer-events-none">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-background/85 backdrop-blur-sm pointer-events-auto"
        />

        {targetRect && step.target && (
          <>
            <svg
              className="absolute inset-0 pointer-events-none"
              width="100%"
              height="100%"
            >
              <defs>
                <mask id="wizard-spotlight-mask">
                  <rect x="0" y="0" width="100%" height="100%" fill="white" />
                  <rect
                    x={targetRect.left - padding}
                    y={targetRect.top - padding}
                    width={targetRect.width + padding * 2}
                    height={targetRect.height + padding * 2}
                    rx="12"
                    fill="black"
                  />
                </mask>
              </defs>
              <rect
                x="0"
                y="0"
                width="100%"
                height="100%"
                fill="rgba(0, 0, 0, 0.5)"
                mask="url(#wizard-spotlight-mask)"
              />
            </svg>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute pointer-events-none"
              style={{
                left: targetRect.left - padding,
                top: targetRect.top - padding,
                width: targetRect.width + padding * 2,
                height: targetRect.height + padding * 2,
              }}
            >
              <div className="relative w-full h-full">
                <motion.div
                  className="absolute inset-0 rounded-xl border-[3px] border-primary shadow-lg shadow-primary/50"
                  animate={{
                    boxShadow: [
                      '0 0 20px rgba(var(--color-primary), 0.5)',
                      '0 0 40px rgba(var(--color-primary), 0.8)',
                      '0 0 20px rgba(var(--color-primary), 0.5)',
                    ],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              </div>
            </motion.div>
          </>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ type: 'spring', duration: 0.5 }}
          style={
            step.target
              ? {
                  position: 'fixed',
                  top: tooltipPosition.top,
                  left: tooltipPosition.left,
                }
              : {
                  position: 'fixed',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                }
          }
          className="pointer-events-auto z-50"
        >
          <Card className="w-[420px] shadow-2xl border-2 border-primary/30 overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Sparkle className="w-5 h-5 text-primary" weight="fill" />
                  <span className="text-xs font-medium text-muted-foreground">
                    Step {currentStep + 1} of {steps.length}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSkip}
                  className="h-7 w-7 p-0 -mr-2 -mt-2"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                <h3 className="text-xl font-semibold text-foreground leading-tight">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {step.content}
                </p>

                {step.action && step.action.instruction && (
                  <div className="bg-accent/10 border border-accent/20 rounded-lg p-3">
                    <p className="text-xs font-medium text-accent-foreground">
                      💡 {step.action.instruction}
                    </p>
                  </div>
                )}
              </motion.div>

              <div className="space-y-4 mt-6 pt-6 border-t border-border">
                <div className="space-y-2">
                  <Progress value={progress} className="h-1.5" />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Progress</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePrevious}
                    disabled={currentStep === 0}
                    className="gap-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </Button>

                  <div className="flex items-center gap-2">
                    {!isLastStep && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleSkip}
                        className="text-xs"
                      >
                        Skip Tour
                      </Button>
                    )}
                    <Button
                      size="sm"
                      onClick={handleNext}
                      className="gap-2"
                    >
                      {isLastStep ? (
                        <>
                          <Check className="w-4 h-4" />
                          Complete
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

                <div className="flex gap-1.5 justify-center pt-2">
                  {steps.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentStep(index)}
                      className={cn(
                        "h-1.5 rounded-full transition-all duration-300",
                        index === currentStep 
                          ? "w-8 bg-primary" 
                          : "w-1.5 bg-border hover:bg-muted-foreground/30"
                      )}
                      aria-label={`Go to step ${index + 1}`}
                    />
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
