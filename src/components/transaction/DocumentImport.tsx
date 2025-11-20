import { useState, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { UploadSimple, FileText, Image as ImageIcon, CheckCircle, Warning, Sparkle } from '@phosphor-icons/react'
import { toast } from 'sonner'
import type { Account, JournalEntry, AIAuditLog } from '@/lib/types'
import { extractTransactionFromDocument } from '@/lib/ocr-service'

interface DocumentImportProps {
  accounts: Account[]
  onAddEntry: (entry: JournalEntry) => void
  onAuditLog?: (log: AIAuditLog) => void
}

export function DocumentImport({ accounts, onAddEntry, onAuditLog }: DocumentImportProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [extractedData, setExtractedData] = useState<{
    description: string
    amount?: number
    date?: string
    vendor?: string
    confidence: number
  } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'application/pdf']
    if (!validTypes.includes(file.type)) {
      toast.error('Please upload an image (PNG, JPEG, WebP) or PDF file')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB')
      return
    }

    setIsProcessing(true)
    setProgress(10)

    try {
      setProgress(30)
      const result = await extractTransactionFromDocument(file, accounts, onAuditLog)
      
      setProgress(70)
      setExtractedData({
        description: result.description,
        amount: result.amount,
        date: result.date,
        vendor: result.vendor,
        confidence: result.confidence
      })
      
      setProgress(90)

      if (result.entry) {
        onAddEntry(result.entry)
        toast.success('Transaction imported successfully!')
      } else {
        toast.success('Document processed - review and create entry', {
          description: result.description
        })
      }
      
      setProgress(100)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to process document')
      setExtractedData(null)
    } finally {
      setTimeout(() => {
        setIsProcessing(false)
        setProgress(0)
      }, 500)
      
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Import from Document
            </CardTitle>
            <CardDescription>Upload receipts, invoices, or bank statements to auto-extract transactions</CardDescription>
          </div>
          <Badge variant="outline" className="gap-1">
            <Sparkle className="w-3 h-3" />
            AI OCR
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/webp,application/pdf"
          onChange={handleFileSelect}
          className="hidden"
        />

        <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors" data-tour="document-upload">
          <div className="space-y-4">
            <div className="flex justify-center">
              <div className="p-3 rounded-full bg-primary/10">
                <UploadSimple className="w-8 h-8 text-primary" />
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium">Upload receipt, invoice, or bank statement</p>
              <p className="text-xs text-muted-foreground">
                PNG, JPEG, WebP or PDF up to 10MB
              </p>
            </div>
            <Button onClick={handleUploadClick} disabled={isProcessing}>
              <UploadSimple className="w-4 h-4 mr-2" />
              {isProcessing ? 'Processing...' : 'Choose File'}
            </Button>
          </div>
        </div>

        {isProcessing && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Processing document...</span>
              <span className="font-medium">{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        )}

        {extractedData && (
          <Alert className="border-primary/20 bg-primary/5">
            <CheckCircle className="w-4 h-4 text-primary" />
            <AlertDescription>
              <div className="space-y-2">
                <p className="text-sm font-medium">Extracted Data ({extractedData.confidence}% confidence)</p>
                <div className="space-y-1 text-sm">
                  <p><strong>Description:</strong> {extractedData.description}</p>
                  {extractedData.amount && (
                    <p><strong>Amount:</strong> ${extractedData.amount.toFixed(2)}</p>
                  )}
                  {extractedData.date && (
                    <p><strong>Date:</strong> {extractedData.date}</p>
                  )}
                  {extractedData.vendor && (
                    <p><strong>Vendor:</strong> {extractedData.vendor}</p>
                  )}
                </div>
              </div>
            </AlertDescription>
          </Alert>
        )}

        <Alert>
          <ImageIcon className="w-4 h-4" />
          <AlertDescription className="text-xs">
            <strong>Supported Documents:</strong> Receipts, invoices, bank statements, expense reports. 
            The AI will extract transaction details and suggest appropriate journal entries.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  )
}
