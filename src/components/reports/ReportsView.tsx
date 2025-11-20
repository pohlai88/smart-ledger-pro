import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { FileArrowDown, Info } from '@phosphor-icons/react'
import { toast } from 'sonner'
import type { Account, JournalEntry, AccountMapping } from '@/lib/types'
import { formatCurrency, formatDate } from '@/lib/accounting'

interface ReportsViewProps {
  accounts: Account[]
  entries: JournalEntry[]
  mappings: AccountMapping[]
}

export function ReportsView({ accounts, entries, mappings }: ReportsViewProps) {
  const handleExportJournal = () => {
    if (entries.length === 0) {
      toast.error('No journal entries to export')
      return
    }

    const csv = [
      ['Date', 'Reference', 'Description', 'Account Code', 'Account Name', 'Debit', 'Credit'].join(','),
      ...entries.flatMap(entry =>
        entry.lines.map(line =>
          [
            entry.date,
            entry.reference || '',
            `"${entry.description}"`,
            line.accountCode,
            `"${line.accountName}"`,
            line.debit,
            line.credit
          ].join(',')
        )
      )
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `journal-entries-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Journal entries exported')
  }

  const handleExportAccounts = () => {
    if (accounts.length === 0) {
      toast.error('No accounts to export')
      return
    }

    const csv = [
      ['Code', 'Name', 'Type', 'Standard', 'Description'].join(','),
      ...accounts.map(account =>
        [
          account.code,
          `"${account.name}"`,
          account.type,
          account.standard,
          account.description ? `"${account.description}"` : ''
        ].join(',')
      )
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `chart-of-accounts-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Chart of accounts exported')
  }

  const handleExportMappings = () => {
    if (mappings.length === 0) {
      toast.error('No mappings to export')
      return
    }

    const csv = [
      ['Old Code', 'Old Name', 'New Code', 'New Name', 'Confidence', 'Status'].join(','),
      ...mappings.map(mapping =>
        [
          mapping.oldAccountCode,
          `"${mapping.oldAccountName}"`,
          mapping.newAccountCode,
          `"${mapping.newAccountName}"`,
          mapping.confidence,
          mapping.status
        ].join(',')
      )
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `account-mappings-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Account mappings exported')
  }

  const accountsByType = accounts.reduce((acc, account) => {
    acc[account.type] = (acc[account.type] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const totalDebits = entries.reduce((sum, entry) => 
    sum + entry.lines.reduce((lineSum, line) => lineSum + line.debit, 0), 0
  )

  const totalCredits = entries.reduce((sum, entry) => 
    sum + entry.lines.reduce((lineSum, line) => lineSum + line.credit, 0), 0
  )

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Reports & Exports</CardTitle>
          <CardDescription>View summaries and export data for external use</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="p-4">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Total Accounts</p>
                <p className="text-3xl font-semibold">{accounts.length}</p>
              </div>
            </Card>
            <Card className="p-4">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Journal Entries</p>
                <p className="text-3xl font-semibold">{entries.length}</p>
              </div>
            </Card>
            <Card className="p-4">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Account Mappings</p>
                <p className="text-3xl font-semibold">{mappings.length}</p>
              </div>
            </Card>
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="text-lg font-medium">Export Data</h3>
            <div className="grid gap-3">
              <Card className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">Journal Entries</h4>
                    <p className="text-sm text-muted-foreground">
                      Export all transactions as CSV
                    </p>
                  </div>
                  <Button
                    onClick={handleExportJournal}
                    disabled={entries.length === 0}
                    variant="outline"
                  >
                    <FileArrowDown className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">Chart of Accounts</h4>
                    <p className="text-sm text-muted-foreground">
                      Export all accounts as CSV
                    </p>
                  </div>
                  <Button
                    onClick={handleExportAccounts}
                    disabled={accounts.length === 0}
                    variant="outline"
                  >
                    <FileArrowDown className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">Account Mappings</h4>
                    <p className="text-sm text-muted-foreground">
                      Export mapping results as CSV
                    </p>
                  </div>
                  <Button
                    onClick={handleExportMappings}
                    disabled={mappings.length === 0}
                    variant="outline"
                  >
                    <FileArrowDown className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </Card>
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="text-lg font-medium">Summary Statistics</h3>
            
            {accounts.length > 0 && (
              <Card className="p-4">
                <h4 className="font-medium mb-3">Account Distribution</h4>
                <div className="space-y-2">
                  {Object.entries(accountsByType).map(([type, count]) => (
                    <div key={type} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{type}</Badge>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {count} account{count !== 1 ? 's' : ''}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {entries.length > 0 && (
              <Card className="p-4">
                <h4 className="font-medium mb-3">Transaction Totals</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Total Debits</span>
                    <span className="font-mono font-medium">{formatCurrency(totalDebits)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Total Credits</span>
                    <span className="font-mono font-medium">{formatCurrency(totalCredits)}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Balance</span>
                    <span className="font-mono font-medium">
                      {formatCurrency(Math.abs(totalDebits - totalCredits))}
                    </span>
                  </div>
                </div>
              </Card>
            )}

            {mappings.length > 0 && (
              <Card className="p-4">
                <h4 className="font-medium mb-3">Mapping Status</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="default">Approved</Badge>
                    <span className="text-sm text-muted-foreground">
                      {mappings.filter(m => m.status === 'approved').length} mappings
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary">Suggested</Badge>
                    <span className="text-sm text-muted-foreground">
                      {mappings.filter(m => m.status === 'suggested').length} mappings
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <Badge variant="destructive">Rejected</Badge>
                    <span className="text-sm text-muted-foreground">
                      {mappings.filter(m => m.status === 'rejected').length} mappings
                    </span>
                  </div>
                </div>
              </Card>
            )}
          </div>

          {entries.length > 0 && (
            <>
              <Separator />
              <Alert>
                <Info className="w-4 h-4" />
                <AlertDescription>
                  Recent transactions are shown in the Transactions tab. Export data for complete reporting and analysis.
                </AlertDescription>
              </Alert>
            </>
          )}
        </CardContent>
      </Card>

      {entries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>Last 5 journal entries</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {entries.slice(0, 5).map(entry => (
              <Card key={entry.id} className="p-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{entry.description}</span>
                    <span className="text-sm text-muted-foreground">{formatDate(entry.date)}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Debits: </span>
                      <span className="font-mono">
                        {formatCurrency(entry.lines.reduce((sum, l) => sum + l.debit, 0))}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Credits: </span>
                      <span className="font-mono">
                        {formatCurrency(entry.lines.reduce((sum, l) => sum + l.credit, 0))}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
