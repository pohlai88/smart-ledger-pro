import type { JournalEntry, Account, AccountingPeriod } from './types'

export const ROUNDING_TOLERANCE = 0.01

export interface LedgerInvariantError {
  rule: string
  message: string
  severity: 'error' | 'warning'
  details?: Record<string, any>
}

export function enforceInvariants(
  entry: JournalEntry,
  accounts: Account[],
  closedPeriods: AccountingPeriod[] = []
): LedgerInvariantError[] {
  const errors: LedgerInvariantError[] = []

  if (entry.lines.length < 2) {
    errors.push({
      rule: 'MIN_LINES',
      message: 'Journal entry must have at least 2 lines',
      severity: 'error',
      details: { currentLines: entry.lines.length, requiredLines: 2 }
    })
  }

  const totalDebits = entry.lines.reduce((sum, line) => sum + line.debit, 0)
  const totalCredits = entry.lines.reduce((sum, line) => sum + line.credit, 0)
  const difference = Math.abs(totalDebits - totalCredits)

  if (difference > ROUNDING_TOLERANCE) {
    errors.push({
      rule: 'BALANCE',
      message: `Entry is unbalanced. Debits: ${totalDebits.toFixed(2)}, Credits: ${totalCredits.toFixed(2)}, Difference: ${difference.toFixed(2)}`,
      severity: 'error',
      details: { debits: totalDebits, credits: totalCredits, difference }
    })
  }

  entry.lines.forEach((line, index) => {
    if (line.debit > 0 && line.credit > 0) {
      errors.push({
        rule: 'DEBIT_XOR_CREDIT',
        message: `Line ${index + 1}: Cannot have both debit (${line.debit}) and credit (${line.credit})`,
        severity: 'error',
        details: { lineIndex: index, debit: line.debit, credit: line.credit }
      })
    }

    if (line.debit === 0 && line.credit === 0) {
      errors.push({
        rule: 'ZERO_LINE',
        message: `Line ${index + 1}: Must have either debit or credit amount`,
        severity: 'error',
        details: { lineIndex: index }
      })
    }

    if (!line.accountId || line.accountId.trim() === '') {
      errors.push({
        rule: 'ACCOUNT_REQUIRED',
        message: `Line ${index + 1}: Account ID is required`,
        severity: 'error',
        details: { lineIndex: index }
      })
      return
    }

    const account = accounts.find(a => a.id === line.accountId)
    if (!account) {
      errors.push({
        rule: 'ACCOUNT_EXISTS',
        message: `Line ${index + 1}: Account ${line.accountCode} not found`,
        severity: 'error',
        details: { lineIndex: index, accountId: line.accountId, accountCode: line.accountCode }
      })
    } else if (!account.isActive) {
      errors.push({
        rule: 'ACCOUNT_INACTIVE',
        message: `Line ${index + 1}: Account ${line.accountCode} is inactive`,
        severity: 'warning',
        details: { lineIndex: index, accountId: line.accountId, accountCode: line.accountCode }
      })
    }

    const amount = line.debit > 0 ? line.debit : line.credit
    if (!isFinite(amount) || isNaN(amount)) {
      errors.push({
        rule: 'INVALID_AMOUNT',
        message: `Line ${index + 1}: Amount must be a valid number`,
        severity: 'error',
        details: { lineIndex: index, debit: line.debit, credit: line.credit }
      })
    }

    if (amount < 0) {
      errors.push({
        rule: 'NEGATIVE_AMOUNT',
        message: `Line ${index + 1}: Amount cannot be negative`,
        severity: 'error',
        details: { lineIndex: index, amount }
      })
    }

    if (amount > Number.MAX_SAFE_INTEGER / 100) {
      errors.push({
        rule: 'AMOUNT_TOO_LARGE',
        message: `Line ${index + 1}: Amount exceeds maximum safe value`,
        severity: 'error',
        details: { lineIndex: index, amount }
      })
    }
  })

  if (!entry.date || entry.date.trim() === '') {
    errors.push({
      rule: 'DATE_REQUIRED',
      message: 'Transaction date is required',
      severity: 'error'
    })
  } else {
    const date = new Date(entry.date)
    if (isNaN(date.getTime())) {
      errors.push({
        rule: 'INVALID_DATE',
        message: 'Transaction date is invalid',
        severity: 'error',
        details: { date: entry.date }
      })
    } else {
      const txDate = new Date(entry.date)
      for (const period of closedPeriods.filter(p => p.status === 'closed' || p.status === 'locked')) {
        const startDate = new Date(period.startDate)
        const endDate = new Date(period.endDate)
        
        if (txDate >= startDate && txDate <= endDate) {
          errors.push({
            rule: 'CLOSED_PERIOD',
            message: `Cannot create transaction in closed accounting period "${period.name}" (${period.startDate} to ${period.endDate}). This period has been finalized.`,
            severity: 'error',
            details: { 
              date: entry.date, 
              periodId: period.id,
              periodName: period.name,
              periodStart: period.startDate,
              periodEnd: period.endDate
            }
          })
          break
        }
      }
    }
  }

  if (!entry.description || entry.description.trim() === '') {
    errors.push({
      rule: 'DESCRIPTION_REQUIRED',
      message: 'Transaction description is required',
      severity: 'error'
    })
  }

  const accountIds = new Set<string>()
  entry.lines.forEach((line, index) => {
    if (accountIds.has(line.accountId)) {
      errors.push({
        rule: 'DUPLICATE_ACCOUNT_WARNING',
        message: `Line ${index + 1}: Account ${line.accountCode} is used multiple times in this entry`,
        severity: 'warning',
        details: { lineIndex: index, accountId: line.accountId }
      })
    }
    accountIds.add(line.accountId)
  })

  return errors
}

export function assertInvariants(
  entry: JournalEntry,
  accounts: Account[],
  closedPeriods: AccountingPeriod[] = []
): void {
  const errors = enforceInvariants(entry, accounts, closedPeriods)
  const criticalErrors = errors.filter(e => e.severity === 'error')
  
  if (criticalErrors.length > 0) {
    const errorMessages = criticalErrors.map(e => `  • ${e.message}`).join('\n')
    throw new Error(`Ledger invariant violation:\n${errorMessages}`)
  }
}

export function getInvariantWarnings(
  entry: JournalEntry,
  accounts: Account[],
  closedPeriods: AccountingPeriod[] = []
): LedgerInvariantError[] {
  const errors = enforceInvariants(entry, accounts, closedPeriods)
  return errors.filter(e => e.severity === 'warning')
}

export function validateInvariantsWithDetails(
  entry: JournalEntry,
  accounts: Account[],
  closedPeriods: AccountingPeriod[] = []
): { valid: boolean; errors: LedgerInvariantError[]; warnings: LedgerInvariantError[] } {
  const allErrors = enforceInvariants(entry, accounts, closedPeriods)
  const errors = allErrors.filter(e => e.severity === 'error')
  const warnings = allErrors.filter(e => e.severity === 'warning')
  
  return {
    valid: errors.length === 0,
    errors,
    warnings
  }
}
