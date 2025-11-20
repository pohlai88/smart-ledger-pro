import { useState } from 'react'
import type { WizardStep } from './OnboardingWizard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Calculator, 
  Table, 
  ArrowsLeftRight, 
  FileArrowDown, 
  Sparkle, 
  CheckCircle,
  Books,
  CreditCard
} from '@phosphor-icons/react'

export const createLedgerAIWizardSteps = (): WizardStep[] => {
  return [
    {
      id: 'welcome',
      title: 'Welcome to Ledger AI',
      description: 'Your intelligent accounting assistant that helps you record transactions, manage your chart of accounts, and generate financial reports—all powered by AI.',
      canProgress: true,
      illustration: (
        <div className="relative w-full h-48 flex items-center justify-center">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20 rounded-2xl blur-3xl" />
          <div className="relative flex items-center gap-8">
            <div className="p-6 rounded-2xl bg-background border-2 border-primary/30 shadow-xl">
              <Calculator className="w-16 h-16 text-primary" weight="duotone" />
            </div>
            <div className="p-6 rounded-2xl bg-background border-2 border-secondary/30 shadow-xl">
              <Sparkle className="w-16 h-16 text-secondary" weight="fill" />
            </div>
            <div className="p-6 rounded-2xl bg-background border-2 border-accent/30 shadow-xl">
              <Books className="w-16 h-16 text-accent" weight="duotone" />
            </div>
          </div>
        </div>
      ),
      content: (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Card className="p-4 border-2 hover:border-primary/30 transition-colors">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Calculator className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm mb-1">Natural Language Entry</h4>
                  <p className="text-xs text-muted-foreground">Type transactions in plain English</p>
                </div>
              </div>
            </Card>
            <Card className="p-4 border-2 hover:border-secondary/30 transition-colors">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-secondary/10">
                  <Table className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm mb-1">Chart of Accounts</h4>
                  <p className="text-xs text-muted-foreground">Organize accounts hierarchically</p>
                </div>
              </div>
            </Card>
            <Card className="p-4 border-2 hover:border-accent/30 transition-colors">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-accent/10">
                  <ArrowsLeftRight className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm mb-1">Account Mapping</h4>
                  <p className="text-xs text-muted-foreground">Migrate legacy accounts</p>
                </div>
              </div>
            </Card>
            <Card className="p-4 border-2 hover:border-primary/30 transition-colors">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <FileArrowDown className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm mb-1">Financial Reports</h4>
                  <p className="text-xs text-muted-foreground">Generate and export reports</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: 'transaction-demo',
      title: 'Try Natural Language Entry',
      description: 'Simply type what happened in plain English. Our AI will automatically create the proper double-entry journal with debits and credits.',
      canProgress: true,
      content: <TransactionDemoStep />,
    },
    {
      id: 'understanding-entries',
      title: 'Understanding Journal Entries',
      description: 'Every transaction affects at least two accounts. Debits must always equal credits—this is the foundation of double-entry accounting.',
      canProgress: true,
      content: (
        <div className="space-y-6">
          <Card className="p-6 border-2 border-primary/20 bg-primary/5">
            <h4 className="font-semibold mb-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-primary" weight="fill" />
              Example: Paying Rent
            </h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-background rounded-lg border">
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/30">
                    Debit
                  </Badge>
                  <span className="font-medium">Rent Expense</span>
                </div>
                <span className="font-mono font-semibold">$1,000.00</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-background rounded-lg border">
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="bg-secondary/10 text-secondary border-secondary/30">
                    Credit
                  </Badge>
                  <span className="font-medium">Cash</span>
                </div>
                <span className="font-mono font-semibold">$1,000.00</span>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Why?</strong> Rent is an expense (increases with debit), 
                and cash decreases (decreases with credit). The entry balances at $1,000.
              </p>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-4">
            <Card className="p-4">
              <h5 className="font-semibold text-sm mb-2 text-destructive">Debit Increases:</h5>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Assets (Cash, Inventory)</li>
                <li>• Expenses (Rent, Salaries)</li>
                <li>• Dividends</li>
              </ul>
            </Card>
            <Card className="p-4">
              <h5 className="font-semibold text-sm mb-2 text-secondary">Credit Increases:</h5>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Liabilities (Loans, Payables)</li>
                <li>• Equity (Capital, Retained Earnings)</li>
                <li>• Revenue (Sales, Service Income)</li>
              </ul>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: 'chart-of-accounts',
      title: 'Chart of Accounts',
      description: 'Your chart of accounts is the foundation of your accounting system. It organizes all accounts by type and helps maintain consistency.',
      canProgress: true,
      illustration: (
        <Card className="w-full max-w-md border-2">
          <div className="p-4 space-y-2">
            <div className="flex items-center gap-2 p-2 rounded bg-primary/10">
              <CreditCard className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold">1000 - Assets</span>
            </div>
            <div className="ml-6 space-y-1">
              <div className="text-xs text-muted-foreground p-1">1010 - Cash</div>
              <div className="text-xs text-muted-foreground p-1">1020 - Accounts Receivable</div>
              <div className="text-xs text-muted-foreground p-1">1030 - Inventory</div>
            </div>
            <div className="flex items-center gap-2 p-2 rounded bg-secondary/10">
              <CreditCard className="w-4 h-4 text-secondary" />
              <span className="text-sm font-semibold">2000 - Liabilities</span>
            </div>
            <div className="ml-6 space-y-1">
              <div className="text-xs text-muted-foreground p-1">2010 - Accounts Payable</div>
              <div className="text-xs text-muted-foreground p-1">2020 - Loans Payable</div>
            </div>
            <div className="flex items-center gap-2 p-2 rounded bg-accent/10">
              <CreditCard className="w-4 h-4 text-accent" />
              <span className="text-sm font-semibold">3000 - Equity</span>
            </div>
          </div>
        </Card>
      ),
      content: (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            You can create accounts manually, import from CSV/Excel, or use KPMG-recommended 
            templates for different accounting standards (GAAP, IFRS, MFRS).
          </p>
          <div className="grid grid-cols-3 gap-3">
            <Card className="p-4 text-center">
              <div className="text-2xl font-bold text-primary mb-1">5</div>
              <div className="text-xs text-muted-foreground">Account Types</div>
            </Card>
            <Card className="p-4 text-center">
              <div className="text-2xl font-bold text-secondary mb-1">∞</div>
              <div className="text-xs text-muted-foreground">Sub-accounts</div>
            </Card>
            <Card className="p-4 text-center">
              <div className="text-2xl font-bold text-accent mb-1">3</div>
              <div className="text-xs text-muted-foreground">Standards</div>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: 'reports',
      title: 'Financial Reports',
      description: 'Generate comprehensive reports including Trial Balance, General Ledger, and Account Activity. Export to CSV or PDF anytime.',
      canProgress: true,
      content: (
        <div className="space-y-4">
          <div className="grid gap-3">
            <Card className="p-4 border-l-4 border-l-primary">
              <div className="flex items-start justify-between">
                <div>
                  <h5 className="font-semibold text-sm mb-1">Trial Balance</h5>
                  <p className="text-xs text-muted-foreground">
                    Summary of all account balances ensuring debits equal credits
                  </p>
                </div>
                <Badge variant="secondary">Popular</Badge>
              </div>
            </Card>
            <Card className="p-4 border-l-4 border-l-secondary">
              <div className="flex items-start justify-between">
                <div>
                  <h5 className="font-semibold text-sm mb-1">General Ledger</h5>
                  <p className="text-xs text-muted-foreground">
                    Complete transaction history for all accounts
                  </p>
                </div>
              </div>
            </Card>
            <Card className="p-4 border-l-4 border-l-accent">
              <div className="flex items-start justify-between">
                <div>
                  <h5 className="font-semibold text-sm mb-1">Account Activity</h5>
                  <p className="text-xs text-muted-foreground">
                    Detailed transaction history for specific accounts
                  </p>
                </div>
              </div>
            </Card>
          </div>
          <Card className="p-4 bg-muted/50">
            <p className="text-xs text-muted-foreground flex items-center gap-2">
              <FileArrowDown className="w-4 h-4" />
              Export formats: CSV, PDF • Filter by date range • Real-time updates
            </p>
          </Card>
        </div>
      ),
    },
    {
      id: 'complete',
      title: "You're Ready to Go!",
      description: 'You now understand the core features of Ledger AI. Start by recording your first transaction or setting up your chart of accounts.',
      canProgress: true,
      illustration: (
        <div className="relative w-full h-48 flex items-center justify-center">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-secondary/30 to-accent/30 rounded-2xl blur-3xl" />
          <div className="relative p-8 rounded-full bg-background border-4 border-primary shadow-2xl">
            <CheckCircle className="w-24 h-24 text-primary" weight="fill" />
          </div>
        </div>
      ),
      content: (
        <div className="space-y-4">
          <Card className="p-6 border-2 border-primary/20">
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <Sparkle className="w-5 h-5 text-primary" weight="fill" />
              Quick Start Tips
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold">1.</span>
                <span>Set up your Chart of Accounts using templates or import your existing accounts</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold">2.</span>
                <span>Try entering a transaction using natural language like "Paid $500 for office supplies"</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold">3.</span>
                <span>Review your journal entries and generate reports to see your financial position</span>
              </li>
            </ul>
          </Card>
          <p className="text-center text-sm text-muted-foreground">
            You can replay this tutorial anytime by clicking <strong>"How to Use"</strong> in the header.
          </p>
        </div>
      ),
    },
  ]
}

function TransactionDemoStep() {
  const [input, setInput] = useState('')
  const [showResult, setShowResult] = useState(false)

  const handleTry = () => {
    if (input.trim()) {
      setShowResult(true)
    }
  }

  return (
    <div className="space-y-4">
      <Card className="p-4 border-2 border-dashed border-primary/30 bg-primary/5">
        <label className="text-sm font-medium mb-2 block">Try it yourself:</label>
        <div className="flex gap-2">
          <Input
            placeholder='Example: "Paid $1000 rent with check 1234"'
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleTry()}
            className="flex-1"
          />
          <Button onClick={handleTry} disabled={!input.trim()}>
            <Sparkle className="w-4 h-4" />
          </Button>
        </div>
      </Card>

      {showResult && (
        <Card className="p-4 border-2 border-secondary/30 bg-secondary/5">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle className="w-5 h-5 text-secondary" weight="fill" />
            <span className="font-semibold text-sm">AI Generated Entry:</span>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-3 bg-background rounded-lg border">
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/30">
                  Debit
                </Badge>
                <span className="font-medium text-sm">Rent Expense</span>
              </div>
              <span className="font-mono font-semibold">$1,000.00</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-background rounded-lg border">
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="bg-secondary/10 text-secondary border-secondary/30">
                  Credit
                </Badge>
                <span className="font-medium text-sm">Cash</span>
              </div>
              <span className="font-mono font-semibold">$1,000.00</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-3 p-2 bg-muted/50 rounded">
            <strong>Explanation:</strong> Rent expense increases (debit) and cash decreases (credit). 
            The entry is balanced at $1,000.
          </p>
        </Card>
      )}

      {!showResult && (
        <div className="text-xs text-muted-foreground text-center p-4">
          Type a transaction above and click the sparkle button to see AI in action
        </div>
      )}
    </div>
  )
}
