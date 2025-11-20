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
  
  const promptText = `You are an expert accountant with deep knowledge of MFRS (Malaysian Financial Reporting Standards) and KPMG best practices. Parse this transaction description and create a double-entry journal entry with comprehensive MFRS references.

Transaction: "${description}"

Available accounts:
${accountsContext}

Apply these accounting principles:
- Assets increase: Debit
- Assets decrease: Credit
- Liabilities increase: Credit
- Liabilities decrease: Debit
- Equity increase: Credit
- Equity decrease: Debit
- Revenue increase: Credit
- Expenses increase: Debit

For each account selected, provide:
1. The MFRS section number that governs this account type
2. Confidence level (0-100) based on how well the account matches the transaction
3. Detailed reasoning citing the specific MFRS requirement
4. KPMG disclosure guidance if applicable

Return a JSON object with this structure:
{
  "reasoning": "Brief explanation of the transaction analysis with MFRS context",
  "confidence": 85,
  "lines": [
    {
      "accountCode": "1010",
      "debit": 1000,
      "credit": 0,
      "explanation": "Cash increases (Asset) → Debit",
      "mfrsReference": "MFRS 107",
      "reasoning": "Cash and cash equivalents per MFRS 107 - this represents an operating cash inflow",
      "lineConfidence": 95,
      "kpmgDisclosure": "Disclose components of cash and cash equivalents in notes"
    },
    {
      "accountCode": "4010",
      "debit": 0,
      "credit": 1000,
      "explanation": "Revenue increases → Credit",
      "mfrsReference": "MFRS 115",
      "reasoning": "Revenue from contracts with customers per MFRS 115 - control has transferred to customer",
      "lineConfidence": 92,
      "kpmgDisclosure": "Disclose revenue recognition policy and disaggregation of revenue"
    }
  ]
}

Important:
- Ensure debits equal credits
- Use exact account codes from the list above
- Provide MFRS section numbers for each line
- Include confidence levels and detailed reasoning
- Cite KPMG disclosure requirements where material transactions are involved`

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
