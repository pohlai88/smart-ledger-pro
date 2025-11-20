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
  
  const promptText = `You are a Chartered Accountant with expertise in Malaysian Financial Reporting Standards (MFRS) and KPMG accounting guidelines. Parse this transaction and identify the appropriate accounts with proper technical references.

Transaction: "${description}"

Available accounts:
${accountsContext}

MALAYSIAN ACCOUNTING FRAMEWORK CONTEXT:
- Apply MFRS (aligned with IFRS) for all transaction analysis
- Reference specific MFRS standards for each account treatment
- Consider Malaysian regulatory environment (Companies Act 2016, LHDN requirements, Bursa Malaysia rules)
- Apply substance-over-form principle from MFRS Framework
- Follow KPMG Malaysia disclosure guidance

FUNDAMENTAL ACCOUNTING EQUATION & DEBIT/CREDIT RULES:
Assets = Liabilities + Equity
- Assets increase: Debit | Assets decrease: Credit
- Liabilities increase: Credit | Liabilities decrease: Debit
- Equity increase: Credit | Equity decrease: Debit
- Revenue (increases equity): Credit
- Expenses (decreases equity): Debit

MALAYSIAN BUSINESS TRANSACTION SCENARIOS YOU MUST SUPPORT:
1. **Stamp Duty & Government Fees**:
   - Paid to LHDN: Expense (debit) and Cash/Bank (credit)
   - Reimbursement/Collection via Invoice: Receivable (debit) and Revenue OR Liability reduction (credit)
   - Consider: Is this a service fee earned or pure reimbursement?
   
2. **Invoice for Reimbursement of Costs**:
   - When company invoices client to recover government fees paid on client's behalf
   - Dr: Trade Receivables (MFRS 9 - Financial asset)
   - Cr: Service Revenue (MFRS 115 - if markup/service element) OR Payables/Expense recovery (if pure pass-through)
   
3. **SST (Sales and Service Tax) - CRITICAL MALAYSIAN TAX RULES**:
   - **Output SST (on sales)**: Dr: Receivables, Cr: Revenue (net), Cr: SST Payable
   - **Input SST (on purchases)**: INCLUDE IN COST - NOT RECOVERABLE
   - ❌ NEVER create "SST Receivable" or "Input Tax Credit" - Malaysia SST is single-stage
   - ✅ SST paid on purchases becomes part of asset/expense cost per MFRS 116 para 16(b) and MFRS 102 para 11
   - Example: Buy equipment RM5,000 + SST 10% RM500 = Dr: Equipment RM5,500, Cr: Cash RM5,500
   - This differs from former GST system - SST paid is FINAL COST, not recoverable
   
4. **Accrued Expenses & Provisions**:
   - Recognize when obligation arises per MFRS 137
   - Dr: Expense, Cr: Accrued Expenses/Provisions
   
5. **Related Party & Intercompany Transactions**:
   - Full disclosure required per MFRS 124
   
6. **Revenue Recognition**:
   - Apply MFRS 115 5-step model: identify contract, performance obligations, determine price, allocate, recognize when satisfied

CRITICAL ANALYSIS REQUIREMENTS:
1. **Economic Substance**: Understand the TRUE economic reality, not just legal form
2. **MFRS Compliance**: Every line must reference the applicable MFRS standard with reasoning
3. **KPMG Disclosure Guidance**: Include disclosure requirements per KPMG Malaysia guidance
4. **Malaysian Context**: Understand local business practices (EPF, SOCSO, LHDN, stamp duties, etc.)
5. **Flexibility with Integrity**: Find appropriate accounts even for unusual transactions, but maintain accounting principles

EXAMPLE - Invoice for Stamp Duty Collection:
If "Unicorn Sdn Bhd issued invoice RM150 to collect stamping fees paid to LHDN":
- Economic substance: Company paid stamp duty on behalf of client, now recovering the cost
- Treatment depends on business model:
  * If pure reimbursement: Dr Receivables, Cr Expense recovery (net presentation)
  * If service fee with markup: Dr Receivables, Cr Service revenue (MFRS 115 - service provided)
  * If advance payment before incurring: Dr Receivables, Cr Liability (unearned revenue)

Return a JSON object with this EXACT structure (all fields are mandatory):
{
  "reasoning": "Comprehensive explanation covering: (1) Economic substance of transaction, (2) Applicable MFRS standards, (3) Why these specific accounts are appropriate, (4) Any Malaysian regulatory considerations",
  "confidence": 85,
  "lines": [
    {
      "accountCode": "1220",
      "accountName": "Trade Receivables",
      "debit": 150,
      "credit": 0,
      "explanation": "Recognition of receivable from customer",
      "mfrsReference": "MFRS 9 para 5.1.1",
      "kpmgDisclosure": "Disclose credit risk, aging analysis, and ECL methodology per KPMG guidance",
      "reasoning": "Trade receivables are financial assets measured at amortized cost. Expected credit losses must be assessed per MFRS 9 ECL model. This represents a contractual right to receive cash.",
      "lineConfidence": 95
    },
    {
      "accountCode": "4200",
      "accountName": "Revenue from Services",
      "debit": 0,
      "credit": 150,
      "explanation": "Service fee for handling stamp duty filing",
      "mfrsReference": "MFRS 115 para 31",
      "kpmgDisclosure": "Disclose nature of services, timing of recognition, and significant judgments",
      "reasoning": "Revenue recognized when performance obligation satisfied (service provided). Per MFRS 115, control transfers when client receives benefit of stamp duty processing service. If pure reimbursement with no markup, consider netted presentation instead.",
      "lineConfidence": 92
    }
  ]
}

MANDATORY REQUIREMENTS:
- Debits MUST EXACTLY equal credits (fundamental accounting equation)
- Use ONLY account codes from the provided list
- Include BOTH accountCode AND accountName (exact match from list)
- Provide specific MFRS standard references with paragraph numbers where possible
- Include KPMG disclosure guidance for material items
- Reasoning must reference specific MFRS principles
- Consider Malaysian business and regulatory context
- ALL fields in the example structure must be present`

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
