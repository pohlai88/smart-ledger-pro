# Planning Guide

A comprehensive accounting application that combines intelligent transaction processing with powerful account migration tools, designed to serve both accounting students learning principles and professionals managing chart of accounts restructuring. **Now hardened with production-grade validation, AI audit trails, and security controls.**

**Experience Qualities**:
1. **Intelligent** - The system proactively suggests entries and mappings with clear reasoning, teaching users while they work, with full audit trails for AI decisions
2. **Trustworthy** - Every action is validated at the invariant layer, auditable, and reversible, with transparent explanations of accounting principles and cryptographic data integrity
3. **Efficient** - Bulk operations, smart matching, and natural language processing minimize manual work while maintaining accuracy through real-time validation

**Complexity Level**: Complex Application (advanced functionality, accounts)
- This app requires sophisticated state management for multi-step workflows, validation engines, LLM integration for natural language processing, mapping algorithms with confidence scoring, audit trails, role-based permissions, and **ledger invariant enforcement with AI governance**.

## Essential Features

### First-Time User Onboarding with Guided Tutorial
- **Functionality**: Modern SaaS-style interactive onboarding with two modes: (1) **Interactive Tutorial** - A modal-based wizard with rich interactive content where users learn by doing and trying real examples (like Notion's onboarding). Each step presents educational content, interactive demos, and visual examples in a full-screen modal experience. (2) **Quick Tour** - A spotlight-based tour that highlights real UI elements with contextual tooltips positioned near each feature.
- **Purpose**: Reduces learning curve by teaching users through an immersive, hands-on experience where they can interact with examples before entering the actual interface, following modern best practices where users learn by doing
- **Trigger**: Automatically starts on first application load (500ms delay) with a welcome dialog offering two tutorial options; manually triggered anytime by clicking "How to Use" button in header
- **Progression**: 
  - Welcome dialog with choice between Interactive Tutorial (recommended) or Quick Tour
  - Interactive Tutorial: Welcome screen with feature overview → Try natural language entry with live demo → Understanding journal entries with examples → Chart of accounts explanation → Reports overview → Completion with quick start tips
  - Quick Tour: Spotlight-based tour highlighting tabs, input fields, and main interface sections with tooltips
  - Each step shows: Progress bar, step counter, previous/next navigation, skip option, and clickable step indicators
- **Success criteria**: Users complete tutorial or skip intentionally, tutorial state persists (doesn't repeat unless manually triggered), modal provides immersive learning experience, interactive demos work properly, the "How to Use" button successfully relaunches either mode, users can navigate between steps freely, and the experience feels polished and professional like Notion or Linear

### Chart of Accounts Management
- **Functionality**: Create, import (CSV/Excel), and organize hierarchical chart of accounts with support for multiple accounting standards (IFRS/GAAP/MFRS) with KPMG-recommended templates
- **Purpose**: Establishes the foundation for all accounting operations and ensures compliance with chosen standard using industry best practices
- **Trigger**: User clicks "Setup Chart of Accounts", "KPMG Recommended", or imports file
- **Progression**: Select standard (GAAP/IFRS/MFRS) → Review KPMG recommendations and framework comparison → Import template or manual entry → Validate structure → Assign account types → Save configuration → View organized chart
- **Success criteria**: All accounts have valid codes, types, and parent relationships; standards compliance rules applied; users understand framework trade-offs through KPMG guidance

### Natural Language Transaction Entry
- **Functionality**: Parse plain English descriptions from a single free-form textarea and generate double-entry journal entries using LLM with intelligent account identification. Uses unstructured data capture with contextual NLP parsing - no predefined columns or rigid formats. Now includes document import with OCR for receipts, invoices, and bank statements, plus bulk operations for managing multiple entries. **Enhanced with accounting period validation to prevent entries in closed periods. Ultra-flexible AI that handles ALL transaction types - government fees, stamp duties, regulatory charges, invoice collections, accruals, reimbursements, and any unique business scenario. Focus on substance over form. NOW WITH AUTHORITATIVE MFRS & KPMG GUIDANCE: Every transaction analysis includes specific MFRS paragraph references, KPMG Malaysia disclosure guidance, and detailed reasoning based on accounting standards.**
- **Purpose**: Maximizes flexibility and reduces cognitive load by allowing users to describe transactions naturally in a single textarea - AI extracts amounts, accounts, and context automatically. Makes accounting accessible and reduces errors by automating journal entry creation with AI-guided account selection. Period locking ensures financial integrity. **The AI is maximally flexible and practical - never rejecting valid business transactions. It understands Malaysian business context including LHDN fees, stamping duties, invoice collections for government charges, and supports ANY legitimate accounting transaction. Provides professional-grade accounting analysis with proper MFRS standard references and KPMG disclosure requirements.**
- **Trigger**: User types transaction description in a single natural language textarea (free-form input with maximum flexibility), uploads a document image/PDF, or selects multiple entries for bulk operations
- **Progression**: 
  - Manual Entry: Describe transaction in single textarea (natural language, any format) → Select date (mandatory with closed period check) → Optional reference → Click "AI Generate Journal Entry" → AI uses NLP to extract transaction type, amounts, accounts, and context → Generates suggested journal entry with debit/credit lines **WITH FULL MFRS REFERENCES AND KPMG GUIDANCE** → User reviews AI suggestion below (editable accounts and amounts) → **Each line shows: account details, MFRS standard citation (with paragraph numbers), reasoning based on accounting principles, KPMG disclosure guidance, confidence score** → Adjust if needed → Entry auto-saves when balanced → Appears in journal with full audit trail
  - Document Import: Upload receipt/invoice/statement → AI OCR extracts text and amounts → Analyzes transaction details → Suggests journal entry with MFRS references → User reviews with validated fields → Entry created automatically
  - Bulk Operations: Select multiple entries using checkboxes → Choose bulk delete or clear all → Confirm action → Entries removed with audit trail
- **Success criteria**: AI handles 95%+ of transaction types including highly unusual scenarios, single textarea accepts any format/description, NLP extracts relevant details even with missing information (can prompt for clarification), OCR extracts document data with 70%+ confidence, debits always equal credits, entries follow accounting principles but AI never rejects valid transactions, AI finds appropriate accounts even when perfect match doesn't exist, bulk operations process correctly, selection UI is intuitive, validation errors show specific guidance, closed periods prevent entry creation with clear error messages, **system successfully handles all Malaysian business scenarios: stamp duties, LHDN fees, invoice collections for government charges, reimbursements, accruals, intercompany transfers, and any other real-world transaction. EVERY suggested entry includes: (1) specific MFRS standard references with paragraph numbers, (2) detailed reasoning based on accounting framework principles, (3) KPMG Malaysia disclosure guidance, (4) confidence scoring for each line item. Users can view and learn from authoritative accounting guidance embedded in every AI suggestion.**

### Legacy Account Mapping Engine
- **Functionality**: Map old chart of accounts to new structure with AI-assisted matching, bulk operations, and simulation
- **Purpose**: Streamlines accounting system migrations and restructuring while maintaining historical accuracy
- **Trigger**: User initiates "Account Migration" workflow
- **Progression**: Upload old chart → AI suggests mappings with confidence scores → Review suggestions → Adjust mappings → Run simulation → Preview impact → Commit changes → Generate audit report
- **Success criteria**: All accounts mapped or explicitly marked unmapped, no duplicate mappings, full audit trail, simulation shows accurate preview

### Double-Entry Validation Engine
- **Functionality**: Real-time validation ensuring debits equal credits and entries follow accounting principles
- **Purpose**: Maintains ledger integrity and prevents posting errors
- **Trigger**: Automatic on every transaction entry or edit
- **Progression**: User completes entry → Validation runs → Checks balance/rules → Highlights errors → User corrects → Re-validates → Allows save when valid
- **Success criteria**: No unbalanced entries can be saved, clear error messages guide corrections

### Educational Overlay
- **Functionality**: Context-sensitive explanations of accounting principles and entry logic
- **Purpose**: Teaches students and helps non-accountants understand the "why" behind entries
- **Trigger**: Hover over entries, click info icons, or enable learning mode
- **Progression**: User encounters entry → Views explanation → Learns principle → Applies knowledge → Builds confidence
- **Success criteria**: Every suggested entry includes plain-English explanation, principles clearly stated

### Export & Reporting
- **Functionality**: Generate formatted reports and exports (CSV, PDF) of journals, ledgers, and mapping results
- **Purpose**: Enables sharing, archival, and integration with other systems
- **Trigger**: User clicks export button from any view
- **Progression**: Select export type → Choose format → Configure options → Generate file → Download
- **Success criteria**: Exports contain complete data, properly formatted, readable by standard tools

## Edge Case Handling
- **Unbalanced Transactions**: Block save, highlight discrepancy, suggest corrections with visual balance indicator and specific guidance on what to fix
- **Duplicate Account Codes**: Prevent creation, show warning, suggest alternative codes
- **Ambiguous NL Input**: AI uses contextual parsing to interpret flexibly with high confidence, presents reasoning, allows user adjustment if needed
- **Unstructured Data Capture**: NLP extracts transaction details from free-form input without predefined columns, handles missing information gracefully by prompting for clarification
- **Unusual Transactions**: AI handles creatively by understanding substance and finding closest appropriate accounts rather than rejecting
- **Orphaned Mappings**: Detect and flag accounts that map to deleted/invalid targets
- **Large File Imports**: Show progress indicator, process in chunks, validate incrementally
- **Circular Account Hierarchies**: Detect during setup, prevent creation, show dependency graph
- **Historical Transaction Updates**: Require explicit confirmation, show before/after comparison, create restore point
- **Missing Required Fields**: Real-time validation with clear error messages, visual indicators (red asterisk * on truly required fields only), field-level feedback explaining what's needed
- **Invalid Dates**: Warn for dates >1 year past/future, block invalid date formats, show helpful messages
- **Closed Accounting Periods**: Block transactions in closed/locked periods with prominent error messages explaining the issue and suggesting solutions
- **Missing Accounts**: Graceful error handling when no accounts exist, directing users to Chart of Accounts tab first with clear instructions
- **Zero or Missing Amounts**: AI can extract amounts from natural language description, prompts user if amount cannot be determined
- **Application Errors**: Enhanced error fallback page centered on screen with actionable troubleshooting steps, multiple recovery options, user-friendly explanations
- **Complex/Novel Transactions**: AI focuses on economic substance, never rejects legitimate transactions, finds best available accounts when perfect match doesn't exist

## Design Direction

The design should evoke confidence and clarity—professional but approachable, systematic yet intelligent. It should feel like working with a knowledgeable accounting mentor who explains the reasoning behind every action. The interface should balance detailed information with clean organization, using visual hierarchy to guide users through complex multi-step processes while making educational content feel integrated rather than intrusive.

## Color Selection

Triadic color scheme that communicates trust, intelligence, and accuracy through professional blues and greens with warm accent for highlights.

- **Primary Color**: Deep Professional Blue (oklch(0.45 0.15 250)) - Communicates trustworthiness, financial expertise, and stability
- **Secondary Colors**: 
  - Sage Green (oklch(0.65 0.08 150)) - Represents balance, growth, and the balancing nature of accounting
  - Slate Gray (oklch(0.55 0.02 250)) - Provides neutral grounding for data-heavy interfaces
- **Accent Color**: Amber Orange (oklch(0.70 0.15 60)) - Draws attention to suggestions, warnings, and educational content
- **Foreground/Background Pairings**:
  - Background (White oklch(0.99 0 0)): Dark Blue-Gray text (oklch(0.25 0.02 250)) - Ratio 12.5:1 ✓
  - Card (Light Blue-Gray oklch(0.97 0.01 250)): Dark Blue-Gray text (oklch(0.25 0.02 250)) - Ratio 11.8:1 ✓
  - Primary (Deep Blue oklch(0.45 0.15 250)): White text (oklch(0.99 0 0)) - Ratio 8.2:1 ✓
  - Secondary (Sage Green oklch(0.65 0.08 150)): Dark text (oklch(0.25 0.02 250)) - Ratio 4.8:1 ✓
  - Accent (Amber oklch(0.70 0.15 60)): Dark text (oklch(0.25 0.02 250)) - Ratio 5.2:1 ✓
  - Muted (Light Gray oklch(0.95 0 0)): Medium Gray text (oklch(0.50 0.01 250)) - Ratio 6.1:1 ✓

## Font Selection

Typography should convey precision and professionalism while remaining highly readable for extended data entry and review sessions—using a modern sans-serif for UI and a monospace for financial data.

- **Typographic Hierarchy**:
  - H1 (Page Title): Inter SemiBold 32px / 1.2 line-height / -0.02em letter-spacing
  - H2 (Section Header): Inter SemiBold 24px / 1.3 line-height / -0.01em letter-spacing
  - H3 (Card Title): Inter Medium 18px / 1.4 line-height / normal letter-spacing
  - Body (Main Content): Inter Regular 15px / 1.6 line-height / normal letter-spacing
  - Small (Labels/Meta): Inter Regular 13px / 1.5 line-height / normal letter-spacing
  - Financial Data: JetBrains Mono Regular 14px / 1.5 line-height / tabular-nums
  - Code/Account Numbers: JetBrains Mono Medium 13px / 1.4 line-height / tabular-nums

## Animations

Animations should reinforce the systematic, step-by-step nature of accounting workflows—smooth transitions between states that mirror the logical progression of financial operations, with subtle emphasis on validation states (success/error) that feel precise rather than playful.

- **Purposeful Meaning**: Transitions between workflow steps slide horizontally to reinforce forward progress; balance calculations animate to emphasize the fundamental equation; confidence scores count up to highlight AI analysis
- **Hierarchy of Movement**: Primary attention on validation feedback (balance checks, mapping suggestions); secondary movement for panel transitions and data loading; minimal ambient motion to maintain professional atmosphere

## Component Selection

- **Components**: 
  - **Tabs**: Navigate between Transactions, Chart of Accounts, Mapping, Reports sections
  - **Card**: Contain each journal entry, account details, mapping row with subtle shadows
  - **Input/Textarea**: Transaction description entry, account names, amounts with validation states
  - **Table**: Display journal entries, account listings, mapping results with sortable columns
  - **Dialog**: Confirmation prompts for commits, detailed explanations, import wizards
  - **Select**: Choose accounting standards, account types, export formats
  - **Badge**: Show account types (Asset/Liability/etc.), confidence scores, validation status
  - **Button**: Primary for "Create Entry", "Commit Mapping"; secondary for "Cancel", "Export"
  - **Alert**: Display validation errors, balance warnings, educational tips with appropriate severity
  - **Progress**: Show file upload, bulk processing, simulation calculation status
  - **Separator**: Divide debit/credit sections, separate workflow steps
  - **Tooltip**: Provide quick accounting principle explanations on hover
  - **ScrollArea**: Handle long account lists, transaction history
  - **Accordion**: Organize hierarchical chart of accounts, expandable account details

- **Customizations**: 
  - Custom split-pane component showing debit/credit sides with balance indicator
  - Confidence score meter with color gradient (red→yellow→green)
  - Before/after comparison view for mapping simulation
  - Interactive balance scale visual that tips when unbalanced

- **States**: 
  - Buttons: Default solid, hover with subtle lift, active pressed, disabled grayed, loading with spinner
  - Inputs: Default bordered, focus with ring and subtle glow, error with red accent, success with green check, disabled with muted background
  - Entries: Draft (gray), Valid (green border), Invalid (red border), Posted (locked with checkmark)

- **Icon Selection**: 
  - @phosphor-icons/react: Plus (add entry), UploadSimple (import), MagnifyingGlass (search), ArrowsLeftRight (mapping), Scales (balance), GraduationCap (education), FileArrowDown (export), CheckCircle (valid), Warning (error), Info (explanation), CaretRight (expand), Table (chart of accounts), Calculator (entry), ClockCounterClockwise (history)

- **Spacing**: 
  - Section padding: p-6 (24px)
  - Card padding: p-4 (16px)
  - Gap between elements: gap-4 (16px)
  - Gap within forms: gap-3 (12px)
  - Tight groupings: gap-2 (8px)
  - Button padding: px-4 py-2

- **Mobile**: 
  - Tabs convert to drawer navigation
  - Split debit/credit view stacks vertically
  - Tables show condensed card view with expandable rows
  - Multi-step wizards use full-screen modals
  - Charts of accounts show flat list with breadcrumbs for hierarchy
  - Two-column layouts stack to single column
  - Import/export accessed through bottom sheet
