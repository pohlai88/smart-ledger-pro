import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { FloppyDisk, NotePencil, Trash, Copy, Plus } from '@phosphor-icons/react'
import { toast } from 'sonner'
import type { JournalLine, Account } from '@/lib/types'
import { formatCurrency, generateId } from '@/lib/accounting'

interface JournalTemplate {
  id: string
  name: string
  description?: string
  lines: JournalLine[]
  createdAt: string
  usageCount: number
}

interface TemplateManagerProps {
  accounts: Account[]
  currentLines?: JournalLine[]
  onApplyTemplate: (lines: JournalLine[]) => void
}

export function TemplateManager({ accounts, currentLines, onApplyTemplate }: TemplateManagerProps) {
  const [templates, setTemplates] = useKV<JournalTemplate[]>('journal-templates', [])
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [showBrowseDialog, setShowBrowseDialog] = useState(false)
  const [templateName, setTemplateName] = useState('')
  const [templateDescription, setTemplateDescription] = useState('')

  const handleSaveAsTemplate = () => {
    if (!currentLines || currentLines.length === 0) {
      toast.error('Create a journal entry first before saving as template')
      return
    }

    if (!templateName.trim()) {
      toast.error('Please enter a template name')
      return
    }

    const template: JournalTemplate = {
      id: generateId(),
      name: templateName.trim(),
      description: templateDescription.trim() || undefined,
      lines: currentLines.map(line => ({ ...line })),
      createdAt: new Date().toISOString(),
      usageCount: 0
    }

    setTemplates((current) => [...(current || []), template])
    setTemplateName('')
    setTemplateDescription('')
    setShowSaveDialog(false)
    toast.success('Template saved successfully')
  }

  const handleApplyTemplate = (template: JournalTemplate) => {
    const newLines: JournalLine[] = template.lines.map(line => ({
      ...line,
      id: generateId()
    }))

    onApplyTemplate(newLines)

    setTemplates((current) =>
      (current || []).map(t =>
        t.id === template.id
          ? { ...t, usageCount: t.usageCount + 1 }
          : t
      )
    )

    setShowBrowseDialog(false)
    toast.success(`Applied template: ${template.name}`)
  }

  const handleDeleteTemplate = (templateId: string) => {
    setTemplates((current) => (current || []).filter(t => t.id !== templateId))
    toast.success('Template deleted')
  }

  const canSaveTemplate = currentLines && currentLines.length > 0

  return (
    <div className="flex gap-2">
      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            disabled={!canSaveTemplate}
          >
            <FloppyDisk className="w-4 h-4 mr-2" />
            Save as Template
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Journal Entry Template</DialogTitle>
            <DialogDescription>
              Save this entry pattern for quick reuse. The amounts can be modified when you apply the template.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="template-name">Template Name *</Label>
              <Input
                id="template-name"
                placeholder="e.g., Monthly Rent Payment"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="template-description">Description (Optional)</Label>
              <Textarea
                id="template-description"
                placeholder="Add notes about when to use this template..."
                value={templateDescription}
                onChange={(e) => setTemplateDescription(e.target.value)}
                rows={3}
              />
            </div>

            {currentLines && currentLines.length > 0 && (
              <div className="space-y-2">
                <Label>Template Preview</Label>
                <Card className="p-3">
                  <div className="space-y-2 text-sm">
                    {currentLines.map((line, index) => (
                      <div key={line.id} className="flex justify-between items-center">
                        <span className="text-muted-foreground">
                          {line.accountCode} - {line.accountName}
                        </span>
                        <span className="font-mono">
                          {line.debit > 0 ? `Dr ${formatCurrency(line.debit)}` : `Cr ${formatCurrency(line.credit)}`}
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            )}

            <div className="flex gap-3">
              <Button onClick={handleSaveAsTemplate} className="flex-1">
                Save Template
              </Button>
              <Button variant="outline" onClick={() => setShowSaveDialog(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showBrowseDialog} onOpenChange={setShowBrowseDialog}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <NotePencil className="w-4 h-4 mr-2" />
            Use Template
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Journal Entry Templates</DialogTitle>
            <DialogDescription>
              Select a saved template to quickly create a similar entry
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4 max-h-96 overflow-y-auto">
            {!templates || templates.length === 0 ? (
              <Alert>
                <AlertDescription>
                  No templates saved yet. Create a journal entry and save it as a template for quick reuse.
                </AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-3">
                {templates.map(template => (
                  <Card key={template.id} className="p-4 hover:border-primary transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h4 className="font-medium">{template.name}</h4>
                        {template.description && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {template.description}
                          </p>
                        )}
                        <div className="flex gap-2 mt-2">
                          <Badge variant="outline" className="text-xs">
                            {template.lines.length} line{template.lines.length !== 1 ? 's' : ''}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            Used {template.usageCount} time{template.usageCount !== 1 ? 's' : ''}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleApplyTemplate(template)}
                        >
                          <Copy className="w-4 h-4 mr-2" />
                          Use
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteTemplate(template.id)}
                        >
                          <Trash className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-1 text-sm border-t pt-3">
                      {template.lines.map((line, index) => (
                        <div key={index} className="flex justify-between items-center text-sm">
                          <span className="text-muted-foreground font-mono text-xs">
                            {line.accountCode} - {line.accountName}
                          </span>
                          <span className="font-mono text-xs">
                            {line.debit > 0 ? (
                              <span className="text-secondary">Dr {formatCurrency(line.debit)}</span>
                            ) : (
                              <span className="text-primary">Cr {formatCurrency(line.credit)}</span>
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
