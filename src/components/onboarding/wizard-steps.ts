import type { WizardStep } from './OnboardingWizard'
import { 
  Calculator, 
  Upload, 
  Table, 
  FileArrowDown,
  ArrowsLeftRight,
  Lightbulb,
  CheckCircle
} from '@phosphor-icons/react'
import { createElement as h } from 'react'

export const ledgerAIWizardSteps: WizardStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to Ledger AI! 🎉',
    content: 'Your intelligent accounting assistant is here to help you record transactions, manage your chart of accounts, and generate financial reports—all powered by AI. This quick wizard will show you the key features in just a few steps.',
    illustration: (
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
          <Calculator className="w-24 h-24 text-primary relative z-10" weight="duotone" />
        </div>
        <div className="text-center">
          <div className="text-lg font-semibold text-foreground">Ledger AI</div>
          <div className="text-sm text-muted-foreground">Intelligent Accounting System</div>
        </div>
      </div>
    ),
  },
  {
    id: 'journal-entry',
    title: 'Record Transactions Your Way',
    content: 'Enter journal entries using natural language, manual input, or import from spreadsheets. Simply type "Paid rent $1000 cash" and our AI will create the proper double-entry journal with debits and credits automatically.',
    illustration: (
      <div className="space-y-6 w-full max-w-sm">
        <div className="bg-card rounded-lg border border-border p-4 shadow-sm">
          <div className="flex items-start gap-3">
            <Lightbulb className="w-5 h-5 text-accent shrink-0 mt-0.5" weight="fill" />
            <div className="text-sm space-y-1 flex-1">
              <div className="font-medium text-foreground">AI Suggestion</div>
              <div className="text-muted-foreground">Paid rent $1000 cash</div>
            </div>
          </div>
        </div>
        <div className="bg-card rounded-lg border border-border p-4 shadow-sm space-y-3">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-foreground">Journal Entry</span>
            <span className="text-muted-foreground">Balanced ✓</span>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Debit: Rent Expense</span>
              <span className="font-mono text-foreground">$1,000.00</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Credit: Cash</span>
              <span className="font-mono text-foreground">$1,000.00</span>
            </div>
          </div>
        </div>
      </div>
    ),
    pointerHint: {
      text: 'Try typing here',
      direction: 'bottom',
    },
  },
  {
    id: 'document-upload',
    title: 'Upload Documents with OCR',
    content: 'Scan receipts, invoices, or bank statements. Our OCR technology extracts amounts, dates, and vendors automatically, then suggests the correct journal entries. Store the original document alongside the entry for audit trails.',
    illustration: (
      <div className="space-y-4 w-full max-w-sm">
        <div className="bg-card rounded-lg border-2 border-dashed border-border p-8 flex flex-col items-center gap-3 hover:border-primary/50 transition-colors">
          <Upload className="w-12 h-12 text-muted-foreground" weight="duotone" />
          <div className="text-center">
            <div className="text-sm font-medium text-foreground">Upload Document</div>
            <div className="text-xs text-muted-foreground">Invoice, Receipt, or Statement</div>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <CheckCircle className="w-4 h-4 text-secondary" weight="fill" />
          <span>OCR extracts data automatically</span>
        </div>
      </div>
    ),
    pointerHint: {
      text: 'Upload here',
      direction: 'top',
    },
  },
  {
    id: 'chart-of-accounts',
    title: 'Manage Your Chart of Accounts',
    content: 'Set up your chart of accounts by importing from CSV/Excel, using KPMG-recommended templates (GAAP, IFRS, MFRS), or creating accounts manually. Organize accounts by type: Assets, Liabilities, Equity, Revenue, and Expenses.',
    illustration: (
      <div className="space-y-3 w-full max-w-sm">
        <div className="flex items-center gap-3 bg-card rounded-lg border border-border p-3">
          <Table className="w-6 h-6 text-primary shrink-0" weight="duotone" />
          <div className="text-sm flex-1">
            <div className="font-medium text-foreground">Chart of Accounts</div>
            <div className="text-xs text-muted-foreground">GAAP / IFRS / MFRS</div>
          </div>
        </div>
        <div className="space-y-2 pl-4 border-l-2 border-border ml-3">
          {['Assets', 'Liabilities', 'Equity', 'Revenue', 'Expenses'].map((type) => (
            <div key={type} className="text-xs text-muted-foreground flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary/40" />
              {type}
            </div>
          ))}
        </div>
      </div>
    ),
    pointerHint: {
      text: 'View accounts',
      direction: 'right',
    },
  },
  {
    id: 'account-mapping',
    title: 'Map Old to New Accounts',
    content: 'Migrating from an old system? Use account mapping to link legacy accounts to your new chart. The AI suggests matches with confidence scores, and you can preview how historical transactions will look before committing changes.',
    illustration: (
      <div className="space-y-4 w-full max-w-sm">
        <div className="flex items-center justify-between gap-4">
          <div className="bg-muted/50 rounded-lg border border-border p-3 flex-1">
            <div className="text-xs text-muted-foreground mb-1">Old Account</div>
            <div className="text-sm font-medium text-foreground">Sundry Debtors</div>
          </div>
          <ArrowsLeftRight className="w-6 h-6 text-primary shrink-0" weight="bold" />
          <div className="bg-card rounded-lg border border-primary/20 p-3 flex-1">
            <div className="text-xs text-muted-foreground mb-1">New Account</div>
            <div className="text-sm font-medium text-foreground">Accounts Receivable</div>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <div className="bg-secondary/20 text-secondary px-2 py-1 rounded font-medium">
            92% Match
          </div>
          <span>AI Confidence Score</span>
        </div>
      </div>
    ),
  },
  {
    id: 'reports',
    title: 'Generate Financial Reports',
    content: 'Access comprehensive reports including Trial Balance, General Ledger, and Account Activity. Filter by date range, export to CSV or PDF, and share with stakeholders. All reports update in real-time as you record transactions.',
    illustration: (
      <div className="space-y-3 w-full max-w-sm">
        <div className="bg-card rounded-lg border border-border p-4">
          <FileArrowDown className="w-8 h-8 text-primary mb-3" weight="duotone" />
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Trial Balance</span>
              <span className="text-secondary">●</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">General Ledger</span>
              <span className="text-secondary">●</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Account Activity</span>
              <span className="text-secondary">●</span>
            </div>
          </div>
        </div>
        <div className="text-xs text-center text-muted-foreground">
          Export as CSV or PDF
        </div>
      </div>
    ),
    pointerHint: {
      text: 'View reports',
      direction: 'bottom',
    },
  },
  {
    id: 'complete',
    title: "You're All Set! 🎊",
    content: "You now know the key features of Ledger AI. Start by entering your first transaction or setting up your chart of accounts. You can replay this wizard anytime by clicking the \"How to Use\" button in the header.",
    illustration: (
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="absolute inset-0 bg-secondary/20 blur-3xl rounded-full" />
          <CheckCircle className="w-24 h-24 text-secondary relative z-10" weight="duotone" />
        </div>
        <div className="text-center">
          <div className="text-lg font-semibold text-foreground">Ready to Start</div>
          <div className="text-sm text-muted-foreground">Begin recording your first transaction</div>
        </div>
      </div>
    ),
  },
]
