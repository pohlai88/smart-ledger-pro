import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Sparkle, X } from '@phosphor-icons/react'

interface WelcomeDialogProps {
  isOpen: boolean
  onStartTour: () => void
  onSkip: () => void
}

export function WelcomeDialog({ isOpen, onStartTour, onSkip }: WelcomeDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onSkip()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 rounded-full bg-primary/10">
              <Sparkle className="w-6 h-6 text-primary" weight="fill" />
            </div>
            <DialogTitle className="text-2xl">Welcome to Ledger AI! 🎉</DialogTitle>
          </div>
          <DialogDescription className="text-base leading-relaxed pt-2">
            We've built an intelligent accounting system that helps you record transactions,
            manage accounts, and generate reports—all powered by AI.
            <br /><br />
            Would you like a quick tour to see what's possible? It only takes a minute and
            you can skip or replay it anytime.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={onSkip}
            className="gap-2"
          >
            <X className="w-4 h-4" />
            Skip for Now
          </Button>
          <Button
            onClick={onStartTour}
            className="gap-2"
          >
            <Sparkle className="w-4 h-4" />
            Start Tour
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
