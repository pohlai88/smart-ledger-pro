/// <reference path="../vite-end.d.ts" />
import "@github/spark/spark"
import type { Account, TransactionSuggestion, AccountMapping, AIAuditLog } from './types'
import { calculateStringSimilarity, generateId } from './accounting'
import { parseAIResponse, AITransactionResponseSchema } from './schemas'
import { getMFRSReferenceForAccount } from './mfrs-references'

export async function parseNaturalLanguageTransaction(
  description: string,
  accounts: Account[],
  onAuditLog?: (log: AIAuditLog) => void
): Promise<TransactionSuggestion> {
  const accountsContext = accounts.map(acc => 
    `${acc.code} - ${acc.name} (${acc.type})`
  ).join('\n')
  
  const promptText = `You are a practical accountant who helps create accurate double-entry journal entries. Parse this transaction and identify the appropriate accounts.

Transaction: "${description}"

Available accounts:
${accountsContext}

Apply these basic accounting principles:
- Assets increase: Debit | Assets decrease: Credit
- Liabilities increase: Credit | Liabilities decrease: Debit
- Equity increase: Credit | Equity decrease: Debit
- Revenue increase: Credit
- Expenses increase: Debit

Be flexible and practical:
- Focus on substance over form - understand what really happened economically
- Support diverse transaction types including government fees, stamp duties, regulatory charges, and unique business scenarios
- Don't reject transactions just because they're unusual - if it's a real business transaction, find the right accounts
- For government fees (like LHDN stamping), taxes, or regulatory charges, use appropriate expense or liability accounts
- Be creative with account selection when exact matches don't exist - pick the closest reasonable option

Return a JSON object with this structure:
{
  "reasoning": "Brief explanation of what happened in this transaction and why these accounts make sense",
  "confidence": 85,
  "lines": [
    {
      "accountCode": "1010",
      "debit": 1000,
      "credit": 0,
      "explanation": "Cash increases (Asset) → Debit",
      "mfrsReference": "MFRS 107",
      "reasoning": "Cash received from transaction",
      "lineConfidence": 95
    },
    {
      "accountCode": "4010",
      "debit": 0,
      "credit": 1000,
      "explanation": "Revenue increases → Credit",
      "mfrsReference": "MFRS 115",
      "reasoning": "Income earned from providing services/goods",
      "lineConfidence": 92
    }
  ]
}

Important rules:
- Ensure debits equal credits (this is mandatory)
- Use exact account codes from the list above
- If the perfect account doesn't exist, use the closest reasonable alternative
- Be practical - real businesses have diverse transactions that may not fit textbook examples
- MFRS references are helpful but not required to be perfect - use your best judgment`

  const model = 'gpt-4o'
  
  try {
    const rawResponse = await window.spark.llm(promptText, model, true)
    
    const parsed = parseAIResponse(rawResponse, AITransactionResponseSchema)
    
    const lines = parsed.lines.map((line) => {
      const account = accounts.find(acc => acc.code === line.accountCode)
      if (!account) {
        throw new Error(`AI suggested invalid account code: ${line.accountCode}`)
      }
      
      const mfrsData = getMFRSReferenceForAccount(
        account.code,
        account.name,
        account.type,
        description
      )
      
      const lineMfrs = line.mfrsReference || mfrsData.mfrsReference
      const lineReasoning = line.reasoning || mfrsData.reasoning
      const lineConfidence = line.lineConfidence || mfrsData.confidence
      const lineKpmg = line.kpmgDisclosure || mfrsData.kpmgDisclosure
      
      return {
        accountId: account.id,
        accountCode: account.code,
        accountName: account.name,
        debit: line.debit || 0,
        credit: line.credit || 0,
        explanation: line.explanation,
        mfrsReference: lineMfrs,
        reasoning: lineReasoning,
        confidence: lineConfidence,
        kpmgDisclosure: lineKpmg
      }
    })
    
    const suggestion: TransactionSuggestion = {
      description,
      lines,
      reasoning: parsed.reasoning,
      confidence: parsed.confidence
    }
    
    if (onAuditLog) {
      onAuditLog({
        id: generateId(),
        timestamp: new Date().toISOString(),
        operation: 'parse_transaction',
        prompt: promptText,
        model,
        rawResponse,
        parsedResult: suggestion,
        confidence: parsed.confidence
      })
    }
    
    return suggestion
  } catch (error) {
    if (onAuditLog) {
      onAuditLog({
        id: generateId(),
        timestamp: new Date().toISOString(),
        operation: 'parse_transaction',
        prompt: promptText,
        model,
        rawResponse: error instanceof Error ? error.message : 'Unknown error',
        parsedResult: null,
        userAction: 'rejected',
        notes: error instanceof Error ? error.message : 'Failed to parse transaction'
      })
    }
    
    const errorMessage = error instanceof Error ? error.message : 'Failed to parse transaction'
    throw new Error(`Transaction parsing failed: ${errorMessage}`)
  }
}

export async function suggestAccountMappings(
  oldAccounts: Array<{ code: string; name: string; type?: string }>,
  newAccounts: Account[]
): Promise<AccountMapping[]> {
  const mappings: AccountMapping[] = []
  
  for (const oldAccount of oldAccounts) {
    let bestMatch: Account | null = null
    let bestScore = 0
    
    for (const newAccount of newAccounts) {
      const nameScore = calculateStringSimilarity(oldAccount.name, newAccount.name)
      const codeScore = calculateStringSimilarity(oldAccount.code, newAccount.code)
      
      const typeMatch = oldAccount.type && 
        oldAccount.type.toLowerCase().includes(newAccount.type.toLowerCase())
      
      let totalScore = (nameScore * 0.6) + (codeScore * 0.4)
      if (typeMatch) {
        totalScore += 10
      }
      
      if (totalScore > bestScore) {
        bestScore = totalScore
        bestMatch = newAccount
      }
    }
    
    if (bestMatch && bestScore >= 40) {
      mappings.push({
        id: `map-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        oldAccountCode: oldAccount.code,
        oldAccountName: oldAccount.name,
        newAccountId: bestMatch.id,
        newAccountCode: bestMatch.code,
        newAccountName: bestMatch.name,
        confidence: Math.round(bestScore),
        status: bestScore >= 80 ? 'approved' : 'suggested'
      })
    } else {
      const firstNewAccount = newAccounts[0]
      mappings.push({
        id: `map-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        oldAccountCode: oldAccount.code,
        oldAccountName: oldAccount.name,
        newAccountId: firstNewAccount.id,
        newAccountCode: firstNewAccount.code,
        newAccountName: firstNewAccount.name,
        confidence: 0,
        status: 'suggested'
      })
    }
  }
  
  return mappings
}

export async function explainJournalEntry(
  description: string,
  lines: Array<{ accountName: string; accountType: string; debit: number; credit: number }>,
  onAuditLog?: (log: AIAuditLog) => void
): Promise<string> {
  const linesContext = lines.map(line => 
    `${line.accountName} (${line.accountType}): Debit ${line.debit}, Credit ${line.credit}`
  ).join('\n')
  
  const promptText = `Explain this journal entry in simple terms for an accounting student:

Transaction: "${description}"

Journal Lines:
${linesContext}

Provide a clear, educational explanation of why each account is debited or credited based on accounting principles. Keep it under 100 words.`

  const model = 'gpt-4o-mini'
  
  try {
    const explanation = await window.spark.llm(promptText, model, false)
    const result = explanation.trim()
    
    if (onAuditLog) {
      onAuditLog({
        id: generateId(),
        timestamp: new Date().toISOString(),
        operation: 'explain_entry',
        prompt: promptText,
        model,
        rawResponse: result,
        parsedResult: result
      })
    }
    
    return result
  } catch (error) {
    if (onAuditLog) {
      onAuditLog({
        id: generateId(),
        timestamp: new Date().toISOString(),
        operation: 'explain_entry',
        prompt: promptText,
        model,
        rawResponse: error instanceof Error ? error.message : 'Unknown error',
        parsedResult: null,
        userAction: 'rejected',
        notes: error instanceof Error ? error.message : 'Failed to generate explanation'
      })
    }
    
    return 'Unable to generate explanation at this time.'
  }
}
