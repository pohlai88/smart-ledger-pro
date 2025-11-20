import { useState, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { UploadSimple, CheckCircle, Warning, Download, X } from '@phosphor-icons/react'
import { toast } from 'sonner'
import type { Account, JournalEntry, JournalLine } from '@/lib/types'
import { validateJournalEntry, calculateBalance, generateId } from '@/lib/accounting'

interface CSVRow {
  [key: string]: string
}

interface ParsedEntry {
  date: string
  description: string
  reference?: string
  accountCode: string
  accountName: string
  debit: number
  credit: number
  isValid: boolean
  errors: string[]
}

interface CSVUploadProps {
  accounts: Account[]
  onImportEntries: (entries: JournalEntry[]) => void
}

export function CSVUpload({ accounts, onImportEntries }: CSVUploadProps) {
  const [csvData, setCSVData] = useState<CSVRow[]>([])
  const [headers, setHeaders] = useState<string[]>([])
  const [columnMap, setColumnMap] = useState<Record<string, string>>({})
  const [parsedEntries, setParsedEntries] = useState<ParsedEntry[]>([])
  const [step, setStep] = useState<'upload' | 'map' | 'validate'>('upload')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const requiredFields = [
    { key: 'date', label: 'Date' },
    { key: 'description', label: 'Description' },
    { key: 'accountCode', label: 'Account Code' },
    { key: 'debit', label: 'Debit Amount' },
    { key: 'credit', label: 'Credit Amount' }
  ]

  const optionalFields = [
    { key: 'reference', label: 'Reference' },
    { key: 'accountName', label: 'Account Name' }
  ]

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result as string
      parseCSV(text)
    }
    reader.readAsText(file)
  }

  const parseCSV = (text: string) => {
    const lines = text.split('\n').filter(line => line.trim())
    if (lines.length < 2) {
      toast.error('CSV file must have at least a header row and one data row')
      return
    }

    const headerLine = lines[0]
    const parsedHeaders = headerLine.split(',').map(h => h.trim().replace(/^"|"$/g, ''))
    setHeaders(parsedHeaders)

    const rows: CSVRow[] = []
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim().replace(/^"|"$/g, ''))
      const row: CSVRow = {}
      parsedHeaders.forEach((header, index) => {
        row[header] = values[index] || ''
      })
      rows.push(row)
    }

    setCSVData(rows)
    autoMapColumns(parsedHeaders)
    setStep('map')
    toast.success(`Loaded ${rows.length} rows from CSV`)
  }

  const autoMapColumns = (csvHeaders: string[]) => {
    const mapping: Record<string, string> = {}
    
    csvHeaders.forEach(header => {
      const lower = header.toLowerCase()
      if (lower.includes('date')) mapping.date = header
      else if (lower.includes('description') || lower.includes('desc')) mapping.description = header
      else if (lower.includes('reference') || lower.includes('ref')) mapping.reference = header
      else if (lower.includes('account') && lower.includes('code')) mapping.accountCode = header
      else if (lower.includes('account') && lower.includes('name')) mapping.accountName = header
      else if (lower.includes('debit') || lower.includes('dr')) mapping.debit = header
      else if (lower.includes('credit') || lower.includes('cr')) mapping.credit = header
    })
    
    setColumnMap(mapping)
  }

  const handleValidate = () => {
    const entries: ParsedEntry[] = []
    
    for (const row of csvData) {
      const date = row[columnMap.date] || ''
      const description = row[columnMap.description] || ''
      const reference = columnMap.reference ? row[columnMap.reference] : undefined
      const accountCode = row[columnMap.accountCode] || ''
      const accountName = columnMap.accountName ? row[columnMap.accountName] : ''
      const debitStr = row[columnMap.debit] || '0'
      const creditStr = row[columnMap.credit] || '0'
      
      const debit = parseFloat(debitStr.replace(/[^0-9.-]/g, '')) || 0
      const credit = parseFloat(creditStr.replace(/[^0-9.-]/g, '')) || 0
      
      const errors: string[] = []
      
      if (!date) errors.push('Missing date')
      if (!description) errors.push('Missing description')
      if (!accountCode) errors.push('Missing account code')
      
      const account = accounts.find(a => a.code === accountCode)
      if (!account) {
        errors.push(`Invalid account code: ${accountCode}`)
      }
      
      if (debit === 0 && credit === 0) {
        errors.push('Either debit or credit must be non-zero')
      }
      
      if (debit !== 0 && credit !== 0) {
        errors.push('Cannot have both debit and credit on same line')
      }
      
      entries.push({
        date,
        description,
        reference,
        accountCode,
        accountName: account?.name || accountName,
        debit,
        credit,
        isValid: errors.length === 0,
        errors
      })
    }
    
    setParsedEntries(entries)
    setStep('validate')
    
    const validCount = entries.filter(e => e.isValid).length
    const invalidCount = entries.length - validCount
    
    if (invalidCount > 0) {
      toast.error(`${invalidCount} row${invalidCount !== 1 ? 's have' : ' has'} errors`)
    } else {
      toast.success(`All ${validCount} rows validated successfully`)
    }
  }

  const handleImport = () => {
    const validEntries = parsedEntries.filter(e => e.isValid)
    
    const entriesByDescription = new Map<string, ParsedEntry[]>()
    validEntries.forEach(entry => {
      const key = `${entry.date}-${entry.description}-${entry.reference || ''}`
      if (!entriesByDescription.has(key)) {
        entriesByDescription.set(key, [])
      }
      entriesByDescription.get(key)!.push(entry)
    })
    
    const journalEntries: JournalEntry[] = []
    
    entriesByDescription.forEach((entries, key) => {
      const firstEntry = entries[0]
      
      const lines: JournalLine[] = entries.map(entry => {
        const account = accounts.find(a => a.code === entry.accountCode)!
        return {
          id: generateId(),
          accountId: account.id,
          accountCode: account.code,
          accountName: account.name,
          debit: entry.debit,
          credit: entry.credit
        }
      })
      
      const balance = calculateBalance(lines)
      const errors = validateJournalEntry(lines)
      
      journalEntries.push({
        id: generateId(),
        date: firstEntry.date,
        description: firstEntry.description,
        reference: firstEntry.reference,
        lines,
        status: balance.balanced && errors.length === 0 ? 'posted' : 'draft',
        createdAt: new Date().toISOString()
      })
    })
    
    onImportEntries(journalEntries)
    handleReset()
    toast.success(`Imported ${journalEntries.length} journal entries`)
  }

  const handleReset = () => {
    setCSVData([])
    setHeaders([])
    setColumnMap({})
    setParsedEntries([])
    setStep('upload')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const downloadTemplate = () => {
    const template = 'Date,Description,Reference,Account Code,Debit,Credit\n2024-01-15,Sample transaction,INV-001,1010,1000.00,0.00\n2024-01-15,Sample transaction,INV-001,4010,0.00,1000.00'
    const blob = new Blob([template], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'journal_entry_template.csv'
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Template downloaded')
  }

  const validCount = parsedEntries.filter(e => e.isValid).length
  const invalidCount = parsedEntries.length - validCount

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Bulk CSV Upload</CardTitle>
            <CardDescription>Import multiple journal entries from a CSV file</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={downloadTemplate}>
            <Download className="w-4 h-4 mr-2" />
            Download Template
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {step === 'upload' && (
          <div className="space-y-4">
            <Alert>
              <AlertDescription>
                <strong>CSV Format:</strong> Your file should have columns for Date, Description, Account Code, Debit, and Credit.
                Each row represents one line in a journal entry. Multiple rows with the same date/description will be grouped together.
              </AlertDescription>
            </Alert>
            
            <div className="border-2 border-dashed rounded-lg p-8">
              <div className="text-center space-y-4">
                <UploadSimple className="w-16 h-16 mx-auto text-muted-foreground" />
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="csv-upload"
                  />
                  <Button asChild>
                    <label htmlFor="csv-upload" className="cursor-pointer">
                      Choose CSV File
                    </label>
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Upload a CSV file with journal entry data
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 'map' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Map CSV Columns</h3>
                <p className="text-sm text-muted-foreground">Match your CSV columns to the required fields</p>
              </div>
              <Button variant="ghost" size="sm" onClick={handleReset}>
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>

            <div className="space-y-3">
              {requiredFields.map(field => (
                <div key={field.key} className="grid grid-cols-2 gap-4 items-center">
                  <Label className="font-medium">{field.label} *</Label>
                  <Select
                    value={columnMap[field.key] || ''}
                    onValueChange={(value) => setColumnMap({ ...columnMap, [field.key]: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select column..." />
                    </SelectTrigger>
                    <SelectContent>
                      {headers.map(header => (
                        <SelectItem key={header} value={header}>
                          {header}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}

              {optionalFields.map(field => (
                <div key={field.key} className="grid grid-cols-2 gap-4 items-center">
                  <Label className="text-muted-foreground">{field.label}</Label>
                  <Select
                    value={columnMap[field.key] || ''}
                    onValueChange={(value) => setColumnMap({ ...columnMap, [field.key]: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="(Optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">None</SelectItem>
                      {headers.map(header => (
                        <SelectItem key={header} value={header}>
                          {header}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <Button onClick={handleValidate} className="flex-1">
                Validate & Preview
              </Button>
            </div>
          </div>
        )}

        {step === 'validate' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Validation Results</h3>
                <div className="flex gap-4 mt-1">
                  <Badge variant="default" className="bg-secondary">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    {validCount} Valid
                  </Badge>
                  {invalidCount > 0 && (
                    <Badge variant="destructive">
                      <Warning className="w-3 h-3 mr-1" />
                      {invalidCount} Invalid
                    </Badge>
                  )}
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={handleReset}>
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>

            <div className="border rounded-lg overflow-hidden">
              <div className="max-h-96 overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Account</TableHead>
                      <TableHead className="text-right">Debit</TableHead>
                      <TableHead className="text-right">Credit</TableHead>
                      <TableHead>Errors</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parsedEntries.map((entry, index) => (
                      <TableRow key={index} className={entry.isValid ? '' : 'bg-destructive/5'}>
                        <TableCell>
                          {entry.isValid ? (
                            <CheckCircle className="w-4 h-4 text-secondary" />
                          ) : (
                            <Warning className="w-4 h-4 text-destructive" />
                          )}
                        </TableCell>
                        <TableCell className="text-sm">{entry.date}</TableCell>
                        <TableCell className="text-sm">{entry.description}</TableCell>
                        <TableCell className="text-sm font-mono">
                          {entry.accountCode} - {entry.accountName}
                        </TableCell>
                        <TableCell className="text-right text-sm font-mono">
                          {entry.debit > 0 ? entry.debit.toFixed(2) : ''}
                        </TableCell>
                        <TableCell className="text-right text-sm font-mono">
                          {entry.credit > 0 ? entry.credit.toFixed(2) : ''}
                        </TableCell>
                        <TableCell className="text-xs text-destructive">
                          {entry.errors.join(', ')}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            {invalidCount > 0 && (
              <Alert variant="destructive">
                <Warning className="w-4 h-4" />
                <AlertDescription>
                  Please correct the errors in your CSV file and try again. Only valid entries can be imported.
                </AlertDescription>
              </Alert>
            )}

            <div className="flex gap-3">
              <Button
                onClick={handleImport}
                disabled={validCount === 0}
                className="flex-1"
              >
                Import {validCount} Valid Entr{validCount !== 1 ? 'ies' : 'y'}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
