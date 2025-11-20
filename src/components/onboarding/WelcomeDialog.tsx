import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Sparkle, X, Books, Cursor } from '@phosphor-icons/react'

interface WelcomeDialogProps {
  isOpen: boolean
  onStartWizard: () => void
  onStartTour: () => void
  onSkip: () => void
}

export function WelcomeDialog({ isOpen, onStartWizard, onStartTour, onSkip }: WelcomeDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onSkip()}>
      <DialogContent className="sm:max-w-[560px]">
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
            Choose how you'd like to get started:
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-3 py-4">
          <button
            onClick={onStartWizard}
            className="flex items-start gap-4 p-4 rounded-lg border-2 border-primary/30 bg-primary/5 hover:border-primary/50 hover:bg-primary/10 transition-colors text-left group"
          >
            <div className="p-2 rounded-lg bg-primary/20 group-hover:bg-primary/30 transition-colors">
              <Books className="w-6 h-6 text-primary" weight="duotone" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <div className="font-semibold text-foreground">Interactive Product Tour</div>
                <Badge variant="secondary" className="text-xs">Recommended</Badge>
              </div>
              <div className="text-sm text-muted-foreground">
                Follow a step-by-step guide that highlights real UI elements and walks you through each feature
              </div>
            </div>
          </button>

          <button
            onClick={onStartTour}
            className="flex items-start gap-4 p-4 rounded-lg border-2 border-border hover:border-secondary/50 hover:bg-accent/50 transition-colors text-left group"
          >
            <div className="p-2 rounded-lg bg-secondary/10 group-hover:bg-secondary/20 transition-colors">
              <Cursor className="w-6 h-6 text-secondary" weight="duotone" />
            </div>
            <div className="flex-1">
              <div className="font-semibold text-foreground mb-1">Quick Self-Guided Tour</div>
              <div className="text-sm text-muted-foreground">
                Explore the interface at your own pace with tooltips explaining each section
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
