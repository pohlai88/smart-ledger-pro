export type AccountingStandard = 'IFRS' | 'GAAP' | 'MFRS'

export type AccountType = 
  | 'Asset' 
  | 'Liability' 
  | 'Equity' 
  | 'Revenue' 
  | 'Expense'

export type AccountCategory =
  | 'Current Asset'
  | 'Non-Current Asset'
  | 'Current Liability'
  | 'Non-Current Liability'
  | 'Shareholders Equity'
  | 'Operating Revenue'
  | 'Other Revenue'
  | 'Operating Expense'
  | 'Other Expense'

export interface Account {
  id: string
  code: string
  name: string
  type: AccountType
  category?: AccountCategory
  parentId?: string
  standard: AccountingStandard
  description?: string
  isActive: boolean
}

export interface JournalEntry {
  id: string
  date: string
  description: string
  reference?: string
  lines: JournalLine[]
  status: 'draft' | 'posted' | 'invalid'
  createdAt: string
  createdBy?: string
}

export interface JournalLine {
  id: string
  accountId: string
  accountCode: string
  accountName: string
  debit: number
  credit: number
  description?: string
  mfrsReference?: string
  kpmgDisclosure?: string
  confidence?: number
  reasoning?: string
}

export interface AccountMapping {
  id: string
  oldAccountCode: string
  oldAccountName: string
  newAccountId: string
  newAccountCode: string
  newAccountName: string
  confidence: number
  status: 'suggested' | 'approved' | 'rejected'
  mappedBy?: string
  mappedAt?: string
  notes?: string
}

export interface TransactionSuggestion {
  description: string
  lines: Array<{
    accountId: string
    accountCode: string
    accountName: string
    debit: number
    credit: number
    explanation: string
    mfrsReference?: string
    kpmgDisclosure?: string
    confidence?: number
    reasoning?: string
  }>
  reasoning: string
  confidence: number
}

export interface ValidationError {
  field: string
  message: string
  severity: 'error' | 'warning'
}

export interface AuditLogEntry {
  id: string
  timestamp: string
  userId?: string
  action: string
  entityType: 'account' | 'entry' | 'mapping'
  entityId: string
  changes: Record<string, any>
  notes?: string
}

export interface User {
  id: string
  login: string
  email: string
  avatarUrl: string
  isOwner: boolean
  role?: 'admin' | 'accountant' | 'viewer'
}

export interface AIAuditLog {
  id: string
  timestamp: string
  userId?: string
  operation: 'parse_transaction' | 'suggest_mapping' | 'explain_entry'
  prompt: string
  model: string
  rawResponse: string
  parsedResult: any
  confidence?: number
  userAction?: 'accepted' | 'rejected' | 'modified'
  notes?: string
}

export interface AccountingPeriod {
  id: string
  name: string
  startDate: string
  endDate: string
  status: 'open' | 'closed' | 'locked'
  closedAt?: string
  closedBy?: string
}
