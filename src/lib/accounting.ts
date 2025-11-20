import type { AccountType, JournalLine, ValidationError } from './types'

export function calculateBalance(lines: JournalLine[]): { debits: number; credits: number; balanced: boolean } {
  const debits = lines.reduce((sum, line) => sum + line.debit, 0)
  const credits = lines.reduce((sum, line) => sum + line.credit, 0)
  
  return {
    debits: Math.round(debits * 100) / 100,
    credits: Math.round(credits * 100) / 100,
    balanced: Math.abs(debits - credits) < 0.01
  }
}

export function validateJournalEntry(lines: JournalLine[]): ValidationError[] {
  const errors: ValidationError[] = []
  
  if (lines.length < 2) {
    errors.push({
      field: 'lines',
      message: 'A journal entry must have at least two lines',
      severity: 'error'
    })
  }
  
  const { debits, credits, balanced } = calculateBalance(lines)
  
  if (!balanced) {
    errors.push({
      field: 'balance',
      message: `Entry is not balanced. Debits: ${formatCurrency(debits)}, Credits: ${formatCurrency(credits)}`,
      severity: 'error'
    })
  }
  
  lines.forEach((line, index) => {
    if (line.debit > 0 && line.credit > 0) {
      errors.push({
        field: `line-${index}`,
        message: `Line ${index + 1}: Cannot have both debit and credit amounts`,
        severity: 'error'
      })
    }
    
    if (line.debit === 0 && line.credit === 0) {
      errors.push({
        field: `line-${index}`,
        message: `Line ${index + 1}: Must have either a debit or credit amount`,
        severity: 'error'
      })
    }
    
    if (!line.accountId) {
      errors.push({
        field: `line-${index}`,
        message: `Line ${index + 1}: Account is required`,
        severity: 'error'
      })
    }
  })
  
  return errors
}

export function getNormalBalance(accountType: AccountType): 'debit' | 'credit' {
  switch (accountType) {
    case 'Asset':
    case 'Expense':
      return 'debit'
    case 'Liability':
    case 'Equity':
    case 'Revenue':
      return 'credit'
  }
}

export function getAccountingRuleExplanation(accountType: AccountType, isIncrease: boolean): string {
  const normalBalance = getNormalBalance(accountType)
  
  if (isIncrease) {
    if (normalBalance === 'debit') {
      return `${accountType} increases → Debit (normal balance)`
    } else {
      return `${accountType} increases → Credit (normal balance)`
    }
  } else {
    if (normalBalance === 'debit') {
      return `${accountType} decreases → Credit (opposite of normal balance)`
    } else {
      return `${accountType} decreases → Debit (opposite of normal balance)`
    }
  }
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(new Date(date))
}

export function calculateConfidenceColor(confidence: number): string {
  if (confidence >= 80) return 'text-green-600'
  if (confidence >= 60) return 'text-yellow-600'
  return 'text-red-600'
}

export function sanitizeCSVCell(value: string | number): string {
  if (typeof value === 'number') {
    if (!isFinite(value)) return '0'
    return value.toString()
  }
  
  const str = String(value).trim()
  
  const dangerousChars = ['=', '+', '-', '@', '\t', '\r', '|']
  const startsWithDangerous = dangerousChars.some(char => str.startsWith(char))
  
  let sanitized = str
  
  if (startsWithDangerous) {
    sanitized = `'${str}`
  }
  
  if (sanitized.includes('"')) {
    sanitized = sanitized.replace(/"/g, '""')
  }
  
  if (sanitized.includes(',') || sanitized.includes('\n') || sanitized.includes('\r') || sanitized.includes('"')) {
    sanitized = `"${sanitized}"`
  }
  
  return sanitized
}

export function generateSafeCSV(
  headers: string[],
  rows: (string | number)[][]
): string {
  const sanitizedHeaders = headers.map(sanitizeCSVCell).join(',')
  const sanitizedRows = rows.map(row => 
    row.map(sanitizeCSVCell).join(',')
  )
  
  return [sanitizedHeaders, ...sanitizedRows].join('\n')
}

export function parseCSV(content: string): string[][] {
  const lines = content.split('\n').filter(line => line.trim())
  return lines.map(line => {
    const values: string[] = []
    let currentValue = ''
    let insideQuotes = false
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i]
      
      if (char === '"') {
        insideQuotes = !insideQuotes
      } else if (char === ',' && !insideQuotes) {
        values.push(sanitizeImportedCell(currentValue.trim()))
        currentValue = ''
      } else {
        currentValue += char
      }
    }
    
    values.push(sanitizeImportedCell(currentValue.trim()))
    return values
  })
}

function sanitizeImportedCell(value: string): string {
  let sanitized = value.replace(/^["']|["']$/g, '')
  
  const dangerousPatterns = [
    /^[=+\-@]/,
    /\|.*!/,
    /<script/i,
    /javascript:/i,
    /data:/i
  ]
  
  if (dangerousPatterns.some(pattern => pattern.test(sanitized))) {
    sanitized = sanitized.replace(/^[=+\-@]/, '')
  }
  
  return sanitized
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export function isDateInClosedPeriod(
  transactionDate: string,
  closedPeriods: Array<{ startDate: string; endDate: string; status: 'closed' | 'locked' }>
): { isClosed: boolean; periodName?: string } {
  const txDate = new Date(transactionDate)
  
  for (const period of closedPeriods) {
    const startDate = new Date(period.startDate)
    const endDate = new Date(period.endDate)
    
    if (txDate >= startDate && txDate <= endDate && (period.status === 'closed' || period.status === 'locked')) {
      return {
        isClosed: true,
        periodName: `${formatDate(period.startDate)} - ${formatDate(period.endDate)}`
      }
    }
  }
  
  return { isClosed: false }
}

export function validateTransactionDate(
  date: string,
  closedPeriods: Array<{ startDate: string; endDate: string; status: 'closed' | 'locked' }> = []
): { valid: boolean; error?: string; warning?: string } {
  if (!date || date.trim() === '') {
    return { valid: false, error: 'Transaction date is required' }
  }
  
  const selectedDate = new Date(date)
  
  if (isNaN(selectedDate.getTime())) {
    return { valid: false, error: 'Invalid date format' }
  }
  
  const closedPeriodCheck = isDateInClosedPeriod(date, closedPeriods)
  if (closedPeriodCheck.isClosed) {
    return {
      valid: false,
      error: `Cannot create transactions in closed accounting period (${closedPeriodCheck.periodName}). This period has been finalized and locked.`
    }
  }
  
  const today = new Date()
  const oneYearAgo = new Date()
  oneYearAgo.setFullYear(today.getFullYear() - 1)
  const oneYearAhead = new Date()
  oneYearAhead.setFullYear(today.getFullYear() + 1)
  
  if (selectedDate < oneYearAgo) {
    return {
      valid: true,
      warning: 'Date is more than one year in the past. Please verify this is correct.'
    }
  }
  
  if (selectedDate > oneYearAhead) {
    return {
      valid: true,
      warning: 'Date is more than one year in the future. Please verify this is correct.'
    }
  }
  
  return { valid: true }
}

export function calculateStringSimilarity(str1: string, str2: string): number {
  const s1 = str1.toLowerCase()
  const s2 = str2.toLowerCase()
  
  if (s1 === s2) return 100
  
  const longer = s1.length > s2.length ? s1 : s2
  const shorter = s1.length > s2.length ? s2 : s1
  
  if (longer.length === 0) return 100
  
  const editDistance = levenshteinDistance(longer, shorter)
  return Math.round((longer.length - editDistance) / longer.length * 100)
}

function levenshteinDistance(str1: string, str2: string): number {
  const matrix: number[][] = []
  
  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i]
  }
  
  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j
  }
  
  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1]
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        )
      }
    }
  }
  
  return matrix[str2.length][str1.length]
}
