# Ledger AI — Code Audit & Hardening Roadmap

**Audit Date:** 2025  
**Current Maturity Score:** 6.5/10  
**Target Score (Post H1):** 8.0–8.3/10  
**Auditor Focus:** Accounting correctness, AI governance, production readiness

---

## Executive Summary

Ledger AI has a solid foundation with clean component architecture, functioning LLM integration, and proper React patterns. However, as an **accounting application** that processes financial data and uses AI for critical operations, it requires **audit-grade hardening** before it can be trusted for real-world use.

This audit identifies **critical gaps** in:
1. **Ledger invariants enforcement** (no balance validation before save)
2. **AI governance & replayability** (no audit trail for AI decisions)
3. **Input validation & schema enforcement** (raw JSON.parse, no Zod validation)
4. **CSV injection vulnerabilities** (export sanitization missing)
5. **KV schema migrations** (no versioning or default state management)

The roadmap below prioritizes these issues into three hardening sprints (H1–H3) that will take the app from "functional MVP" to "audit-ready ERP tool."

---

## Issue Categories & Prioritization

### 🔴 **Critical** (Must-fix before production)
Issues that could cause data corruption, security breaches, or audit failures.

### 🟠 **Major** (High ROI, accelerates maturity)
Issues that affect reliability, performance, or user experience significantly.

### 🟡 **Enhancement** (Nice-to-have, polish)
Issues that improve code quality but don't block production use.

---

## 🔴 Critical Issues

### 1. **Ledger Invariants — Not Enforced Centrally**

**Current State:**
- `validateJournalEntry()` checks basic balance (debits = credits) but only in UI
- No enforcement at KV write boundary
- Missing critical accounting rules:
  - **Posting period locks** (can't post to closed periods)
  - **Leaf-only posting** (no posting to parent/group accounts)
  - **Currency consistency** per line
  - **Rounding tolerance** defined inconsistently (`< 0.01` hardcoded)

**Risk:**
- Invalid entries can be saved if UI validation is bypassed
- No audit defense for "how did unbalanced entry get in the system?"
- Period locks critical for month-end close and audit compliance

**Files Affected:**
- `src/lib/accounting.ts` — current validation is incomplete
- `src/App.tsx` — writes directly to KV without invariant layer
- `src/components/transaction/TransactionEntry.tsx` — UI validation only

**Fix:**
```typescript
// src/lib/ledger-invariants.ts (NEW FILE)

import type { JournalEntry, Account } from './types'

export const ROUNDING_TOLERANCE = 0.01

export interface LedgerInvariantError {
  rule: string
  message: string
  severity: 'error' | 'warning'
}

export function enforceInvariants(
  entry: JournalEntry,
  accounts: Account[]
): LedgerInvariantError[] {
  const errors: LedgerInvariantError[] = []

  // 1. Debits = Credits (with defined tolerance)
  const debits = entry.lines.reduce((sum, l) => sum + l.debit, 0)
  const credits = entry.lines.reduce((sum, l) => sum + l.credit, 0)
  if (Math.abs(debits - credits) > ROUNDING_TOLERANCE) {
    errors.push({
      rule: 'BALANCE',
      message: `Entry unbalanced: Debits ${debits} ≠ Credits ${credits}`,
      severity: 'error'
    })
  }

  // 2. Leaf-only posting (no group accounts)
  entry.lines.forEach(line => {
    const account = accounts.find(a => a.id === line.accountId)
    if (!account) {
      errors.push({
        rule: 'ACCOUNT_EXISTS',
        message: `Account ${line.accountCode} not found`,
        severity: 'error'
      })
    }
    // If implementing hierarchy, check for children:
    // const hasChildren = accounts.some(a => a.parentId === account.id)
    // if (hasChildren) { ... }
  })

  // 3. Minimum 2 lines
  if (entry.lines.length < 2) {
    errors.push({
      rule: 'MIN_LINES',
      message: 'Entry must have at least 2 lines',
      severity: 'error'
    })
  }

  // 4. Each line must have either debit OR credit (not both, not neither)
  entry.lines.forEach((line, i) => {
    if (line.debit > 0 && line.credit > 0) {
      errors.push({
        rule: 'DEBIT_OR_CREDIT',
        message: `Line ${i + 1}: Cannot have both debit and credit`,
        severity: 'error'
      })
    }
    if (line.debit === 0 && line.credit === 0) {
      errors.push({
        rule: 'ZERO_LINE',
        message: `Line ${i + 1}: Must have debit or credit amount`,
        severity: 'error'
      })
    }
  })

  // 5. TODO: Period lock check (requires tenant/period state)
  // if (isPeriodLocked(entry.date)) { errors.push(...) }

  return errors
}

// Wrapper that throws on invariant violation
export function assertInvariants(
  entry: JournalEntry,
  accounts: Account[]
): void {
  const errors = enforceInvariants(entry, accounts)
  const critical = errors.filter(e => e.severity === 'error')
  if (critical.length > 0) {
    throw new Error(
      `Ledger invariant violation:\n${critical.map(e => `- ${e.message}`).join('\n')}`
    )
  }
}
```

**Action Items:**
- [ ] Create `src/lib/ledger-invariants.ts` with full invariant suite
- [ ] Wrap all KV writes with `assertInvariants()` in `App.tsx`
- [ ] Add unit tests for each invariant rule
- [ ] Add period lock state to tenant config (future sprint)

**Acceptance Criteria:**
- ✅ No unbalanced entry can reach KV storage
- ✅ All writes pass invariant checks or throw descriptive error
- ✅ 100% test coverage for invariant rules

---

### 2. **AI Governance & Replayability — No Audit Trail**

**Current State:**
- `parseNaturalLanguageTransaction()` calls LLM but doesn't log:
  - Prompt used
  - Model version
  - Raw response
  - Confidence score
  - User acceptance/rejection
- No way to replay AI decision or debug why it suggested X
- No explainability for auditors ("why did AI map Account A to B?")

**Risk:**
- **Audit failure**: Can't prove AI decisions were reasonable
- **Non-determinism**: Same input might give different output (model drift)
- **Prompt injection**: No validation of AI output for malicious content
- **Compliance**: GDPR/SOX may require decision trails

**Files Affected:**
- `src/lib/ai-service.ts` — all LLM calls
- `src/lib/types.ts` — need AIAuditLog type
- `src/App.tsx` — need KV store for AI logs

**Fix:**
```typescript
// src/lib/types.ts — ADD:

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

// src/lib/ai-service.ts — MODIFY:

export async function parseNaturalLanguageTransaction(
  description: string,
  accounts: Account[],
  onAuditLog?: (log: AIAuditLog) => void
): Promise<TransactionSuggestion> {
  const prompt = window.spark.llmPrompt`[... existing prompt ...]`
  const model = 'gpt-4o'
  
  try {
    const rawResponse = await window.spark.llm(prompt, model, true)
    const parsed = JSON.parse(rawResponse)
    
    // Validate parsed structure
    if (!parsed.lines || !Array.isArray(parsed.lines)) {
      throw new Error('Invalid AI response structure')
    }
    
    const lines = parsed.lines.map((line: any) => {
      const account = accounts.find(acc => acc.code === line.accountCode)
      if (!account) {
        throw new Error(`AI suggested invalid account: ${line.accountCode}`)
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
    
    const suggestion: TransactionSuggestion = {
      description,
      lines,
      reasoning: parsed.reasoning,
      confidence: parsed.confidence
    }
    
    // Log for audit trail
    if (onAuditLog) {
      onAuditLog({
        id: generateId(),
        timestamp: new Date().toISOString(),
        operation: 'parse_transaction',
        prompt,
        model,
        rawResponse,
        parsedResult: suggestion,
        confidence: parsed.confidence
      })
    }
    
    return suggestion
  } catch (error) {
    // Log failure too
    if (onAuditLog) {
      onAuditLog({
        id: generateId(),
        timestamp: new Date().toISOString(),
        operation: 'parse_transaction',
        prompt,
        model,
        rawResponse: error instanceof Error ? error.message : 'Unknown error',
        parsedResult: null,
        userAction: 'rejected'
      })
    }
    throw error
  }
}
```

**Action Items:**
- [ ] Add `AIAuditLog` type to `types.ts`
- [ ] Add KV store for AI logs: `const [aiLogs, setAiLogs] = useKV('ai-audit-logs', [])`
- [ ] Update all AI service functions to log audit trail
- [ ] Add "Explain AI Decision" button in UI that shows log
- [ ] Add confidence score threshold config (e.g., auto-approve if > 85%)

**Acceptance Criteria:**
- ✅ Every AI operation produces an audit log entry
- ✅ Logs are queryable by timestamp, operation, user
- ✅ UI shows "why did AI suggest this?" with full explanation
- ✅ Logs are exportable for compliance review

---

### 3. **Input Validation — No Zod Schemas**

**Current State:**
- Raw `JSON.parse()` on AI responses (line 55 of `ai-service.ts`)
- No runtime type checking on KV reads
- Form inputs validated only in UI (can be bypassed)
- Type safety exists at compile-time but not runtime

**Risk:**
- Malformed AI responses crash app
- Invalid data in KV breaks UI on read
- No defense against manual KV manipulation (via browser DevTools or API)

**Files Affected:**
- `src/lib/ai-service.ts` — JSON.parse without validation
- `src/lib/types.ts` — need Zod schemas
- `src/App.tsx` — KV reads assume valid data

**Fix:**
```typescript
// src/lib/schemas.ts (NEW FILE)

import { z } from 'zod'

export const AccountTypeSchema = z.enum([
  'Asset', 
  'Liability', 
  'Equity', 
  'Revenue', 
  'Expense'
])

export const AccountSchema = z.object({
  id: z.string(),
  code: z.string().min(1),
  name: z.string().min(1),
  type: AccountTypeSchema,
  category: z.string().optional(),
  parentId: z.string().optional(),
  standard: z.enum(['IFRS', 'GAAP']),
  description: z.string().optional(),
  isActive: z.boolean()
})

export const JournalLineSchema = z.object({
  id: z.string(),
  accountId: z.string(),
  accountCode: z.string(),
  accountName: z.string(),
  debit: z.number().min(0),
  credit: z.number().min(0),
  description: z.string().optional()
}).refine(
  line => (line.debit > 0) !== (line.credit > 0), 
  'Line must have either debit or credit, not both'
)

export const JournalEntrySchema = z.object({
  id: z.string(),
  date: z.string(),
  description: z.string().min(1),
  reference: z.string().optional(),
  lines: z.array(JournalLineSchema).min(2),
  status: z.enum(['draft', 'posted', 'invalid']),
  createdAt: z.string(),
  createdBy: z.string().optional()
})

export const AITransactionResponseSchema = z.object({
  reasoning: z.string(),
  confidence: z.number().min(0).max(100),
  lines: z.array(z.object({
    accountCode: z.string(),
    debit: z.number().min(0),
    credit: z.number().min(0),
    explanation: z.string()
  }))
})

// Safe parse helper
export function parseAIResponse<T>(
  raw: string,
  schema: z.ZodSchema<T>
): T {
  const parsed = JSON.parse(raw)
  return schema.parse(parsed) // throws ZodError if invalid
}
```

**Action Items:**
- [ ] Create `src/lib/schemas.ts` with Zod schemas for all types
- [ ] Replace `JSON.parse()` with `parseAIResponse()` in `ai-service.ts`
- [ ] Add schema validation on all KV reads in `App.tsx`
- [ ] Add form validation using react-hook-form + Zod resolver
- [ ] Add error boundary for Zod validation failures

**Acceptance Criteria:**
- ✅ All AI responses validated before use
- ✅ All KV reads validated before render
- ✅ Invalid data shows user-friendly error instead of crash
- ✅ Zod errors logged for debugging

---

### 4. **CSV Export — Injection Vulnerability**

**Current State:**
- No sanitization of cell values on CSV export
- Cells starting with `=`, `+`, `-`, `@` can execute formulas in Excel
- Account names/descriptions from user input could inject code

**Risk:**
- **CSV Injection Attack**: Malicious user creates account named `=1+1` or `=cmd|'/c calc'!A1`
- Excel executes formula when CSV is opened
- Could leak data or execute arbitrary commands

**Files Affected:**
- `src/components/reports/ReportsView.tsx` — CSV export
- `src/lib/accounting.ts` — need sanitization helper

**Fix:**
```typescript
// src/lib/accounting.ts — ADD:

export function sanitizeCSVCell(value: string | number): string {
  if (typeof value === 'number') {
    return value.toString()
  }
  
  const str = String(value)
  
  // Escape leading special chars that could trigger formula execution
  const dangerousChars = ['=', '+', '-', '@', '\t', '\r', '\n']
  if (dangerousChars.some(char => str.startsWith(char))) {
    return `'${str}` // Prefix with single quote to escape
  }
  
  // Escape quotes for CSV format
  if (str.includes('"')) {
    return `"${str.replace(/"/g, '""')}"`
  }
  
  // Wrap in quotes if contains comma or newline
  if (str.includes(',') || str.includes('\n')) {
    return `"${str}"`
  }
  
  return str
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
```

**Action Items:**
- [ ] Add `sanitizeCSVCell()` and `generateSafeCSV()` to `accounting.ts`
- [ ] Update all CSV export code to use safe generator
- [ ] Add unit tests for injection patterns
- [ ] Add CSV import sanitization (strip leading `=` on import too)

**Acceptance Criteria:**
- ✅ All CSV exports pass injection test suite
- ✅ Cells starting with `=+@-` are escaped
- ✅ Import rejects or sanitizes dangerous cells

---

### 5. **KV Schema Versioning & Migrations — Missing**

**Current State:**
- `useKV('accounts', [])` uses inline defaults
- No versioning of KV payloads
- If type structure changes, old data breaks app
- Defensive `|| []` scattered everywhere (e.g., `entries || []`)

**Risk:**
- Schema drift between releases breaks existing users
- No migration path for data structure changes
- Defensive checks hide real bugs (why would entries be null?)

**Files Affected:**
- `src/App.tsx` — all `useKV` calls
- Need new `src/lib/kv-migrations.ts`

**Fix:**
```typescript
// src/lib/kv-migrations.ts (NEW FILE)

import type { Account, JournalEntry, AccountMapping } from './types'

export const CURRENT_KV_VERSION = 1

export interface KVPayload<T> {
  version: number
  data: T
}

// Default state for new installs
export const DEFAULT_STATE = {
  accounts: [] as Account[],
  entries: [] as JournalEntry[],
  mappings: [] as AccountMapping[],
  aiLogs: [] as AIAuditLog[]
}

// Migration registry
const migrations: Record<number, (data: any) => any> = {
  // Example: version 0 → 1 migration
  0: (data: any) => {
    // Old format had no 'status' field on entries
    if (data.entries) {
      data.entries = data.entries.map((e: any) => ({
        ...e,
        status: e.status || 'posted'
      }))
    }
    return data
  }
}

export function migrateKVData<T>(
  payload: any,
  key: string
): T {
  // Handle legacy data (no version)
  if (!payload || typeof payload !== 'object') {
    return DEFAULT_STATE[key as keyof typeof DEFAULT_STATE] as T
  }
  
  if (!payload.version) {
    payload = { version: 0, data: payload }
  }
  
  let { version, data } = payload
  
  // Apply migrations sequentially
  while (version < CURRENT_KV_VERSION) {
    const migrate = migrations[version]
    if (migrate) {
      data = migrate(data)
    }
    version++
  }
  
  return data as T
}

export function wrapForKV<T>(data: T): KVPayload<T> {
  return {
    version: CURRENT_KV_VERSION,
    data
  }
}

// src/App.tsx — UPDATE useKV calls:

const [accountsRaw, setAccountsRaw] = useKV('accounts', wrapForKV(DEFAULT_STATE.accounts))
const accounts = migrateKVData<Account[]>(accountsRaw, 'accounts')

const setAccounts = (updater: (current: Account[]) => Account[]) => {
  setAccountsRaw((currentRaw) => {
    const current = migrateKVData<Account[]>(currentRaw, 'accounts')
    return wrapForKV(updater(current))
  })
}
```

**Action Items:**
- [ ] Create `src/lib/kv-migrations.ts` with version system
- [ ] Wrap all KV writes with `wrapForKV()`
- [ ] Wrap all KV reads with `migrateKVData()`
- [ ] Remove defensive `|| []` checks (data will always be valid)
- [ ] Add migration test suite

**Acceptance Criteria:**
- ✅ All KV data has version field
- ✅ Schema changes don't break existing users
- ✅ Migrations are tested and reversible (for rollback)

---

## 🟠 Major Issues

### 6. **Error Boundaries — Component-Level Missing**

**Current State:**
- App-level error boundary exists (`ErrorFallback.tsx`)
- No feature-level boundaries (if one tab crashes, whole app dies)

**Fix:**
- Wrap each `TabsContent` in error boundary
- Show "This feature is unavailable" instead of white screen

**Action Items:**
- [ ] Create `<FeatureErrorBoundary>` wrapper component
- [ ] Wrap Transactions, Accounts, Mapping, Reports tabs
- [ ] Add retry mechanism for recoverable errors

---

### 7. **Performance — No Memoization of Derived State**

**Current State:**
- Balance calculation re-runs on every render
- Report totals recalculated on every keystroke
- No virtualization for large account lists

**Fix:**
```typescript
// Use useMemo for expensive calculations
const balance = useMemo(() => calculateBalance(lines), [lines])

// Use React.memo for expensive components
export const JournalEntryList = React.memo(({ entries, ... }) => { ... })
```

**Action Items:**
- [ ] Memoize `calculateBalance`, report totals, account tree
- [ ] Add virtualization for lists > 100 items (use `@tanstack/react-virtual`)
- [ ] Debounce form inputs (use `useDebouncedValue`)

---

### 8. **Accessibility — Keyboard Navigation Incomplete**

**Current State:**
- No keyboard shortcuts for common actions
- ARIA labels missing on custom components
- Focus management broken in dialogs

**Fix:**
- Add `Ctrl+S` to save entry
- Add `Ctrl+N` for new transaction
- Add ARIA live region for balance status
- Ensure dialogs trap focus and restore on close

**Action Items:**
- [ ] Add keyboard shortcut system (`useHotkeys` hook)
- [ ] Audit all forms for ARIA labels
- [ ] Test full workflow with keyboard only

---

## 🟡 Enhancement Issues

### 9. **Code Duplication — Account Select Component**

**Current State:**
- Account selector duplicated in TransactionEntry (debit/credit sections)
- Same logic repeated 3+ times

**Fix:**
- Extract `<AccountSelect>` component
- Use in all places that need account picker

---

### 10. **Testing — No Unit Tests**

**Current State:**
- No tests for accounting logic
- No tests for AI response parsing
- No E2E tests for critical paths

**Fix:**
- Add Vitest tests for `accounting.ts`, `ledger-invariants.ts`
- Add golden fixtures for AI parsing
- Add E2E tests for "create entry" flow

---

## Sprint Plan — Hardening Roadmap

### **Sprint H1 — Defensibility & SSOT** (Highest ROI)

**Goal:** Stop bad data + stop bad AI decisions.

**Tasks:**
1. ✅ Create `src/lib/schemas.ts` with Zod schemas for all types
2. ✅ Validate all AI responses with Zod before use
3. ✅ Create `src/lib/ledger-invariants.ts` with full validation suite
4. ✅ Wrap all KV writes with `assertInvariants()`
5. ✅ Add AI audit logging to all LLM calls
6. ✅ Add CSV sanitization for safe export/import
7. ✅ Create KV migration system with versioning

**Acceptance:**
- No unbalanced entry can be saved
- Every AI action has audit trail
- All CSV exports pass injection tests
- Invalid data never reaches KV

**Estimated Effort:** 3-4 days  
**Maturity Gain:** 6.5 → 7.8

---

### **Sprint H2 — Reliability & UX Polish**

**Goal:** Make the app feel production-ready.

**Tasks:**
1. ✅ Add feature-level error boundaries
2. ✅ Add optimistic UI for async AI parsing
3. ✅ Memoize expensive calculations (balance, reports)
4. ✅ Add keyboard shortcuts (Ctrl+S, Ctrl+N)
5. ✅ Add loading states for all async operations
6. ✅ Extract reusable components (AccountSelect, ConfidenceBadge)

**Acceptance:**
- Feature crashes don't kill whole app
- UI feels snappy (no janky recalculations)
- Power users can work without mouse

**Estimated Effort:** 2-3 days  
**Maturity Gain:** 7.8 → 8.2

---

### **Sprint H3 — Quality Gates**

**Goal:** Prevent regressions and build confidence.

**Tasks:**
1. ✅ Unit tests for `accounting.ts` (100% coverage)
2. ✅ Unit tests for `ledger-invariants.ts` (100% coverage)
3. ✅ Golden fixtures for AI parsing (10 test cases)
4. ✅ E2E smoke tests (Playwright):
   - Create account → Enter transaction → Export report
   - Import CSV → AI map accounts → Commit mapping
5. ✅ Add CI pipeline (GitHub Actions):
   - Run tests on PR
   - Lint + type check
   - Build smoke test

**Acceptance:**
- All tests pass
- CI blocks merge if tests fail
- Confidence to refactor without fear

**Estimated Effort:** 2-3 days  
**Maturity Gain:** 8.2 → 8.5

---

## Post-Sprint Maturity Score

| Sprint | Score | Key Improvements |
|--------|-------|------------------|
| Current | 6.5/10 | Functional MVP, basic validation |
| Post H1 | 7.8/10 | Ledger invariants, AI audit trail, Zod validation |
| Post H2 | 8.2/10 | Error boundaries, performance, keyboard nav |
| Post H3 | 8.5/10 | Test coverage, CI pipeline, regression protection |

---

## Additional Recommendations (Future Sprints)

### **Accounting-Specific Features**

1. **Period Locks**
   - Add tenant config for fiscal periods
   - Lock periods after month-end close
   - Require admin override to post to locked periods

2. **Multi-Currency Support**
   - Add base currency to tenant
   - Track FX rates per transaction date
   - Auto-calculate FX gain/loss on settlement

3. **Audit Trail Per Line**
   - Log who changed debit/credit and when
   - Show "change history" for each entry
   - Export audit trail for compliance review

4. **Role-Based Permissions**
   - Viewer: read-only access
   - Accountant: create/edit entries (except closed periods)
   - Admin: full access + period locks + user management

### **AI Safety Features**

1. **Confidence Threshold Config**
   - User sets "auto-approve if > X% confidence"
   - Low-confidence suggestions flagged for review

2. **Prompt Injection Defense**
   - Validate AI outputs don't contain suspicious patterns
   - Reject responses with `<script>`, SQL, shell commands

3. **Human-in-the-Loop Workflows**
   - AI suggests → Human reviews → Human commits
   - Add "Approve All High-Confidence" bulk action

---

## Conclusion

Ledger AI has strong bones but needs **accounting-first hardening** to be production-ready. The three critical gaps are:

1. **Ledger invariants** not enforced at write boundary
2. **AI governance** no audit trail or replayability
3. **Input validation** no runtime type safety

Sprint H1 addresses all three and will take the app from 6.5 → 7.8 in maturity. The full roadmap (H1–H3) delivers an **audit-grade ERP tool** at 8.5/10 within 7-10 days of focused work.

**Next Step:** Start Sprint H1 by creating `ledger-invariants.ts` and wrapping all KV writes.
