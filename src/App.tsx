import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Toaster } from '@/components/ui/sonner'
import { toast } from 'sonner'
import { Calculator, Table, ArrowsLeftRight, FileArrowDown, Question } from '@phosphor-icons/react'
import type { Account, JournalEntry, AccountMapping, AIAuditLog } from '@/lib/types'
import { TransactionEntry } from '@/components/transaction/TransactionEntry'
import { ChartOfAccounts } from '@/components/accounts/ChartOfAccounts'
import { AccountMappingView } from '@/components/mapping/AccountMappingView'
import { ReportsView } from '@/components/reports/ReportsView'
import { assertInvariants } from '@/lib/ledger-invariants'
import { Onboarding } from '@/components/onboarding/Onboarding'
import { WelcomeDialog } from '@/components/onboarding/WelcomeDialog'
import { OnboardingChoiceDialog } from '@/components/onboarding/OnboardingChoiceDialog'
import { createLedgerAIWizardSteps } from '@/components/onboarding/wizard-steps-new'
import { ledgerAITourSteps } from '@/components/onboarding/tour-steps'

function App() {
  const [accounts, setAccounts] = useKV<Account[]>('accounts', [])
  const [entries, setEntries] = useKV<JournalEntry[]>('journal-entries', [])
  const [mappings, setMappings] = useKV<AccountMapping[]>('account-mappings', [])
  const [aiLogs, setAiLogs] = useKV<AIAuditLog[]>('ai-audit-logs', [])
  const [hasCompletedTour, setHasCompletedTour] = useKV<boolean>('onboarding-completed', false)
  
  const [showWelcome, setShowWelcome] = useState(false)
  const [showChoice, setShowChoice] = useState(false)
  const [onboardingMode, setOnboardingMode] = useState<'wizard' | 'tour' | null>(null)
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

  const handleOnboardingComplete = () => {
    setOnboardingMode(null)
    setHasCompletedTour(true)
    toast.success('Tutorial completed! You can replay it anytime from the "How to Use" button.')
  }

  const handleOnboardingClose = () => {
    setOnboardingMode(null)
    setHasCompletedTour(true)
  }

  const handleStartWizard = () => {
    setShowWelcome(false)
    setShowChoice(false)
    setActiveTab('transactions')
    setTimeout(() => {
      setOnboardingMode('wizard')
    }, 300)
  }

  const handleStartTour = () => {
    setShowWelcome(false)
    setShowChoice(false)
    setActiveTab('transactions')
    setTimeout(() => {
      setOnboardingMode('tour')
    }, 300)
  }

  const handleSkipWelcome = () => {
    setShowWelcome(false)
    setHasCompletedTour(true)
  }

  const handleShowChoice = () => {
    setShowChoice(true)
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
              onClick={handleShowChoice}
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
          <TabsList className="grid w-full grid-cols-4" data-tour="tabs">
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

      <WelcomeDialog
        isOpen={showWelcome}
        onStartWizard={handleStartWizard}
        onStartTour={handleStartTour}
        onSkip={handleSkipWelcome}
      />

      <OnboardingChoiceDialog
        isOpen={showChoice}
        onStartWizard={handleStartWizard}
        onStartTour={handleStartTour}
        onClose={() => setShowChoice(false)}
      />

      <Onboarding
        mode={onboardingMode || 'wizard'}
        wizardSteps={createLedgerAIWizardSteps()}
        tourSteps={ledgerAITourSteps}
        isOpen={onboardingMode !== null}
        onClose={handleOnboardingClose}
        onComplete={handleOnboardingComplete}
      />

      <Toaster />
    </div>
  )
}

export default App
