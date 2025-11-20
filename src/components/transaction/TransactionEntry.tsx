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
import type { Account, JournalEntry, JournalLine, AIAuditLog, AccountingPeriod } from '@/lib/types'
import { parseNaturalLanguageTransaction } from '@/lib/ai-service'
import { validateJournalEntry, calculateBalance, formatCurrency, generateId, validateTransactionDate } from '@/lib/accounting'
import { JournalEntryList } from './JournalEntryList'
import { DocumentImport } from './DocumentImport'
import { JournalLineDetail } from './JournalLineDetail'

interface TransactionEntryProps {
  accounts: Account[]
  entries: JournalEntry[]
  accountingPeriods?: AccountingPeriod[]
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

export function TransactionEntry({ accounts, entries, accountingPeriods = [], onAddEntry, onUpdateEntry, onDeleteEntry, onBulkDelete, onClearAll, onAuditLog }: TransactionEntryProps) {
  const [transactionType, setTransactionType] = useState('')
  const [amount, setAmount] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('')
  const [additionalDetails, setAdditionalDetails] = useState('')
  const [reference, setReference] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [lines, setLines] = useState<JournalLine[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [reasoning, setReasoning] = useState('')
  const [showEducation, setShowEducation] = useState(false)
  const [currentDraftId, setCurrentDraftId] = useState<string | null>(null)
  const [accountSuggestions, setAccountSuggestions] = useState<Record<string, AccountSuggestion[]>>({})
  const [transactionTypeError, setTransactionTypeError] = useState<string>('')
  const [amountError, setAmountError] = useState<string>('')
  const [paymentMethodError, setPaymentMethodError] = useState<string>('')
  const [dateError, setDateError] = useState<string>('')

  const balance = calculateBalance(lines)
  const errors = validateJournalEntry(lines)
  
  const closedPeriods = accountingPeriods.filter(p => p.status === 'closed' || p.status === 'locked')

  const buildDescription = (): string => {
    const parts: string[] = []
    if (transactionType) parts.push(transactionType)
    if (amount) parts.push(`$${amount}`)
    if (paymentMethod) parts.push(`via ${paymentMethod}`)
    if (additionalDetails) parts.push(`- ${additionalDetails}`)
    return parts.join(' ')
  }

  const saveDraft = () => {
    const description = buildDescription()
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
    const description = buildDescription()
    if (lines.length > 0 && description.trim() && balance.balanced && errors.length === 0) {
      saveDraft()
    }
  }, [lines, transactionType, amount, paymentMethod, additionalDetails, date, reference, balance.balanced, errors.length])

  const validateTransactionType = (value: string): boolean => {
    if (!value.trim()) {
      setTransactionTypeError('Transaction type is required')
      return false
    }
    setTransactionTypeError('')
    return true
  }

  const validateAmount = (value: string): boolean => {
    if (!value.trim()) {
      setAmountError('Amount is required')
      return false
    }
    const numValue = parseFloat(value)
    if (isNaN(numValue) || numValue <= 0) {
      setAmountError('Please enter a valid amount greater than 0')
      return false
    }
    setAmountError('')
    return true
  }

  const validatePaymentMethod = (value: string): boolean => {
    if (!value.trim()) {
      setPaymentMethodError('Payment method is required')
      return false
    }
    setPaymentMethodError('')
    return true
  }

  const validateDate = (value: string): boolean => {
    const validation = validateTransactionDate(
      value, 
      closedPeriods as Array<{ startDate: string; endDate: string; status: 'closed' | 'locked' }>
    )
    
    if (!validation.valid) {
      setDateError(validation.error || 'Invalid date')
      return false
    }
    
    if (validation.warning) {
      setDateError(validation.warning)
      return true
    }
    
    setDateError('')
    return true
  }

  const handleParseTransaction = async () => {
    const isTypeValid = validateTransactionType(transactionType)
    const isAmountValid = validateAmount(amount)
    const isPaymentValid = validatePaymentMethod(paymentMethod)
    const isDateValid = validateDate(date)
    
    if (!isTypeValid || !isAmountValid || !isPaymentValid) {
      toast.error('Please fill in all required fields')
      return
    }
    
    if (!isDateValid && (dateError.includes('required') || dateError.includes('closed'))) {
      if (dateError.includes('closed')) {
        toast.error('Cannot create transaction in closed period', {
          description: dateError
        })
      } else {
        toast.error('Please select a transaction date')
      }
      return
    }

    if (accounts.length === 0) {
      toast.error('Please add accounts first in the Chart of Accounts tab', {
        description: 'Go to the "Chart of Accounts" tab to set up your accounts before recording transactions.'
      })
      return
    }

    setIsProcessing(true)
    try {
      const description = buildDescription()
      const suggestion = await parseNaturalLanguageTransaction(description, accounts, onAuditLog)
      
      const newLines: JournalLine[] = suggestion.lines.map(line => ({
        id: generateId(),
        accountId: line.accountId,
        accountCode: line.accountCode,
        accountName: line.accountName,
        debit: line.debit,
        credit: line.credit,
        description: line.explanation,
        mfrsReference: line.mfrsReference,
        kpmgDisclosure: line.kpmgDisclosure,
        confidence: line.confidence,
        reasoning: line.reasoning
      }))

      setLines(newLines)
      setReasoning(suggestion.reasoning)
      
      const suggestions: Record<string, AccountSuggestion[]> = {}
      newLines.forEach(line => {
        suggestions[line.id] = [{
          accountId: line.accountId,
          reason: line.description || '',
          confidence: line.confidence || suggestion.confidence
        }]
      })
      setAccountSuggestions(suggestions)
      
      toast.success(`AI identified accounts (${suggestion.confidence}% confidence)`)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to analyze transaction'
      toast.error('AI Analysis Failed', {
        description: errorMessage.includes('accounts') 
          ? 'Make sure you have set up your Chart of Accounts first.'
          : 'Please check your description and try again. Include specific amounts and account types (e.g., cash, bank, revenue).'
      })
      console.error('Transaction parsing error:', error)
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
    setTransactionType('')
    setAmount('')
    setPaymentMethod('')
    setAdditionalDetails('')
    setReference('')
    setDate(new Date().toISOString().split('T')[0])
    setLines([])
    setReasoning('')
    setCurrentDraftId(null)
    setAccountSuggestions({})
    setTransactionTypeError('')
    setAmountError('')
    setPaymentMethodError('')
    setDateError('')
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
          <div className="flex flex-col items-center">
            <div className="w-full flex items-center justify-between mb-3">
              <div>
                <CardTitle>Flexible Transaction Entry</CardTitle>
                <CardDescription>Describe any business transaction - government fees, invoices, purchases, and more</CardDescription>
              </div>
            </div>
            <Button
              variant={showEducation ? 'default' : 'outline'}
              size="sm"
              onClick={() => setShowEducation(!showEducation)}
              className="w-auto"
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
                Debits must always equal Credits to maintain balance. The AI will suggest accounts based on your transaction details.
                <div className="mt-3 text-sm">
                  <strong>Required Information:</strong>
                  <ul className="list-disc list-inside mt-1 space-y-1">
                    <li>Transaction type (what happened)</li>
                    <li>Amount (how much money)</li>
                    <li>Payment method (how it was paid/received)</li>
                  </ul>
                  <div className="mt-2 p-2 bg-background/50 rounded">
                    <strong>💡 Flexible Entry:</strong> Don't worry if your transaction is unusual! The system supports all types of business transactions including government fees, stamp duties, invoice collections, and unique scenarios. Just describe what happened.
                  </div>
                </div>
              </AlertDescription>
            </Alert>
          )}

          {dateError && dateError.includes('closed') && (
            <Alert variant="destructive">
              <Warning className="w-4 h-4" />
              <AlertDescription>
                <strong className="block mb-1">Closed Accounting Period</strong>
                {dateError}
                <p className="mt-2 text-sm">Please select a date in an open accounting period or contact your administrator to reopen this period.</p>
              </AlertDescription>
            </Alert>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="transaction-date" className="flex items-center gap-1">
                Date <span className="text-destructive">*</span>
              </Label>
              <Input
                id="transaction-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value)
                  validateDate(e.target.value)
                }}
                onBlur={(e) => validateDate(e.target.value)}
                className={dateError && !dateError.includes('Warning') ? 'border-destructive' : dateError ? 'border-yellow-500' : ''}
              />
              {dateError && (
                <p className={`text-xs font-medium ${
                  dateError.includes('Warning') ? 'text-yellow-600' : 
                  dateError.includes('closed') ? 'text-destructive font-semibold' : 
                  'text-destructive'
                }`}>
                  {dateError}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="transaction-reference">Reference (Optional)</Label>
              <Input
                id="transaction-reference"
                placeholder="e.g., Invoice #123, Check #456"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="transaction-type" className="flex items-center gap-1">
                  Transaction Type <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={transactionType}
                  onValueChange={(value) => {
                    setTransactionType(value)
                    if (value) setTransactionTypeError('')
                  }}
                >
                  <SelectTrigger 
                    id="transaction-type"
                    data-tour="transaction-input"
                    className={transactionTypeError ? 'border-destructive' : ''}
                  >
                    <SelectValue placeholder="Select type..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Received payment">Received payment</SelectItem>
                    <SelectItem value="Made payment">Made payment</SelectItem>
                    <SelectItem value="Paid for">Paid for</SelectItem>
                    <SelectItem value="Purchased">Purchased</SelectItem>
                    <SelectItem value="Sold">Sold</SelectItem>
                    <SelectItem value="Received">Received</SelectItem>
                    <SelectItem value="Deposited">Deposited</SelectItem>
                    <SelectItem value="Withdrew">Withdrew</SelectItem>
                    <SelectItem value="Transferred">Transferred</SelectItem>
                    <SelectItem value="Invested">Invested</SelectItem>
                    <SelectItem value="Paid government fee">Paid government fee</SelectItem>
                    <SelectItem value="Paid stamp duty">Paid stamp duty</SelectItem>
                    <SelectItem value="Paid tax">Paid tax</SelectItem>
                    <SelectItem value="Issued invoice">Issued invoice</SelectItem>
                    <SelectItem value="Collected fee">Collected fee</SelectItem>
                    <SelectItem value="Charged">Charged</SelectItem>
                    <SelectItem value="Accrued">Accrued</SelectItem>
                    <SelectItem value="Refunded">Refunded</SelectItem>
                    <SelectItem value="Reimbursed">Reimbursed</SelectItem>
                    <SelectItem value="Borrowed">Borrowed</SelectItem>
                    <SelectItem value="Repaid loan">Repaid loan</SelectItem>
                  </SelectContent>
                </Select>
                {transactionTypeError && (
                  <p className="text-xs text-destructive">{transactionTypeError}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="transaction-amount" className="flex items-center gap-1">
                  Amount <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="transaction-amount"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value)
                    if (e.target.value && parseFloat(e.target.value) > 0) {
                      setAmountError('')
                    }
                  }}
                  onBlur={(e) => validateAmount(e.target.value)}
                  className={`font-mono ${amountError ? 'border-destructive' : ''}`}
                />
                {amountError && (
                  <p className="text-xs text-destructive">{amountError}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment-method" className="flex items-center gap-1">
                  Payment Method <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={paymentMethod}
                  onValueChange={(value) => {
                    setPaymentMethod(value)
                    if (value) setPaymentMethodError('')
                  }}
                >
                  <SelectTrigger 
                    id="payment-method"
                    className={paymentMethodError ? 'border-destructive' : ''}
                  >
                    <SelectValue placeholder="Select method..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="check">Check</SelectItem>
                    <SelectItem value="bank transfer">Bank Transfer</SelectItem>
                    <SelectItem value="credit card">Credit Card</SelectItem>
                    <SelectItem value="debit card">Debit Card</SelectItem>
                    <SelectItem value="wire transfer">Wire Transfer</SelectItem>
                    <SelectItem value="online payment">Online Payment</SelectItem>
                  </SelectContent>
                </Select>
                {paymentMethodError && (
                  <p className="text-xs text-destructive">{paymentMethodError}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="additional-details">
                Additional Details (Optional)
              </Label>
              <Textarea
                id="additional-details"
                placeholder="e.g., from ABC Corp for consulting services, office supplies for January"
                value={additionalDetails}
                onChange={(e) => setAdditionalDetails(e.target.value)}
                rows={2}
              />
              <p className="text-xs text-muted-foreground">
                Provide context like who, what for, or which period
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={handleParseTransaction}
              disabled={isProcessing || !transactionType || !amount || !paymentMethod}
              className="flex-1"
            >
              <Sparkle className="w-4 h-4 mr-2" />
              {isProcessing ? 'Analyzing Transaction...' : 'Identify Accounts with AI'}
            </Button>
            <Button variant="outline" onClick={handleClear} disabled={isProcessing}>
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
                <div className="text-center space-y-3">
                  <Lightbulb className="w-12 h-12 mx-auto text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium text-foreground mb-1">
                      No journal lines yet
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Fill in the transaction details above and click "Identify Accounts with AI" to get started.
                    </p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-3 mt-3 text-left">
                    <p className="text-xs font-medium mb-1">💡 Quick Tips:</p>
                    <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
                      <li>Select the transaction type from the dropdown</li>
                      <li>Enter the exact amount (e.g., "1500.00")</li>
                      <li>Choose how the payment was made or received</li>
                    </ul>
                  </div>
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
                            <Label className="text-xs flex items-center gap-1">
                              Account <span className="text-destructive">*</span>
                            </Label>
                            <Select
                              value={line.accountId}
                              onValueChange={(value) => handleUpdateLine(line.id, { accountId: value })}
                            >
                              <SelectTrigger className={!line.accountId ? 'border-yellow-500' : ''}>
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
                            {!line.accountId && (
                              <p className="text-xs text-yellow-600">Please select an account</p>
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs flex items-center gap-1">
                              Debit Amount <span className="text-destructive">*</span>
                            </Label>
                            <Input
                              type="number"
                              step="0.01"
                              min="0"
                              placeholder="0.00"
                              value={line.debit || ''}
                              onChange={(e) => handleUpdateLine(line.id, { 
                                debit: parseFloat(e.target.value) || 0,
                                credit: 0
                              })}
                              className={`font-mono ${line.debit === 0 ? 'border-yellow-500' : ''}`}
                            />
                            {line.debit === 0 && (
                              <p className="text-xs text-yellow-600">Enter an amount greater than 0</p>
                            )}
                          </div>
                          <JournalLineDetail line={line} />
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
                            <Label className="text-xs flex items-center gap-1">
                              Account <span className="text-destructive">*</span>
                            </Label>
                            <Select
                              value={line.accountId}
                              onValueChange={(value) => handleUpdateLine(line.id, { accountId: value })}
                            >
                              <SelectTrigger className={!line.accountId ? 'border-yellow-500' : ''}>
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
                            {!line.accountId && (
                              <p className="text-xs text-yellow-600">Please select an account</p>
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs flex items-center gap-1">
                              Credit Amount <span className="text-destructive">*</span>
                            </Label>
                            <Input
                              type="number"
                              step="0.01"
                              min="0"
                              placeholder="0.00"
                              value={line.credit || ''}
                              onChange={(e) => handleUpdateLine(line.id, { 
                                credit: parseFloat(e.target.value) || 0,
                                debit: 0
                              })}
                              className={`font-mono ${line.credit === 0 ? 'border-yellow-500' : ''}`}
                            />
                            {line.credit === 0 && (
                              <p className="text-xs text-yellow-600">Enter an amount greater than 0</p>
                            )}
                          </div>
                          <JournalLineDetail line={line} />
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
                      <strong className="block mb-2">Please fix the following issues:</strong>
                      <ul className="list-disc list-inside space-y-1">
                        {errors.map((error, i) => (
                          <li key={i} className="text-sm">
                            {error.message}
                            {error.field === 'balance' && (
                              <span className="block ml-5 text-xs mt-1 text-muted-foreground">
                                Tip: Make sure your debits equal your credits. Check if you've entered all amounts correctly.
                              </span>
                            )}
                            {error.message.includes('Account is required') && (
                              <span className="block ml-5 text-xs mt-1 text-muted-foreground">
                                Tip: Select an account from the dropdown for each line.
                              </span>
                            )}
                          </li>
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
