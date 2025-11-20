import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Plus, Sparkle, CheckCircle, Warning, GraduationCap, Trash, Lightbulb, ArrowsLeftRight, FileArrowUp } from '@phosphor-icons/react'
import { toast } from 'sonner'
import type { Account, JournalEntry, JournalLine, AIAuditLog } from '@/lib/types'
import { parseNaturalLanguageTransaction } from '@/lib/ai-service'
import { validateJournalEntry, calculateBalance, formatCurrency, generateId } from '@/lib/accounting'
import { JournalEntryList } from './JournalEntryList'
import { DocumentImport } from './DocumentImport'

interface TransactionEntryProps {
  accounts: Account[]
  entries: JournalEntry[]
  onAddEntry: (entry: JournalEntry) => void
  onUpdateEntry: (id: string, updated: Partial<JournalEntry>) => void
  onDeleteEntry: (id: string) => void
  onBulkDelete: (ids: string[]) => void
  onClearAll: () => void
  onAuditLog?: (log: AIAuditLog) => void
}

interface AccountSuggestion {
  accountId: string
  reason: string
  confidence: number
}

export function TransactionEntry({ accounts, entries, onAddEntry, onUpdateEntry, onDeleteEntry, onBulkDelete, onClearAll, onAuditLog }: TransactionEntryProps) {
  const [description, setDescription] = useState('')
  const [reference, setReference] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [lines, setLines] = useState<JournalLine[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [reasoning, setReasoning] = useState('')
  const [showEducation, setShowEducation] = useState(false)
  const [currentDraftId, setCurrentDraftId] = useState<string | null>(null)
  const [accountSuggestions, setAccountSuggestions] = useState<Record<string, AccountSuggestion[]>>({})

  const balance = calculateBalance(lines)
  const errors = validateJournalEntry(lines)

  const saveDraft = () => {
    if (!description.trim()) return

    const entry: JournalEntry = {
      id: currentDraftId || generateId(),
      date,
      description: description.trim(),
      reference: reference.trim() || undefined,
      lines,
      status: balance.balanced && errors.length === 0 ? 'posted' : 'draft',
      createdAt: new Date().toISOString()
    }

    if (currentDraftId) {
      onUpdateEntry(currentDraftId, entry)
    } else {
      setCurrentDraftId(entry.id)
      onAddEntry(entry)
    }
  }

  useEffect(() => {
    if (lines.length > 0 && description.trim() && balance.balanced && errors.length === 0) {
      saveDraft()
    }
  }, [lines, description, date, reference, balance.balanced, errors.length])

  const handleParseTransaction = async () => {
    if (!description.trim()) {
      toast.error('Please enter a transaction description')
      return
    }

    if (accounts.length === 0) {
      toast.error('Please add accounts first in the Chart of Accounts tab')
      return
    }

    setIsProcessing(true)
    try {
      const suggestion = await parseNaturalLanguageTransaction(description, accounts, onAuditLog)
      
      const newLines: JournalLine[] = suggestion.lines.map(line => ({
        id: generateId(),
        accountId: line.accountId,
        accountCode: line.accountCode,
        accountName: line.accountName,
        debit: line.debit,
        credit: line.credit,
        description: line.explanation
      }))

      setLines(newLines)
      setReasoning(suggestion.reasoning)
      
      const suggestions: Record<string, AccountSuggestion[]> = {}
      newLines.forEach(line => {
        suggestions[line.id] = [{
          accountId: line.accountId,
          reason: line.description || '',
          confidence: suggestion.confidence
        }]
      })
      setAccountSuggestions(suggestions)
      
      toast.success(`AI identified accounts (${suggestion.confidence}% confidence)`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to analyze transaction')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleAddLine = () => {
    const newLine: JournalLine = {
      id: generateId(),
      accountId: '',
      accountCode: '',
      accountName: '',
      debit: 0,
      credit: 0
    }
    setLines([...lines, newLine])
  }

  const handleUpdateLine = (id: string, updates: Partial<JournalLine>) => {
    setLines(lines.map(line => {
      if (line.id === id) {
        const updated = { ...line, ...updates }
        if (updates.accountId) {
          const account = accounts.find(a => a.id === updates.accountId)
          if (account) {
            updated.accountCode = account.code
            updated.accountName = account.name
          }
        }
        return updated
      }
      return line
    }))
  }

  const handleRemoveLine = (id: string) => {
    setLines(lines.filter(line => line.id !== id))
  }

  const handleClear = () => {
    setDescription('')
    setReference('')
    setDate(new Date().toISOString().split('T')[0])
    setLines([])
    setReasoning('')
    setCurrentDraftId(null)
    setAccountSuggestions({})
  }

  const getAccountsByType = (type: string) => {
    return accounts.filter(a => a.type === type && a.isActive)
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="manual" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="manual">
            <Sparkle className="w-4 h-4 mr-2" />
            Manual Entry
          </TabsTrigger>
          <TabsTrigger value="import" data-tour="document-upload">
            <FileArrowUp className="w-4 h-4 mr-2" />
            Import Document
          </TabsTrigger>
        </TabsList>

        <TabsContent value="manual" className="space-y-6 mt-6">
          <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Transaction Entry Assistant</CardTitle>
              <CardDescription>Describe your transaction and we'll help identify the correct accounts</CardDescription>
            </div>
            <Button
              variant={showEducation ? 'default' : 'outline'}
              size="sm"
              onClick={() => setShowEducation(!showEducation)}
            >
              <GraduationCap className="w-4 h-4 mr-2" />
              {showEducation ? 'Hide' : 'Show'} Learning Mode
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {showEducation && (
            <Alert className="border-accent/20 bg-accent/5">
              <GraduationCap className="w-4 h-4" />
              <AlertDescription>
                <strong>Double-Entry Bookkeeping:</strong> Every transaction affects at least two accounts. 
                Assets & Expenses increase with Debits. Liabilities, Equity & Revenue increase with Credits.
                Debits must always equal Credits to maintain balance. The AI will suggest accounts based on your transaction description.
              </AlertDescription>
            </Alert>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="transaction-date">Date</Label>
              <Input
                id="transaction-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="transaction-reference">Reference (Optional)</Label>
              <Input
                id="transaction-reference"
                placeholder="e.g., Invoice #123"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="transaction-description">Transaction Description</Label>
            <Textarea
              id="transaction-description"
              data-tour="transaction-input"
              placeholder="Describe your business transaction (e.g., 'Customer paid $1,500 cash for services', 'Paid $800 rent by check', 'Purchased equipment for $5,000 on credit')"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="flex gap-3">
            <Button
              onClick={handleParseTransaction}
              disabled={isProcessing || !description.trim()}
              className="flex-1"
            >
              <Sparkle className="w-4 h-4 mr-2" />
              {isProcessing ? 'Analyzing Transaction...' : 'Identify Accounts with AI'}
            </Button>
            <Button variant="outline" onClick={handleClear}>
              Clear
            </Button>
          </div>

          {reasoning && (
            <Alert className="border-primary/20 bg-primary/5">
              <Lightbulb className="w-4 h-4" />
              <AlertDescription>
                <strong className="text-primary">AI Analysis:</strong>
                <p className="mt-1 text-sm">{reasoning}</p>
              </AlertDescription>
            </Alert>
          )}

          <Separator />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium">Journal Entry</h3>
                <p className="text-sm text-muted-foreground">Select accounts and enter amounts for debits and credits</p>
              </div>
              <Button variant="outline" size="sm" onClick={handleAddLine}>
                <Plus className="w-4 h-4 mr-2" />
                Add Line
              </Button>
            </div>

            {lines.length === 0 ? (
              <Card className="p-8 border-dashed">
                <div className="text-center space-y-2">
                  <Lightbulb className="w-12 h-12 mx-auto text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    No journal lines yet. Describe your transaction above and use AI to identify the correct accounts.
                  </p>
                </div>
              </Card>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-foreground">DEBITS</h4>
                      <Badge variant="outline" className="text-xs">
                        {lines.filter(line => line.debit > 0).length} line{lines.filter(line => line.debit > 0).length !== 1 ? 's' : ''}
                      </Badge>
                    </div>
                    {lines.filter(line => line.debit > 0).map(line => (
                      <Card key={line.id} className="p-4 border-l-4 border-l-secondary">
                        <div className="space-y-3">
                          <div className="space-y-2">
                            <Label className="text-xs">Account</Label>
                            <Select
                              value={line.accountId}
                              onValueChange={(value) => handleUpdateLine(line.id, { accountId: value })}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select account..." />
                              </SelectTrigger>
                              <SelectContent>
                                <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">ASSETS (increase with debit)</div>
                                {getAccountsByType('Asset').map(account => (
                                  <SelectItem key={account.id} value={account.id}>
                                    <span className="font-mono text-xs text-muted-foreground">{account.code}</span> - {account.name}
                                  </SelectItem>
                                ))}
                                <Separator className="my-1" />
                                <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">EXPENSES (increase with debit)</div>
                                {getAccountsByType('Expense').map(account => (
                                  <SelectItem key={account.id} value={account.id}>
                                    <span className="font-mono text-xs text-muted-foreground">{account.code}</span> - {account.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs">Debit Amount</Label>
                            <Input
                              type="number"
                              step="0.01"
                              placeholder="0.00"
                              value={line.debit || ''}
                              onChange={(e) => handleUpdateLine(line.id, { 
                                debit: parseFloat(e.target.value) || 0,
                                credit: 0
                              })}
                              className="font-mono"
                            />
                          </div>
                          {line.description && (
                            <Alert className="py-2 px-3">
                              <AlertDescription className="text-xs">
                                <strong>Why:</strong> {line.description}
                              </AlertDescription>
                            </Alert>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveLine(line.id)}
                            className="w-full text-destructive hover:text-destructive"
                          >
                            <Trash className="w-4 h-4 mr-2" />
                            Remove
                          </Button>
                        </div>
                      </Card>
                    ))}
                    {lines.filter(line => line.debit > 0).length === 0 && (
                      <Card className="p-4 border-dashed">
                        <p className="text-xs text-muted-foreground text-center">No debit entries yet</p>
                      </Card>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-foreground">CREDITS</h4>
                      <Badge variant="outline" className="text-xs">
                        {lines.filter(line => line.credit > 0).length} line{lines.filter(line => line.credit > 0).length !== 1 ? 's' : ''}
                      </Badge>
                    </div>
                    {lines.filter(line => line.credit > 0).map(line => (
                      <Card key={line.id} className="p-4 border-l-4 border-l-primary">
                        <div className="space-y-3">
                          <div className="space-y-2">
                            <Label className="text-xs">Account</Label>
                            <Select
                              value={line.accountId}
                              onValueChange={(value) => handleUpdateLine(line.id, { accountId: value })}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select account..." />
                              </SelectTrigger>
                              <SelectContent>
                                <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">LIABILITIES (increase with credit)</div>
                                {getAccountsByType('Liability').map(account => (
                                  <SelectItem key={account.id} value={account.id}>
                                    <span className="font-mono text-xs text-muted-foreground">{account.code}</span> - {account.name}
                                  </SelectItem>
                                ))}
                                <Separator className="my-1" />
                                <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">EQUITY (increase with credit)</div>
                                {getAccountsByType('Equity').map(account => (
                                  <SelectItem key={account.id} value={account.id}>
                                    <span className="font-mono text-xs text-muted-foreground">{account.code}</span> - {account.name}
                                  </SelectItem>
                                ))}
                                <Separator className="my-1" />
                                <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">REVENUE (increase with credit)</div>
                                {getAccountsByType('Revenue').map(account => (
                                  <SelectItem key={account.id} value={account.id}>
                                    <span className="font-mono text-xs text-muted-foreground">{account.code}</span> - {account.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs">Credit Amount</Label>
                            <Input
                              type="number"
                              step="0.01"
                              placeholder="0.00"
                              value={line.credit || ''}
                              onChange={(e) => handleUpdateLine(line.id, { 
                                credit: parseFloat(e.target.value) || 0,
                                debit: 0
                              })}
                              className="font-mono"
                            />
                          </div>
                          {line.description && (
                            <Alert className="py-2 px-3">
                              <AlertDescription className="text-xs">
                                <strong>Why:</strong> {line.description}
                              </AlertDescription>
                            </Alert>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveLine(line.id)}
                            className="w-full text-destructive hover:text-destructive"
                          >
                            <Trash className="w-4 h-4 mr-2" />
                            Remove
                          </Button>
                        </div>
                      </Card>
                    ))}
                    {lines.filter(line => line.credit > 0).length === 0 && (
                      <Card className="p-4 border-dashed">
                        <p className="text-xs text-muted-foreground text-center">No credit entries yet</p>
                      </Card>
                    )}
                  </div>
                </div>

                <Card className={`p-4 ${balance.balanced ? 'bg-secondary/10 border-secondary' : 'bg-destructive/10 border-destructive'}`}>
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium flex items-center gap-2">
                        <ArrowsLeftRight className="w-4 h-4" />
                        Balance Check
                      </p>
                      <div className="flex gap-6 text-sm font-mono">
                        <span>Debits: <strong>{formatCurrency(balance.debits)}</strong></span>
                        <span>Credits: <strong>{formatCurrency(balance.credits)}</strong></span>
                        <span>Difference: <strong className={balance.balanced ? 'text-secondary' : 'text-destructive'}>{formatCurrency(Math.abs(balance.debits - balance.credits))}</strong></span>
                      </div>
                    </div>
                    <div>
                      {balance.balanced ? (
                        <Badge variant="default" className="bg-secondary">
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Balanced
                        </Badge>
                      ) : (
                        <Badge variant="destructive">
                          <Warning className="w-4 h-4 mr-1" />
                          Unbalanced
                        </Badge>
                      )}
                    </div>
                  </div>
                </Card>

                {errors.length > 0 && (
                  <Alert variant="destructive">
                    <Warning className="w-4 h-4" />
                    <AlertDescription>
                      <ul className="list-disc list-inside space-y-1">
                        {errors.map((error, i) => (
                          <li key={i}>{error.message}</li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
                )}

                {balance.balanced && errors.length === 0 && (
                  <Alert className="border-secondary/20 bg-secondary/5">
                    <CheckCircle className="w-4 h-4 text-secondary" />
                    <AlertDescription className="text-secondary-foreground">
                      <strong>Entry is valid!</strong> This transaction has been automatically saved and will appear in your journal below.
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
        </TabsContent>

        <TabsContent value="import" className="space-y-6 mt-6">
          <DocumentImport
            accounts={accounts}
            onAddEntry={onAddEntry}
            onAuditLog={onAuditLog}
          />
        </TabsContent>
      </Tabs>

      <JournalEntryList
        entries={entries}
        accounts={accounts}
        onDeleteEntry={onDeleteEntry}
        onBulkDelete={onBulkDelete}
        onClearAll={onClearAll}
      />
    </div>
  )
}
