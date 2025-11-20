import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, Sparkle, CheckCircle, Warning, GraduationCap, Trash } from '@phosphor-icons/react'
import { toast } from 'sonner'
import type { Account, JournalEntry, JournalLine, AIAuditLog } from '@/lib/types'
import { parseNaturalLanguageTransaction } from '@/lib/ai-service'
import { validateJournalEntry, calculateBalance, formatCurrency, generateId } from '@/lib/accounting'
import { JournalEntryList } from './JournalEntryList'

interface TransactionEntryProps {
  accounts: Account[]
  entries: JournalEntry[]
  onAddEntry: (entry: JournalEntry) => void
  onUpdateEntry: (id: string, updated: Partial<JournalEntry>) => void
  onDeleteEntry: (id: string) => void
  onAuditLog?: (log: AIAuditLog) => void
}

export function TransactionEntry({ accounts, entries, onAddEntry, onUpdateEntry, onDeleteEntry, onAuditLog }: TransactionEntryProps) {
  const [description, setDescription] = useState('')
  const [reference, setReference] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [lines, setLines] = useState<JournalLine[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [reasoning, setReasoning] = useState('')
  const [showEducation, setShowEducation] = useState(false)

  const balance = calculateBalance(lines)
  const errors = validateJournalEntry(lines)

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
      toast.success(`Transaction parsed (${suggestion.confidence}% confidence)`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to parse transaction')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleAddLine = () => {
    setLines([
      ...lines,
      {
        id: generateId(),
        accountId: '',
        accountCode: '',
        accountName: '',
        debit: 0,
        credit: 0
      }
    ])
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

  const handleSaveEntry = () => {
    if (errors.length > 0) {
      toast.error('Please fix validation errors before saving')
      return
    }

    const entry: JournalEntry = {
      id: generateId(),
      date,
      description: description.trim(),
      reference: reference.trim() || undefined,
      lines,
      status: 'posted',
      createdAt: new Date().toISOString()
    }

    onAddEntry(entry)
    
    setDescription('')
    setReference('')
    setDate(new Date().toISOString().split('T')[0])
    setLines([])
    setReasoning('')
    
    toast.success('Journal entry posted successfully')
  }

  const handleClear = () => {
    setDescription('')
    setReference('')
    setLines([])
    setReasoning('')
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>New Transaction</CardTitle>
              <CardDescription>Enter transaction details using natural language or manual entry</CardDescription>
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
            <Alert>
              <GraduationCap className="w-4 h-4" />
              <AlertDescription>
                <strong>Double-Entry Bookkeeping:</strong> Every transaction affects at least two accounts. 
                Assets & Expenses increase with Debits. Liabilities, Equity & Revenue increase with Credits.
                Debits must always equal Credits to maintain balance.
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
              placeholder="e.g., Customer paid cash for invoice #123, or Paid rent in cash for $1,200"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <Button
            onClick={handleParseTransaction}
            disabled={isProcessing || !description.trim()}
            className="w-full sm:w-auto"
          >
            <Sparkle className="w-4 h-4 mr-2" />
            {isProcessing ? 'Processing...' : 'Generate Entry with AI'}
          </Button>

          {reasoning && (
            <Alert>
              <AlertDescription className="text-sm">
                <strong>AI Analysis:</strong> {reasoning}
              </AlertDescription>
            </Alert>
          )}

          <Separator />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Journal Lines</h3>
              <Button variant="outline" size="sm" onClick={handleAddLine}>
                <Plus className="w-4 h-4 mr-2" />
                Add Line
              </Button>
            </div>

            {lines.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No journal lines yet. Use AI to generate entries or add manually.
              </p>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-foreground">Debits</h4>
                    {lines.filter(line => line.debit > 0).map(line => (
                      <Card key={line.id} className="p-4">
                        <div className="space-y-3">
                          <Select
                            value={line.accountId}
                            onValueChange={(value) => handleUpdateLine(line.id, { accountId: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select account" />
                            </SelectTrigger>
                            <SelectContent>
                              {accounts.map(account => (
                                <SelectItem key={account.id} value={account.id}>
                                  {account.code} - {account.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="Amount"
                            value={line.debit || ''}
                            onChange={(e) => handleUpdateLine(line.id, { 
                              debit: parseFloat(e.target.value) || 0,
                              credit: 0
                            })}
                          />
                          {line.description && (
                            <p className="text-xs text-muted-foreground">{line.description}</p>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveLine(line.id)}
                            className="w-full"
                          >
                            <Trash className="w-4 h-4 mr-2" />
                            Remove
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-foreground">Credits</h4>
                    {lines.filter(line => line.credit > 0).map(line => (
                      <Card key={line.id} className="p-4">
                        <div className="space-y-3">
                          <Select
                            value={line.accountId}
                            onValueChange={(value) => handleUpdateLine(line.id, { accountId: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select account" />
                            </SelectTrigger>
                            <SelectContent>
                              {accounts.map(account => (
                                <SelectItem key={account.id} value={account.id}>
                                  {account.code} - {account.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="Amount"
                            value={line.credit || ''}
                            onChange={(e) => handleUpdateLine(line.id, { 
                              credit: parseFloat(e.target.value) || 0,
                              debit: 0
                            })}
                          />
                          {line.description && (
                            <p className="text-xs text-muted-foreground">{line.description}</p>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveLine(line.id)}
                            className="w-full"
                          >
                            <Trash className="w-4 h-4 mr-2" />
                            Remove
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>

                <Card className="p-4 bg-muted/50">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Balance Check</p>
                      <div className="flex gap-4 text-sm font-mono">
                        <span>Debits: {formatCurrency(balance.debits)}</span>
                        <span>Credits: {formatCurrency(balance.credits)}</span>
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
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <Button
              onClick={handleSaveEntry}
              disabled={lines.length === 0 || errors.length > 0}
              className="flex-1"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Post Entry
            </Button>
            <Button variant="outline" onClick={handleClear}>
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      <JournalEntryList
        entries={entries}
        accounts={accounts}
        onDeleteEntry={onDeleteEntry}
      />
    </div>
  )
}
