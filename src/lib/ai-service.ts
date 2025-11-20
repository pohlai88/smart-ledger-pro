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
  
  const promptText = `You are a practical accountant who understands ALL types of business transactions. Parse this transaction and identify the appropriate accounts.

Transaction: "${description}"

Available accounts:
${accountsContext}

Apply these basic accounting principles:
- Assets increase: Debit | Assets decrease: Credit
- Liabilities increase: Credit | Liabilities decrease: Debit
- Equity increase: Credit | Equity decrease: Debit
- Revenue increase: Credit
- Expenses increase: Debit

CRITICAL INSTRUCTIONS - Maximum Flexibility:
1. UNDERSTAND THE SUBSTANCE: Focus on what REALLY happened economically, not just the words used
2. SUPPORT ALL SCENARIOS: This includes:
   - Invoicing to collect government fees (e.g., "Unicorn SDB issued invoice to collect stamping fees paid to LHDN")
   - Government fees, stamp duties, regulatory charges
   - Reimbursements, accruals, deferrals
   - Inter-company transactions, related party transactions
   - Any other legitimate business transaction
3. BE PRACTICAL: If the perfect account doesn't exist, choose the closest reasonable alternative
4. THINK CREATIVELY: Real businesses have diverse, complex transactions that may not fit textbook examples
5. NEVER REJECT: If it's a real business transaction, find a way to record it properly

SPECIAL CASES:
- For "issued invoice to collect X from Y": This is typically a RECEIVABLE (Asset, debit) and REVENUE or LIABILITY REDUCTION (credit)
- For "paid X to Y": This is typically CASH decrease (Asset, credit) and EXPENSE increase (Expense, debit) or LIABILITY reduction (Liability, debit)
- For "accrued X": This is typically EXPENSE (debit) and LIABILITY (credit)
- For government fees being collected ON BEHALF of government: Consider if this is revenue or a pass-through liability

Return a JSON object with this EXACT structure (all fields are mandatory):
{
  "reasoning": "Clear explanation of what happened economically and why these accounts make sense for this specific transaction",
  "confidence": 85,
  "lines": [
    {
      "accountCode": "1010",
      "accountName": "Cash",
      "debit": 1000,
      "credit": 0,
      "explanation": "Brief explanation of why this account and side",
      "mfrsReference": "MFRS 107",
      "reasoning": "Detailed reasoning for this specific line",
      "lineConfidence": 95
    },
    {
      "accountCode": "4010",
      "accountName": "Service Revenue",
      "debit": 0,
      "credit": 1000,
      "explanation": "Brief explanation of why this account and side",
      "mfrsReference": "MFRS 115",
      "reasoning": "Detailed reasoning for this specific line",
      "lineConfidence": 92
    }
  ]
}

MANDATORY RULES:
- Ensure debits EXACTLY equal credits (this is non-negotiable)
- Use ONLY account codes from the list above
- Include BOTH accountCode AND accountName for each line (copy the exact name from the account list)
- Be practical and flexible - find the best available accounts
- MFRS references should be your best judgment based on the transaction type
- ALL fields shown in the example structure must be present in your response`

  const model = 'gpt-4o'
  
  try {
    const rawResponse = await window.spark.llm(promptText, model, true)
    
    console.log('AI Raw Response:', rawResponse)
    
    const parsed = parseAIResponse(rawResponse, AITransactionResponseSchema)
    
    console.log('AI Parsed Response:', parsed)
    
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
