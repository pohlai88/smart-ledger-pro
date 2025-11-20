import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Sparkle, X, Books } from '@phosphor-icons/react'

interface WelcomeDialogProps {
  isOpen: boolean
  onStart: () => void
  onSkip: () => void
}

export function WelcomeDialog({ isOpen, onStart, onSkip }: WelcomeDialogProps) {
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
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4">
          <button
            onClick={onStart}
            className="w-full flex items-start gap-4 p-4 rounded-lg border-2 border-primary/30 bg-primary/5 hover:border-primary/50 hover:bg-primary/10 transition-colors text-left group"
          >
            <div className="p-2 rounded-lg bg-primary/20 group-hover:bg-primary/30 transition-colors">
              <Books className="w-6 h-6 text-primary" weight="duotone" />
            </div>
            <div className="flex-1">
              <div className="font-semibold text-foreground mb-1">Start Interactive Tutorial</div>
              <div className="text-sm text-muted-foreground">
                Learn by doing with an interactive walkthrough of key features and try real examples
              </div>
            </div>
          </button>
        </div>

        <DialogFooter>
          <Button
            variant="ghost"
            onClick={onSkip}
            className="gap-2"
          >
            <X className="w-4 h-4" />
            Skip for Now
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
