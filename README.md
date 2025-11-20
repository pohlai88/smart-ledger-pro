# Ledger AI - Intelligent Accounting System

> A comprehensive accounting application that combines intelligent transaction processing with powerful account management tools, designed for both accounting students learning principles and professionals managing financial operations.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## 🌟 Overview

Ledger AI is a modern, AI-powered double-entry accounting system that makes financial record-keeping accessible, accurate, and educational. Built with production-grade validation, comprehensive audit trails, and intelligent automation, it serves as both a learning platform and a professional accounting tool.

**🆕 NOW WITH AUTHORITATIVE MFRS & KPMG GUIDANCE:** Every AI-generated transaction includes specific Malaysian Financial Reporting Standards (MFRS) references with paragraph citations, KPMG Malaysia disclosure guidance, detailed reasoning based on accounting principles, and confidence scoring. Perfect for Malaysian businesses and accounting professionals who need standards-compliant record-keeping.

**New users are automatically greeted with an interactive guided tour** that highlights key features with spotlight effects and step-by-step instructions. The tour can be replayed anytime using the "How to Use" button in the header.

## ✨ Key Features

### 🎓 Interactive Onboarding Tour
**First-time users get a guided walkthrough of all major features:**
- **Automatic Launch**: Tour starts automatically on first visit (with skip option)
- **Spotlight Highlighting**: Key UI elements are highlighted with animated cursor pointers
- **Step-by-Step Guidance**: Clear explanations of transactions, accounts, document upload, and reports
- **Replay Anytime**: Click "How to Use" button to restart the tour whenever needed
- **Progress Tracking**: Visual progress indicator shows tour completion status
- **Smart Persistence**: Tour completion state is saved to avoid repetition

### 📊 Chart of Accounts Management
- **Multi-Standard Support**: Full support for IFRS, GAAP, and MFRS accounting standards
- **KPMG Templates**: Pre-configured recommended templates based on industry best practices
- **Hierarchical Organization**: Build complex account structures with parent-child relationships
- **Import/Export**: Bulk import accounts via CSV/Excel and export for integration
- **Real-time Validation**: Ensures account codes, types, and structures comply with chosen standard

### 📝 Natural Language Transaction Entry with MFRS & KPMG Guidance
Transform plain English descriptions into professional double-entry journal entries **with authoritative accounting references**:

```
"Unicorn Sdn Bhd issued invoice RM150 to collect stamping fees paid to LHDN"
→ Auto-generates with full MFRS analysis:
   DR: Trade Receivables RM150
   CR: Service Revenue RM150
   
   ✓ MFRS 9 para 5.1.1 - Financial asset measured at amortized cost
   ✓ MFRS 115 para 31 - Revenue recognized when performance obligation satisfied
   ✓ KPMG Guidance: Disclose credit risk, aging analysis, ECL methodology
   ✓ Confidence: 95%
```

**Features:**
- AI-powered transaction parsing using advanced LLM technology
- **Specific MFRS standard references** with paragraph citations
- **KPMG Malaysia disclosure guidance** for every transaction
- **Detailed accounting reasoning** explaining why each account was chosen
- **Malaysian business context** awareness (LHDN, stamp duties, EPF, SOCSO, etc.)
- Intelligent account identification and matching
- Automatic debit/credit entry generation with **confidence scoring**
- Educational explanations showing economic substance analysis
- Real-time balance validation (debits must equal credits)
- Auto-save functionality when entries are balanced
- **Professional-grade accounting compliance** built into every suggestion

See [MFRS_KPMG_GUIDANCE.md](./MFRS_KPMG_GUIDANCE.md) for comprehensive documentation.

### 📄 Document Import with OCR
Upload receipts, invoices, and bank statements to automatically extract transaction data:

**Supported Documents:**
- Receipts (PNG, JPG, PDF)
- Invoices
- Bank statements
- Purchase orders

**How it works:**
1. Upload document image or PDF
2. AI OCR extracts text, amounts, dates, and vendors
3. Analyzes transaction details and context
4. Suggests appropriate journal entries
5. Review and approve with one click

### 📦 Bulk Operations
Efficiently manage multiple entries at once:

- **Bulk Selection**: Use checkboxes to select multiple journal entries
- **Bulk Delete**: Remove multiple entries with confirmation
- **Clear All**: Reset entire journal with safety confirmation
- **Audit Trail**: All bulk operations are logged for compliance

### 🔄 Account Mapping Engine
Streamline chart of accounts migrations and restructuring:

- **AI-Assisted Matching**: Intelligent suggestions with confidence scores
- **Bulk Mapping Operations**: Map multiple accounts simultaneously
- **Simulation Mode**: Preview impact before committing changes
- **Audit Reports**: Full trail of all mapping decisions
- **Unmapped Detection**: Automatically identifies unmapped accounts

### ✅ Double-Entry Validation
Production-grade validation ensures ledger integrity:

- **Balance Enforcement**: Debits must equal credits (enforced at invariant layer)
- **Account Type Rules**: Validates proper use of asset, liability, equity, revenue, and expense accounts
- **Real-time Feedback**: Instant error highlighting with clear guidance
- **Prevent Invalid Entries**: Cannot save unbalanced or incorrect entries
- **Cryptographic Integrity**: Data integrity checks for tamper detection

### 📈 Reports & Analytics
Generate comprehensive financial reports:

- **General Ledger**: Complete transaction history by account
- **Trial Balance**: Verify balanced books
- **Account Activity**: Detailed transaction listing
- **Mapping Reports**: Migration audit trails
- **Export Options**: CSV, PDF formats for external use

### 🎓 Educational Overlay with Professional Standards
Learn accounting principles while you work - now with authoritative references:

- **MFRS Standards References**: Every transaction shows applicable Malaysian Financial Reporting Standards with specific paragraph citations
- **KPMG Disclosure Guidance**: Professional-grade disclosure recommendations following KPMG Malaysia guidelines
- **Economic Substance Analysis**: Understand the true business reality behind each transaction
- **Context-sensitive Explanations**: Detailed reasoning showing how accounting principles apply
- **Accounting Principles**: Clear explanations of debits, credits, and journal entry rules
- **AI Reasoning with Confidence**: Understand how the AI makes suggestions with transparency scoring
- **Malaysian Business Context**: Specialized guidance for LHDN fees, stamp duties, EPF, SOCSO, SST, and local regulations
- **Learning Mode**: Optional detailed educational content for students and professionals

See [MFRS_KPMG_GUIDANCE.md](./MFRS_KPMG_GUIDANCE.md) for complete documentation of standards coverage.

### 🔒 Security & Audit
Enterprise-grade security and compliance features:

- **AI Audit Logs**: Every AI decision is logged with reasoning
- **Timestamp Integrity**: Cryptographic hashing of entries
- **User Tracking**: Records who created each entry
- **Validation Layer**: KPMG-aligned accounting rules enforcement
- **Data Persistence**: Secure local storage with optional cloud sync

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- JavaScript enabled
- No installation required - runs entirely in browser

### Quick Start

1. **Set Up Your Chart of Accounts**
   - Navigate to "Chart of Accounts" tab
   - Choose your accounting standard (IFRS/GAAP/MFRS)
   - Import KPMG recommended template or create custom accounts
   - Organize accounts with codes and hierarchies

2. **Create Your First Transaction**
   - Go to "Transactions" tab
   - Type a description in plain English (e.g., "Sold product for $500 cash")
   - Review AI-suggested journal entry
   - Adjust if needed and save

3. **Import Documents (Optional)**
   - Click "Import Document" in Transactions tab
   - Upload receipt or invoice image
   - Review extracted data
   - Approve suggested entry

4. **View Reports**
   - Navigate to "Reports" tab
   - Generate trial balance, general ledger, or account activity
   - Export to CSV/PDF as needed

## 📚 User Guide

### Creating Accounts

**Manual Entry:**
1. Click "Add Account" in Chart of Accounts
2. Enter account code (e.g., 1000)
3. Enter account name (e.g., "Cash")
4. Select account type (Asset/Liability/Equity/Revenue/Expense)
5. Choose category (e.g., "Current Asset")
6. Save

**Import from File:**
1. Prepare CSV with columns: code, name, type, category
2. Click "Import Accounts"
3. Select file
4. Review and confirm

### Recording Transactions

**Natural Language Entry:**
```
"Received $5000 cash from customer John Doe for invoice #123"
"Paid $2000 to supplier ABC Company via bank transfer"
"Purchased office supplies for $150 with company credit card"
```

**Manual Entry:**
1. Click "New Entry" or use the transaction form
2. Add description and date
3. Add journal lines:
   - Select account
   - Enter amount in debit or credit column
4. System validates balance automatically
5. Save when balanced

**Document Upload:**
1. Click "Import Document"
2. Drag & drop or select file
3. Wait for OCR processing
4. Review extracted data
5. Adjust if needed
6. Save entry

### Bulk Operations

**Deleting Multiple Entries:**
1. Select entries using checkboxes
2. Click "Delete Selected" button
3. Confirm action
4. Entries removed with audit log

**Clearing All Data:**
1. Click "Clear All" button (in transactions view)
2. Read warning message
3. Confirm deletion
4. All journal entries removed (accounts preserved)

### Account Mapping

**For System Migrations:**
1. Navigate to "Account Mapping" tab
2. Import or enter old chart of accounts
3. AI suggests mappings to current accounts
4. Review confidence scores
5. Adjust mappings as needed
6. Run simulation to preview impact
7. Commit changes
8. Generate audit report

### Generating Reports

1. Go to "Reports" tab
2. Select report type:
   - **Trial Balance**: Summary of all accounts with balances
   - **General Ledger**: Complete transaction history
   - **Account Activity**: Transactions for specific account
3. Choose date range
4. Click "Generate"
5. Export to CSV or PDF

## 🏗️ Architecture

### Technology Stack
- **Frontend**: React 19 + TypeScript
- **Styling**: Tailwind CSS v4 + shadcn/ui components
- **State Management**: React Hooks + useKV (persistent storage)
- **AI/LLM**: Integrated with GPT-4o for natural language processing
- **Validation**: Custom invariant layer for accounting rules
- **Icons**: Phosphor Icons

### Data Models

**Account**
```typescript
{
  id: string
  code: string           // e.g., "1000"
  name: string           // e.g., "Cash"
  type: AccountType      // Asset, Liability, Equity, Revenue, Expense
  category: string       // Current Asset, etc.
  standard: string       // IFRS, GAAP, MFRS
  parentId?: string      // For hierarchical structures
  isActive: boolean
}
```

**Journal Entry**
```typescript
{
  id: string
  date: string
  description: string
  reference?: string
  lines: JournalLine[]
  status: 'draft' | 'posted' | 'invalid'
  createdAt: string
  createdBy?: string
}
```

**Journal Line**
```typescript
{
  id: string
  accountId: string
  accountCode: string
  accountName: string
  debit: number
  credit: number
  description?: string
}
```

### Validation Rules

The system enforces these accounting principles:

1. **Balance Rule**: Total debits must equal total credits in every entry
2. **Non-negative Amounts**: Debit and credit amounts cannot be negative
3. **Minimum Lines**: Each entry must have at least 2 lines (debit and credit)
4. **Account Types**: Each account must have a valid type
5. **Active Accounts**: Can only use active accounts in entries
6. **Date Validity**: Transaction dates must be valid
7. **Account Code Uniqueness**: No duplicate account codes allowed

## 🎯 Use Cases

### For Students
- Learn double-entry bookkeeping with AI guidance
- Practice with real-world transaction examples
- Understand why entries are structured a certain way
- See immediate validation feedback
- Build confidence with educational explanations

### For Professionals
- Quick transaction entry with natural language
- Bulk import from bank statements and receipts
- Migrate between chart of accounts structures
- Generate compliance-ready reports
- Maintain audit trails for all changes

### For Small Businesses
- Simple bookkeeping without expensive software
- No accounting degree required
- Import receipts via phone camera
- Export data for tax preparation
- Maintain clean financial records

## 🔐 Data & Privacy

- **Local Storage**: All data stored in your browser
- **No Server**: Runs entirely client-side
- **No Tracking**: No analytics or user tracking
- **Export Anytime**: Full data export available
- **Portable**: Works offline after initial load

## 🛠️ Advanced Features

### AI Audit Logs
Every AI decision is logged with:
- Timestamp
- Action type (transaction parse, account mapping, etc.)
- Input provided
- Output generated
- Confidence score
- User acceptance (approved/rejected/modified)

Access logs in developer console or export for compliance.

### Custom Account Templates
Create and save your own chart of accounts templates:
1. Build your ideal structure
2. Export as CSV
3. Reuse across projects or share with team

### Keyboard Shortcuts
- `Ctrl/Cmd + N`: New transaction
- `Ctrl/Cmd + S`: Save current entry
- `Ctrl/Cmd + E`: Export current view
- `Tab`: Navigate between fields
- `Enter`: Submit form

## 📊 Sample Workflows

### Recording a Sales Transaction
```
1. Type: "Sold goods worth $1,500 to customer, received cash"
2. AI generates:
   DR: Cash (Asset) $1,500
   CR: Sales Revenue (Revenue) $1,500
3. Review and save
```

### Recording an Expense
```
1. Upload receipt image
2. OCR extracts: "Office Depot - $87.50 - Office Supplies"
3. AI generates:
   DR: Office Supplies Expense (Expense) $87.50
   CR: Cash (Asset) $87.50
4. Approve and post
```

### Month-End Close
```
1. Review all entries for the month
2. Generate trial balance
3. Verify debits = credits
4. Export general ledger for records
5. Generate monthly reports
```

## 🤝 Contributing

This is an open-source project. Contributions welcome!

### Areas for Contribution
- Additional accounting standard templates
- Enhanced OCR accuracy
- More report types
- Multi-currency support
- Tax calculation features
- Integration with banking APIs

## 📄 License

MIT License - Copyright (c) GitHub, Inc.

See LICENSE file for details.

## 🆘 Support & Resources

### Documentation
- [PRD.md](./PRD.md) - Product requirements and design specifications
- [MFRS_KPMG_GUIDANCE.md](./MFRS_KPMG_GUIDANCE.md) - **NEW:** Comprehensive guide to MFRS standards and KPMG disclosure guidance
- [ONBOARDING_GUIDE.md](./ONBOARDING_GUIDE.md) - Detailed guide for the interactive tour system
- [SECURITY.md](./SECURITY.md) - Security policies and practices
- [CODE_AUDIT_HARDENING.md](./CODE_AUDIT_HARDENING.md) - Security audit details

### Getting Help
- Review inline help and tooltips in the application
- Check educational overlays for accounting principle explanations
- Examine AI audit logs to understand suggestions

### Known Limitations
- Designed for small to medium transaction volumes
- Single-user (no multi-user collaboration)
- Browser-based storage (recommend regular exports)
- English language only for natural language processing
- Basic reporting (not full ERP functionality)

## 🎓 Learning Resources

### Accounting Basics
The app teaches these core concepts:
- **Double-Entry Bookkeeping**: Every transaction affects at least two accounts
- **Debits & Credits**: Asset/Expense increases are debits; Liability/Revenue increases are credits
- **Chart of Accounts**: Organized list of all accounts used by a business
- **Journal Entries**: Individual records of business transactions
- **Trial Balance**: Verification that debits equal credits

### Accounting Equation
```
Assets = Liabilities + Equity
```

### Journal Entry Rules
```
Assets     → Debit increases, Credit decreases
Liabilities → Credit increases, Debit decreases
Equity     → Credit increases, Debit decreases
Revenue    → Credit increases, Debit decreases
Expenses   → Debit increases, Credit decreases
```

## 🚀 Roadmap

Future enhancements planned:
- [ ] Multi-currency support
- [ ] Bank account reconciliation
- [ ] Automated recurring entries
- [ ] Financial statement generation (Balance Sheet, Income Statement, Cash Flow)
- [ ] Budget vs. actual comparison
- [ ] Multi-company support
- [ ] Cloud sync option
- [ ] Mobile app version
- [ ] API integrations (QuickBooks, Xero)
- [ ] Tax calculation and reporting

## 📞 Contact

Created as part of the Spark platform by GitHub.

---

**Start managing your accounting intelligently today! 🎯**
