import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Toaster } from '@/components/ui/sonner'
import { toast } from 'sonner'
import { Calculator, Table, ArrowsLeftRight, FileArrowDown } from '@phosphor-icons/react'
import type { Account, JournalEntry, AccountMapping, AIAuditLog } from '@/lib/types'
import { TransactionEntry } from '@/components/transaction/TransactionEntry'
import { ChartOfAccounts } from '@/components/accounts/ChartOfAccounts'
import { AccountMappingView } from '@/components/mapping/AccountMappingView'
import { ReportsView } from '@/components/reports/ReportsView'
import { assertInvariants } from '@/lib/ledger-invariants'

function App() {
  const [accounts, setAccounts] = useKV<Account[]>('accounts', [])
  const [entries, setEntries] = useKV<JournalEntry[]>('journal-entries', [])
  const [mappings, setMappings] = useKV<AccountMapping[]>('account-mappings', [])
  const [aiLogs, setAiLogs] = useKV<AIAuditLog[]>('ai-audit-logs', [])
  
  const safeSetEntries = (updater: (current: JournalEntry[]) => JournalEntry[]) => {
    setEntries((current) => {
      const safeArray = current || []
      const updated = updater(safeArray)
      
      if (updated.length > safeArray.length) {
        const newEntry = updated[0]
        try {
          assertInvariants(newEntry, accounts || [])
        } catch (error) {
          toast.error(error instanceof Error ? error.message : 'Invalid journal entry')
          return safeArray
        }
      }
      
      return updated
    })
  }
  
  const addAuditLog = (log: AIAuditLog) => {
    setAiLogs((current) => [log, ...(current || [])].slice(0, 1000))
  }
  
  const [activeTab, setActiveTab] = useState('transactions')

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-semibold text-foreground tracking-tight">Ledger AI</h1>
              <p className="text-sm text-muted-foreground mt-1">Intelligent Accounting System</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="transactions" className="gap-2">
              <Calculator className="w-4 h-4" />
              <span className="hidden sm:inline">Transactions</span>
            </TabsTrigger>
            <TabsTrigger value="accounts" className="gap-2">
              <Table className="w-4 h-4" />
              <span className="hidden sm:inline">Chart of Accounts</span>
            </TabsTrigger>
            <TabsTrigger value="mapping" className="gap-2">
              <ArrowsLeftRight className="w-4 h-4" />
              <span className="hidden sm:inline">Account Mapping</span>
            </TabsTrigger>
            <TabsTrigger value="reports" className="gap-2">
              <FileArrowDown className="w-4 h-4" />
              <span className="hidden sm:inline">Reports</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="transactions" className="space-y-6">
            <TransactionEntry
              accounts={accounts || []}
              entries={entries || []}
              onAddEntry={(entry) => safeSetEntries((current) => [entry, ...current])}
              onUpdateEntry={(id, updated) =>
                safeSetEntries((current) =>
                  current.map((e) => (e.id === id ? { ...e, ...updated } : e))
                )
              }
              onDeleteEntry={(id) =>
                setEntries((current) => (current || []).filter((e) => e.id !== id))
              }
              onBulkDelete={(ids) =>
                setEntries((current) => (current || []).filter((e) => !ids.includes(e.id)))
              }
              onClearAll={() => setEntries([])}
              onAuditLog={addAuditLog}
            />
          </TabsContent>

          <TabsContent value="accounts" className="space-y-6">
            <ChartOfAccounts
              accounts={accounts || []}
              onAddAccount={(account) => setAccounts((current) => [...(current || []), account])}
              onUpdateAccount={(id, updated) =>
                setAccounts((current) =>
                  (current || []).map((a) => (a.id === id ? { ...a, ...updated } : a))
                )
              }
              onDeleteAccount={(id) =>
                setAccounts((current) => (current || []).filter((a) => a.id !== id))
              }
              onImportAccounts={(imported) => setAccounts((current) => [...(current || []), ...imported])}
            />
          </TabsContent>

          <TabsContent value="mapping" className="space-y-6">
            <AccountMappingView
              accounts={accounts || []}
              mappings={mappings || []}
              onUpdateMappings={(updated) => setMappings(updated)}
              onAuditLog={addAuditLog}
            />
          </TabsContent>

          <TabsContent value="reports" className="space-y-6">
            <ReportsView accounts={accounts || []} entries={entries || []} mappings={mappings || []} />
          </TabsContent>
        </Tabs>
      </main>

      <Toaster />
    </div>
  )
}

export default App
