import { useState, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { UploadSimple, ArrowsLeftRight, CheckCircle, Warning, Sparkle, Info, XCircle, Target } from '@phosphor-icons/react'
import { toast } from 'sonner'
import type { Account, AccountMapping, AIAuditLog } from '@/lib/types'
import { parseCSV, calculateConfidenceColor } from '@/lib/accounting'
import { suggestAccountMappings } from '@/lib/ai-service'
import { validateMappings, validateSingleMapping, getMappingStatistics } from '@/lib/mapping-validation'
import type { MappingValidationError, MappingValidationWarning } from '@/lib/mapping-validation'
import { AccuracyDemo } from './AccuracyDemo'

interface AccountMappingViewProps {
  accounts: Account[]
  mappings: AccountMapping[]
  onUpdateMappings: (mappings: AccountMapping[]) => void
  onAuditLog?: (log: AIAuditLog) => void
}

export function AccountMappingView({ accounts, mappings, onUpdateMappings, onAuditLog }: AccountMappingViewProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [processingProgress, setProcessingProgress] = useState(0)
  const [oldAccounts, setOldAccounts] = useState<Array<{ code: string; name: string; type?: string }>>([])
  const [validationErrors, setValidationErrors] = useState<MappingValidationError[]>([])
  const [validationWarnings, setValidationWarnings] = useState<MappingValidationWarning[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImportOldAccounts = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = async (e) => {
      try {
        const content = e.target?.result as string
        const rows = parseCSV(content)
        
        if (rows.length < 2) {
          toast.error('CSV file is empty or invalid')
          return
        }

        const headers = rows[0].map(h => h.toLowerCase().trim())
        const codeIndex = headers.indexOf('code')
        const nameIndex = headers.indexOf('name')
        const typeIndex = headers.indexOf('type')
        
        if (codeIndex === -1 || nameIndex === -1) {
          toast.error('CSV must have columns: code, name (type is optional)')
          return
        }

        const imported: Array<{ code: string; name: string; type?: string }> = []
        
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i]
          const code = row[codeIndex]?.trim()
          const name = row[nameIndex]?.trim()
          const type = typeIndex !== -1 ? row[typeIndex]?.trim() : undefined

          if (!code || !name) continue

          imported.push({ code, name, type })
        }

        if (imported.length === 0) {
          toast.error('No valid accounts found in CSV')
          return
        }

        setOldAccounts(imported)
        toast.success(`Loaded ${imported.length} old accounts`)

        if (accounts.length > 0) {
          setIsProcessing(true)
          setProcessingProgress(10)
          
          try {
            toast.info('Analyzing accounts with AI...')
            setProcessingProgress(30)
            
            const suggested = await suggestAccountMappings(imported, accounts, true)
            setProcessingProgress(70)
            
            const validation = validateMappings(suggested, imported, accounts)
            setValidationErrors(validation.errors)
            setValidationWarnings(validation.warnings)
            setProcessingProgress(90)
            
            onUpdateMappings(suggested)
            
            const stats = getMappingStatistics(suggested)
            
            if (validation.errors.length > 0) {
              toast.warning(`Mapping complete with ${validation.errors.length} error(s). Please review.`)
            } else if (validation.warnings.length > 0) {
              toast.success(`AI mapping completed! ${validation.warnings.length} warning(s) to review.`)
            } else {
              toast.success(`AI mapping completed! Average confidence: ${stats.averageConfidence}%`)
            }
            
            setProcessingProgress(100)
          } catch (error) {
            toast.error('Failed to generate mapping suggestions')
            if (import.meta.env.DEV) {
              console.error('Mapping error:', error)
            }
          } finally {
            setTimeout(() => {
              setIsProcessing(false)
              setProcessingProgress(0)
            }, 500)
          }
        }
      } catch (error) {
        toast.error('Failed to parse CSV file')
      }
    }

    reader.readAsText(file)
  }

  const handleUpdateMapping = (id: string, newAccountId: string) => {
    const account = accounts.find(a => a.id === newAccountId)
    if (!account) return

    const updatedMappings = mappings.map(m =>
      m.id === id
        ? {
            ...m,
            newAccountId: account.id,
            newAccountCode: account.code,
            newAccountName: account.name,
            status: 'approved' as const
          }
        : m
    )
    
    const updatedMapping = updatedMappings.find(m => m.id === id)
    if (updatedMapping) {
      const validation = validateSingleMapping(updatedMapping, updatedMappings, oldAccounts, accounts)
      
      if (validation.errors.length > 0) {
        setValidationErrors(prev => [
          ...prev.filter(e => e.mappingId !== id),
          ...validation.errors
        ])
      } else {
        setValidationErrors(prev => prev.filter(e => e.mappingId !== id))
      }
      
      setValidationWarnings(prev => [
        ...prev.filter(w => w.mappingId !== id),
        ...validation.warnings
      ])
    }
    
    onUpdateMappings(updatedMappings)
  }

  const handleApproveMapping = (id: string) => {
    onUpdateMappings(
      mappings.map(m =>
        m.id === id
          ? { ...m, status: 'approved' as const, mappedAt: new Date().toISOString() }
          : m
      )
    )
    toast.success('Mapping approved')
  }

  const handleRejectMapping = (id: string) => {
    onUpdateMappings(
      mappings.map(m =>
        m.id === id
          ? { ...m, status: 'rejected' as const }
          : m
      )
    )
    toast.success('Mapping rejected')
  }

  const handleApproveAll = () => {
    onUpdateMappings(
      mappings.map(m =>
        m.status === 'suggested'
          ? { ...m, status: 'approved' as const, mappedAt: new Date().toISOString() }
          : m
      )
    )
    toast.success('All mappings approved')
  }

  const approvedCount = mappings.filter(m => m.status === 'approved').length
  const suggestedCount = mappings.filter(m => m.status === 'suggested').length
  const rejectedCount = mappings.filter(m => m.status === 'rejected').length
  const totalCount = mappings.length
  const stats = getMappingStatistics(mappings)
  
  const getMappingErrors = (mappingId: string) => 
    validationErrors.filter(e => e.mappingId === mappingId)
  
  const getMappingWarnings = (mappingId: string) =>
    validationWarnings.filter(w => w.mappingId === mappingId)

  return (
    <div className="space-y-6">
      <Tabs defaultValue="mapping" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="mapping" className="gap-2">
            <ArrowsLeftRight className="w-4 h-4" />
            Account Mapping
          </TabsTrigger>
          <TabsTrigger value="accuracy" className="gap-2">
            <Target className="w-4 h-4" />
            Accuracy Demo
          </TabsTrigger>
        </TabsList>

        <TabsContent value="mapping" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Account Mapping</CardTitle>
              <CardDescription>
                Map legacy accounts to your current chart of accounts for migration and restructuring
              </CardDescription>
            </CardHeader>
        <CardContent className="space-y-6">
          {accounts.length === 0 ? (
            <Alert>
              <Warning className="w-4 h-4" />
              <AlertDescription>
                Please add accounts in the Chart of Accounts tab before mapping old accounts.
              </AlertDescription>
            </Alert>
          ) : (
            <>
              <div className="space-y-4">
                <Label>Step 1: Upload Legacy Chart of Accounts</Label>
                <Alert>
                  <UploadSimple className="w-4 h-4" />
                  <AlertDescription>
                    Upload a CSV file with columns: <strong>code, name, type</strong> (type is optional)
                    <br />
                    Example: OLD-1010, Sundry Debtors, Asset
                  </AlertDescription>
                </Alert>
                <Input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleImportOldAccounts}
                />
                {oldAccounts.length > 0 && (
                  <p className="text-sm text-muted-foreground">
                    ✓ Loaded {oldAccounts.length} old accounts
                  </p>
                )}
              </div>

              {mappings.length > 0 && (
                <>
                  <Separator />

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label>Step 2: Review and Approve Mappings</Label>
                      {suggestedCount > 0 && (
                        <Button onClick={handleApproveAll} size="sm">
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Approve All
                        </Button>
                      )}
                    </div>

                    <Card className="p-4 bg-muted/50">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span>Mapping Progress</span>
                          <span className="font-medium">
                            {approvedCount} of {totalCount} approved
                          </span>
                        </div>
                        <Progress value={(approvedCount / totalCount) * 100} />
                        <div className="flex gap-4 text-xs text-muted-foreground">
                          <span>✓ {approvedCount} Approved</span>
                          <span>⏳ {suggestedCount} Pending</span>
                          <span>✗ {rejectedCount} Rejected</span>
                        </div>
                        {stats.averageConfidence > 0 && (
                          <div className="pt-2 border-t border-border">
                            <div className="flex items-center justify-between text-xs">
                              <span>Average Confidence:</span>
                              <span className={`font-semibold ${calculateConfidenceColor(stats.averageConfidence)}`}>
                                {stats.averageConfidence}%
                              </span>
                            </div>
                            <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
                              <span>🟢 High: {stats.highConfidence}</span>
                              <span>🟡 Medium: {stats.mediumConfidence}</span>
                              <span>🔴 Low: {stats.lowConfidence}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </Card>
                    
                    {validationErrors.length > 0 && (
                      <Alert variant="destructive">
                        <XCircle className="w-4 h-4" />
                        <AlertTitle>Validation Errors ({validationErrors.length})</AlertTitle>
                        <AlertDescription className="text-sm mt-2">
                          Some mappings have critical errors that must be fixed. Review mappings marked with error icons below.
                        </AlertDescription>
                      </Alert>
                    )}
                    
                    {validationWarnings.length > 0 && validationErrors.length === 0 && (
                      <Alert>
                        <Warning className="w-4 h-4" />
                        <AlertTitle>Warnings ({validationWarnings.length})</AlertTitle>
                        <AlertDescription className="text-sm mt-2">
                          Some mappings have warnings. Review them to ensure accuracy.
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>

                  <div className="space-y-3">
                    {mappings.map(mapping => {
                      const errors = getMappingErrors(mapping.id)
                      const warnings = getMappingWarnings(mapping.id)
                      const hasIssues = errors.length > 0 || warnings.length > 0
                      
                      return (
                        <Card key={mapping.id} className={`p-4 ${errors.length > 0 ? 'border-destructive' : ''}`}>
                          <div className="space-y-4">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1 space-y-2">
                                <div className="flex items-center gap-2">
                                  <Badge variant="outline" className="font-mono">
                                    {mapping.oldAccountCode}
                                  </Badge>
                                  <span className="text-sm font-medium">{mapping.oldAccountName}</span>
                                </div>
                                
                                <div className="flex items-center gap-2 text-muted-foreground">
                                  <ArrowsLeftRight className="w-4 h-4" />
                                  <span className="text-sm">Maps to</span>
                                </div>

                                <Select
                                  value={mapping.newAccountId}
                                  onValueChange={(value) => handleUpdateMapping(mapping.id, value)}
                                >
                                  <SelectTrigger className="w-full">
                                    <SelectValue>
                                      <div className="flex items-center gap-2">
                                        <span className="font-mono text-sm">{mapping.newAccountCode}</span>
                                        <span className="text-sm">{mapping.newAccountName}</span>
                                      </div>
                                    </SelectValue>
                                  </SelectTrigger>
                                  <SelectContent>
                                    {accounts.map(account => (
                                      <SelectItem key={account.id} value={account.id}>
                                        <div className="flex items-center gap-2">
                                          <span className="font-mono text-sm">{account.code}</span>
                                          <span>{account.name}</span>
                                          <Badge variant="outline" className="text-xs">{account.type}</Badge>
                                        </div>
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>

                                <div className="flex items-center gap-2 flex-wrap">
                                  {mapping.confidence > 0 && (
                                    <div className="flex items-center gap-2">
                                      <Sparkle className="w-4 h-4 text-accent" />
                                      <span className={`text-sm font-medium ${calculateConfidenceColor(mapping.confidence)}`}>
                                        {mapping.confidence}% match
                                      </span>
                                    </div>
                                  )}
                                  <Badge
                                    variant={
                                      mapping.status === 'approved'
                                        ? 'default'
                                        : mapping.status === 'rejected'
                                        ? 'destructive'
                                        : 'secondary'
                                    }
                                  >
                                    {mapping.status === 'approved' && <CheckCircle className="w-3 h-3 mr-1" />}
                                    {mapping.status === 'rejected' && <Warning className="w-3 h-3 mr-1" />}
                                    {mapping.status.charAt(0).toUpperCase() + mapping.status.slice(1)}
                                  </Badge>
                                  {errors.length > 0 && (
                                    <Badge variant="destructive">
                                      <XCircle className="w-3 h-3 mr-1" />
                                      {errors.length} Error{errors.length > 1 ? 's' : ''}
                                    </Badge>
                                  )}
                                  {warnings.length > 0 && (
                                    <Badge variant="outline">
                                      <Warning className="w-3 h-3 mr-1" />
                                      {warnings.length} Warning{warnings.length > 1 ? 's' : ''}
                                    </Badge>
                                  )}
                                </div>
                                
                                {mapping.notes && (
                                  <div className="text-xs text-muted-foreground bg-muted p-2 rounded">
                                    <Info className="w-3 h-3 inline mr-1" />
                                    {mapping.notes}
                                  </div>
                                )}
                                
                                {hasIssues && (
                                  <div className="space-y-1">
                                    {errors.map((error, idx) => (
                                      <Alert key={idx} variant="destructive" className="py-2">
                                        <XCircle className="w-3 h-3" />
                                        <AlertDescription className="text-xs">
                                          {error.message}
                                        </AlertDescription>
                                      </Alert>
                                    ))}
                                    {warnings.map((warning, idx) => (
                                      <Alert key={idx} className="py-2">
                                        <Warning className="w-3 h-3" />
                                        <AlertDescription className="text-xs">
                                          {warning.message}
                                        </AlertDescription>
                                      </Alert>
                                    ))}
                                  </div>
                                )}
                              </div>

                              <div className="flex gap-2">
                                {mapping.status !== 'approved' && (
                                  <Button
                                    size="sm"
                                    variant="default"
                                    onClick={() => handleApproveMapping(mapping.id)}
                                    disabled={errors.length > 0}
                                  >
                                    <CheckCircle className="w-4 h-4 mr-1" />
                                    Approve
                                  </Button>
                                )}
                                {mapping.status !== 'rejected' && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleRejectMapping(mapping.id)}
                                  >
                                    Reject
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        </Card>
                      )
                    })}
                  </div>
                </>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {isProcessing && (
        <Card className="p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-3">
              <Sparkle className="w-5 h-5 animate-pulse text-accent" />
              <span>Analyzing accounts with AI and generating intelligent mappings...</span>
            </div>
            <Progress value={processingProgress} className="w-full" />
            <p className="text-sm text-center text-muted-foreground">
              {processingProgress < 30 && 'Preparing account data...'}
              {processingProgress >= 30 && processingProgress < 70 && 'AI analyzing semantic relationships...'}
              {processingProgress >= 70 && processingProgress < 90 && 'Validating mappings...'}
              {processingProgress >= 90 && 'Finalizing results...'}
            </p>
          </div>
        </Card>
      )}
        </TabsContent>

        <TabsContent value="accuracy" className="space-y-6">
          <AccuracyDemo accounts={accounts} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
