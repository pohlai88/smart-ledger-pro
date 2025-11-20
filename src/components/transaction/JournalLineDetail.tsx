import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import type { JournalLine } from '@/lib/types'

interface JournalLineDetailProps {
  line: JournalLine
}

export function JournalLineDetail({ line }: JournalLineDetailProps) {
  if (!line.description && !line.mfrsReference && !line.kpmgDisclosure) {
    return null
  }

  return (
    <div className="space-y-2">
      {line.description && (
        <Alert className="py-2 px-3">
          <AlertDescription className="text-xs">
            <strong>Why:</strong> {line.description}
          </AlertDescription>
        </Alert>
      )}
      
      {line.mfrsReference && (
        <Alert className="py-2 px-3 border-primary/30 bg-primary/5">
          <AlertDescription className="text-xs space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline" className="text-[10px] px-1.5 py-0.5">
                {line.mfrsReference}
              </Badge>
              {line.confidence && (
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0.5">
                  {line.confidence}% confidence
                </Badge>
              )}
            </div>
            {line.reasoning && (
              <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{line.reasoning}</p>
            )}
          </AlertDescription>
        </Alert>
      )}
      
      {line.kpmgDisclosure && (
        <Alert className="py-2 px-3 border-accent/30 bg-accent/5">
          <AlertDescription className="text-xs">
            <div className="flex items-start gap-1.5">
              <Badge variant="default" className="text-[10px] px-1.5 py-0.5 mt-0.5 shrink-0">
                KPMG
              </Badge>
              <span className="text-xs leading-relaxed">{line.kpmgDisclosure}</span>
            </div>
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}
