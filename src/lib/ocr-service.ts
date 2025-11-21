// Conditionally import Spark only if available (for Spark environment)
// This import is optional and won't break if Spark is not available
try {
  if (typeof window !== 'undefined' && (window as unknown as Record<string, unknown>).spark) {
    // Dynamic import - only loads if Spark is available
    // @ts-expect-error - Optional dependency, may not be available in Vercel
    import("@github/spark/spark").catch(() => {
      // Ignore if Spark is not available (expected in Vercel deployment)
    })
  }
} catch {
  // Spark not available - will use Vercel API instead
}

import { callLLM } from './spark-adapter'
import type { Account, JournalEntry, JournalLine, AIAuditLog } from './types'
import { generateId } from './accounting'

interface OCRResult {
  description: string
  amount?: number
  date?: string
  vendor?: string
  confidence: number
  entry?: JournalEntry
}

export async function extractTransactionFromDocument(
  file: File,
  accounts: Account[],
  onAuditLog?: (log: AIAuditLog) => void
): Promise<OCRResult> {
  try {
    const base64Image = await fileToBase64(file)

    const accountsContext = accounts.map(acc =>
      `${acc.code} - ${acc.name} (${acc.type})`
    ).join('\n')

    const promptText = `You are an expert accountant analyzing a financial document. Extract transaction details and create a journal entry.

Available accounts:
${accountsContext}

Analyze the uploaded document (receipt, invoice, or bank statement) and extract:
1. Transaction description
2. Amount (if visible)
3. Date (if visible)
4. Vendor/payee name (if visible)
5. Suggest appropriate journal entry with debits and credits

Apply these accounting principles:
- Assets increase: Debit
- Assets decrease: Credit
- Liabilities increase: Credit
- Liabilities decrease: Debit
- Equity increase: Credit
- Revenue increase: Credit
- Expenses increase: Debit

Return a JSON object:
{
  "description": "Brief transaction description from document",
  "amount": 123.45,
  "date": "YYYY-MM-DD",
  "vendor": "Vendor name",
  "confidence": 85,
  "reasoning": "Explanation of what you see in the document",
  "suggestedEntry": {
    "lines": [
      {
        "accountCode": "1010",
        "debit": 100,
        "credit": 0,
        "explanation": "Cash decreases → Credit"
      }
    ]
  }
}

If you cannot clearly read the document or extract transaction details, set confidence to 0 and provide what you can see.`

    const model = 'gpt-4o'

    const fullPrompt = `${promptText}

Here is the document image to analyze (base64): ${base64Image.substring(0, 100)}...`

    const rawResponse = await callLLM(fullPrompt, model, true)

    let parsed: any
    try {
      parsed = JSON.parse(rawResponse)
    } catch {
      throw new Error('Failed to parse OCR response')
    }

    const result: OCRResult = {
      description: parsed.description || 'Transaction from document',
      amount: parsed.amount,
      date: parsed.date,
      vendor: parsed.vendor,
      confidence: parsed.confidence || 0
    }

    if (parsed.suggestedEntry?.lines && parsed.suggestedEntry.lines.length > 0 && parsed.confidence >= 70) {
      const lines: JournalLine[] = parsed.suggestedEntry.lines.map((line: any) => {
        const account = accounts.find(acc => acc.code === line.accountCode)
        if (!account) {
          throw new Error(`Invalid account code from OCR: ${line.accountCode}`)
        }

        return {
          id: generateId(),
          accountId: account.id,
          accountCode: account.code,
          accountName: account.name,
          debit: line.debit || 0,
          credit: line.credit || 0,
          description: line.explanation
        }
      })

      const totalDebits = lines.reduce((sum, line) => sum + line.debit, 0)
      const totalCredits = lines.reduce((sum, line) => sum + line.credit, 0)

      if (Math.abs(totalDebits - totalCredits) < 0.01) {
        result.entry = {
          id: generateId(),
          date: result.date || new Date().toISOString().split('T')[0],
          description: result.description,
          reference: result.vendor ? `Vendor: ${result.vendor}` : undefined,
          lines,
          status: 'posted',
          createdAt: new Date().toISOString()
        }
      }
    }

    if (onAuditLog) {
      onAuditLog({
        id: generateId(),
        timestamp: new Date().toISOString(),
        operation: 'parse_transaction',
        prompt: promptText,
        model,
        rawResponse,
        parsedResult: result,
        confidence: result.confidence,
        notes: `OCR extraction from ${file.name}`
      })
    }

    return result
  } catch (error) {
    if (onAuditLog) {
      onAuditLog({
        id: generateId(),
        timestamp: new Date().toISOString(),
        operation: 'parse_transaction',
        prompt: `OCR extraction from ${file.name}`,
        model: 'gpt-4o',
        rawResponse: error instanceof Error ? error.message : 'Unknown error',
        parsedResult: null,
        userAction: 'rejected',
        notes: error instanceof Error ? error.message : 'Failed to extract transaction from document'
      })
    }

    throw new Error(error instanceof Error ? error.message : 'Failed to process document')
  }
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      resolve(result.split(',')[1] || result)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
