import { z } from 'zod'

export const AccountingStandardSchema = z.enum(['MFRS', 'IFRS', 'GAAP'])

export const AccountTypeSchema = z.enum([
  'Asset',
  'Liability',
  'Equity',
  'Revenue',
  'Expense'
])

export const AccountCategorySchema = z.enum([
  'Current Asset',
  'Non-Current Asset',
  'Current Liability',
  'Non-Current Liability',
  'Shareholders Equity',
  'Operating Revenue',
  'Other Revenue',
  'Operating Expense',
  'Other Expense'
])

export const AccountSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1).max(20),
  name: z.string().min(1).max(200),
  type: AccountTypeSchema,
  category: AccountCategorySchema.optional(),
  parentId: z.string().optional(),
  standard: AccountingStandardSchema,
  description: z.string().max(500).optional(),
  isActive: z.boolean()
})

export const JournalLineSchema = z.object({
  id: z.string().min(1),
  accountId: z.string().min(1),
  accountCode: z.string().min(1),
  accountName: z.string().min(1),
  debit: z.number().min(0).finite(),
  credit: z.number().min(0).finite(),
  description: z.string().max(200).optional(),
  mfrsReference: z.string().optional(),
  kpmgDisclosure: z.string().optional(),
  confidence: z.number().min(0).max(100).optional(),
  reasoning: z.string().optional()
}).refine(
  (line) => {
    const hasDebit = line.debit > 0
    const hasCredit = line.credit > 0
    return (hasDebit && !hasCredit) || (!hasDebit && hasCredit)
  },
  { message: 'Line must have either debit or credit, not both or neither' }
)

export const JournalEntrySchema = z.object({
  id: z.string().min(1),
  date: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid date format'
  }),
  description: z.string().min(1).max(500),
  reference: z.string().max(50).optional(),
  lines: z.array(JournalLineSchema).min(2),
  status: z.enum(['draft', 'posted', 'invalid']),
  createdAt: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid date format'
  }),
  createdBy: z.string().optional()
})

export const AccountMappingSchema = z.object({
  id: z.string().min(1),
  oldAccountCode: z.string().min(1),
  oldAccountName: z.string().min(1),
  newAccountId: z.string().min(1),
  newAccountCode: z.string().min(1),
  newAccountName: z.string().min(1),
  confidence: z.number().min(0).max(100),
  status: z.enum(['suggested', 'approved', 'rejected']),
  mappedBy: z.string().optional(),
  mappedAt: z.string().optional(),
  notes: z.string().max(500).optional()
})

export const AITransactionResponseSchema = z.object({
  reasoning: z.string().min(1).max(1000),
  confidence: z.number().min(0).max(100),
  lines: z.array(z.object({
    accountCode: z.string().min(1),
    accountName: z.string().min(1),
    debit: z.number().min(0).finite(),
    credit: z.number().min(0).finite(),
    explanation: z.string().min(1).max(200),
    mfrsReference: z.string().optional(),
    reasoning: z.string().optional(),
    lineConfidence: z.number().min(0).max(100).optional(),
    kpmgDisclosure: z.string().optional()
  }))
})

export const AIAuditLogSchema = z.object({
  id: z.string().min(1),
  timestamp: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid timestamp'
  }),
  userId: z.string().optional(),
  operation: z.enum(['parse_transaction', 'suggest_mapping', 'explain_entry']),
  prompt: z.string(),
  model: z.string(),
  rawResponse: z.string(),
  parsedResult: z.any(),
  confidence: z.number().min(0).max(100).optional(),
  userAction: z.enum(['accepted', 'rejected', 'modified']).optional(),
  notes: z.string().optional()
})

export function safeParseJSON<T>(
  raw: string,
  schema: z.ZodSchema<T>
): { success: true; data: T } | { success: false; error: z.ZodError } {
  try {
    const parsed = JSON.parse(raw)
    const validated = schema.safeParse(parsed)
    return validated
  } catch (error) {
    return {
      success: false,
      error: z.ZodError.create([{
        code: 'custom',
        path: [],
        message: error instanceof Error ? error.message : 'Invalid JSON'
      }])
    }
  }
}

export function parseAIResponse<T>(
  raw: string,
  schema: z.ZodSchema<T>
): T {
  const result = safeParseJSON(raw, schema)
  if (!result.success) {
    const errorDetails = result.error.errors.map(e => {
      const path = e.path.join('.')
      return path ? `${path}: ${e.message}` : e.message
    }).join('; ')
    throw new Error(`AI response validation failed: ${errorDetails}`)
  }
  return result.data
}
