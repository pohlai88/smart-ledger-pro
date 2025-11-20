/// <reference path="../vite-end.d.ts" />
import "@github/spark/spark"
import type { Account, TransactionSuggestion, AccountMapping } from './types'
import { calculateStringSimilarity } from './accounting'

export async function parseNaturalLanguageTransaction(
  description: string,
  accounts: Account[]
): Promise<TransactionSuggestion> {
  const accountsContext = accounts.map(acc => 
    `${acc.code} - ${acc.name} (${acc.type})`
  ).join('\n')
  
  const prompt = window.spark.llmPrompt`You are an expert accountant. Parse this transaction description and create a double-entry journal entry.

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

Return a JSON object with this structure:
{
  "reasoning": "Brief explanation of the transaction analysis",
  "confidence": 85,
  "lines": [
    {
      "accountCode": "1010",
      "debit": 1000,
      "credit": 0,
      "explanation": "Cash increases (Asset) → Debit"
    },
    {
      "accountCode": "4010",
      "debit": 0,
      "credit": 1000,
      "explanation": "Revenue increases → Credit"
    }
  ]
}

Ensure debits equal credits. Use the exact account codes from the list above.`

  try {
    const response = await window.spark.llm(prompt, 'gpt-4o', true)
    const parsed = JSON.parse(response)
    
    const lines = parsed.lines.map((line: any) => {
      const account = accounts.find(acc => acc.code === line.accountCode)
      if (!account) {
        throw new Error(`Account ${line.accountCode} not found`)
      }
      
      return {
        accountId: account.id,
        accountCode: account.code,
        accountName: account.name,
        debit: line.debit || 0,
        credit: line.credit || 0,
        explanation: line.explanation
      }
    })
    
    return {
      description,
      lines,
      reasoning: parsed.reasoning,
      confidence: parsed.confidence
    }
  } catch (error) {
    console.error('Error parsing transaction:', error)
    throw new Error('Failed to parse transaction. Please try rephrasing.')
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
  lines: Array<{ accountName: string; accountType: string; debit: number; credit: number }>
): Promise<string> {
  const linesContext = lines.map(line => 
    `${line.accountName} (${line.accountType}): Debit ${line.debit}, Credit ${line.credit}`
  ).join('\n')
  
  const prompt = window.spark.llmPrompt`Explain this journal entry in simple terms for an accounting student:

Transaction: "${description}"

Journal Lines:
${linesContext}

Provide a clear, educational explanation of why each account is debited or credited based on accounting principles. Keep it under 100 words.`

  try {
    const explanation = await window.spark.llm(prompt, 'gpt-4o-mini', false)
    return explanation.trim()
  } catch (error) {
    console.error('Error explaining entry:', error)
    return 'Unable to generate explanation at this time.'
  }
}
