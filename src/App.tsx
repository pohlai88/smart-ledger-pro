import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Toaster } from '@/components/ui/sonner'
import { toast } from 'sonner'
import { Calculator, Table, ArrowsLeftRight, FileArrowDown, Question, Flask } from '@phosphor-icons/react'
import type { Account, JournalEntry, AccountMapping, AIAuditLog, AccountingPeriod } from '@/lib/types'
import { TransactionEntry } from '@/components/transaction/TransactionEntry'
import { ChartOfAccounts } from '@/components/accounts/ChartOfAccounts'
import { AccountMappingView } from '@/components/mapping/AccountMappingView'
import { ReportsView } from '@/components/reports/ReportsView'
import { SSTTestRunner } from '@/components/testing/SSTTestRunner'
import { assertInvariants } from '@/lib/ledger-invariants'
import { Onboarding } from '@/components/onboarding/Onboarding'
import { WelcomeDialog } from '@/components/onboarding/WelcomeDialog'
import { createLedgerAIWizardSteps } from '@/components/onboarding/wizard-steps-new'

function App() {
  const [accountsRaw, setAccounts] = useKV<Account[]>('accounts', [])
  const [entriesRaw, setEntries] = useKV<JournalEntry[]>('journal-entries', [])
  const [mappingsRaw, setMappings] = useKV<AccountMapping[]>('account-mappings', [])
  const [aiLogsRaw, setAiLogs] = useKV<AIAuditLog[]>('ai-audit-logs', [])
  const [periodsRaw, setAccountingPeriods] = useKV<AccountingPeriod[]>('accounting-periods', [])
  const [hasCompletedTour, setHasCompletedTour] = useKV<boolean>('onboarding-completed', false)
  
  const accounts = Array.isArray(accountsRaw) ? accountsRaw : []
  const entries = Array.isArray(entriesRaw) ? entriesRaw : []
  const mappings = Array.isArray(mappingsRaw) ? mappingsRaw : []
  const aiLogs = Array.isArray(aiLogsRaw) ? aiLogsRaw : []
  const accountingPeriods = Array.isArray(periodsRaw) ? periodsRaw : []
  
  const [showWelcome, setShowWelcome] = useState(false)
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [activeTab, setActiveTab] = useState('transactions')

  useEffect(() => {
    if (!hasCompletedTour) {
      const timer = setTimeout(() => {
        setShowWelcome(true)
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [hasCompletedTour])
  
  const safeSetEntries = (updater: (current: JournalEntry[]) => JournalEntry[]) => {
    setEntries((current) => {
      const safeArray = Array.isArray(current) ? current : []
      const updated = updater(safeArray)
      
      if (updated.length > safeArray.length) {
        const newEntry = updated[0]
        try {
          assertInvariants(newEntry, accounts, accountingPeriods)
        } catch (error) {
          toast.error(error instanceof Error ? error.message : 'Invalid journal entry')
          return safeArray
        }
      }
      
      return updated
    })
  }
  
  const addAuditLog = (log: AIAuditLog) => {
    setAiLogs((current) => {
      const safeArray = Array.isArray(current) ? current : []
      return [log, ...safeArray].slice(0, 1000)
    })
  }

  const handleOnboardingComplete = () => {
    setShowOnboarding(false)
    setHasCompletedTour(true)
    toast.success('Tutorial completed!')
  }

  const handleOnboardingClose = () => {
    setShowOnboarding(false)
    setHasCompletedTour(true)
  }

  const handleStartTutorial = () => {
    setShowWelcome(false)
    setActiveTab('transactions')
    setTimeout(() => {
      setShowOnboarding(true)
    }, 300)
  }

  const handleSkipWelcome = () => {
    setShowWelcome(false)
    setHasCompletedTour(true)
  }

  const handleShowTutorial = () => {
    setActiveTab('transactions')
    setTimeout(() => {
      setShowOnboarding(true)
    }, 300)
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card" data-tour="header">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-semibold text-foreground tracking-tight">Ledger AI</h1>
              <p className="text-sm text-muted-foreground mt-1">Intelligent Accounting System</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleShowTutorial}
              className="gap-2"
            >
              <Question className="w-4 h-4" />
              <span className="hidden sm:inline">How to Use</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5" data-tour="tabs">
            <TabsTrigger value="transactions" className="gap-2" data-tour="transactions-tab">
              <Calculator className="w-4 h-4" />
              <span className="hidden sm:inline">Transactions</span>
            </TabsTrigger>
            <TabsTrigger value="accounts" className="gap-2" data-tour="accounts-tab">
              <Table className="w-4 h-4" />
              <span className="hidden sm:inline">Chart of Accounts</span>
            </TabsTrigger>
            <TabsTrigger value="mapping" className="gap-2" data-tour="mapping-tab">
              <ArrowsLeftRight className="w-4 h-4" />
              <span className="hidden sm:inline">Account Mapping</span>
            </TabsTrigger>
            <TabsTrigger value="reports" className="gap-2" data-tour="reports-tab">
              <FileArrowDown className="w-4 h-4" />
              <span className="hidden sm:inline">Reports</span>
            </TabsTrigger>
            <TabsTrigger value="testing" className="gap-2">
              <Flask className="w-4 h-4" />
              <span className="hidden sm:inline">SST Tests</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="transactions" className="space-y-6">
            <TransactionEntry
              accounts={accounts}
              entries={entries}
              accountingPeriods={accountingPeriods}
              onAddEntry={(entry) => safeSetEntries((current) => [entry, ...current])}
              onUpdateEntry={(id, updated) =>
                safeSetEntries((current) =>
                  current.map((e) => (e.id === id ? { ...e, ...updated } : e))
                )
              }
              onDeleteEntry={(id) =>
                setEntries((current) => {
                  const safeArray = Array.isArray(current) ? current : []
                  return safeArray.filter((e) => e.id !== id)
                })
              }
              onBulkDelete={(ids) =>
                setEntries((current) => {
                  const safeArray = Array.isArray(current) ? current : []
                  return safeArray.filter((e) => !ids.includes(e.id))
                })
              }
              onClearAll={() => setEntries([])}
              onAuditLog={addAuditLog}
            />
          </TabsContent>

          <TabsContent value="accounts" className="space-y-6">
            <ChartOfAccounts
              accounts={accounts}
              onAddAccount={(account) => setAccounts((current) => {
                const safeArray = Array.isArray(current) ? current : []
                return [...safeArray, account]
              })}
              onUpdateAccount={(id, updated) =>
                setAccounts((current) => {
                  const safeArray = Array.isArray(current) ? current : []
                  return safeArray.map((a) => (a.id === id ? { ...a, ...updated } : a))
                })
              }
              onDeleteAccount={(id) =>
                setAccounts((current) => {
                  const safeArray = Array.isArray(current) ? current : []
                  return safeArray.filter((a) => a.id !== id)
                })
              }
              onImportAccounts={(imported) => setAccounts((current) => {
                const safeArray = Array.isArray(current) ? current : []
                return [...safeArray, ...imported]
              })}
            />
          </TabsContent>

          <TabsContent value="mapping" className="space-y-6">
            <AccountMappingView
              accounts={accounts}
              mappings={mappings}
              onUpdateMappings={(updated) => setMappings(updated)}
              onAuditLog={addAuditLog}
            />
          </TabsContent>

          <TabsContent value="reports" className="space-y-6">
            <ReportsView accounts={accounts} entries={entries} mappings={mappings} />
          </TabsContent>

          <TabsContent value="testing" className="space-y-6">
            <SSTTestRunner accounts={accounts} />
          </TabsContent>
        </Tabs>
      </main>

      <WelcomeDialog
        isOpen={showWelcome}
        onStart={handleStartTutorial}
        onSkip={handleSkipWelcome}
      />

      <Onboarding
        steps={createLedgerAIWizardSteps()}
        isOpen={showOnboarding}
        onClose={handleOnboardingClose}
        onComplete={handleOnboardingComplete}
      />

      <Toaster />
    </div>
  )
}

export default App
