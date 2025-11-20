# MFRS & KPMG Guidance - Enhanced AI Analysis

## Overview

Ledger AI now provides **authoritative accounting guidance** with every transaction analysis, following:
- **Malaysian Financial Reporting Standards (MFRS)** - aligned with IFRS
- **KPMG Malaysia** accounting and disclosure guidelines
- **Malaysian regulatory context** (Companies Act 2016, LHDN, Bursa Malaysia)

## What's Included

Every AI-generated journal entry now includes:

### 1. **Specific MFRS References**
- Exact standard citations (e.g., "MFRS 9 para 5.1.1")
- Paragraph-level references where applicable
- Multiple standards when relevant

### 2. **Detailed Reasoning**
- Economic substance analysis
- Why specific accounts were chosen
- How MFRS principles apply to this transaction
- Malaysian regulatory considerations

### 3. **KPMG Disclosure Guidance**
- Required disclosures per KPMG Malaysia guidelines
- Note disclosure recommendations
- Materiality considerations
- Industry-specific guidance

### 4. **Confidence Scoring**
- Overall transaction confidence (0-100%)
- Line-by-line confidence scores
- Indication of judgment areas

## Malaysian Business Context

The AI understands Malaysian-specific scenarios including:

### Government Fees & Stamp Duties
- **LHDN stamp duties** - proper expense recognition per MFRS 101
- **Regulatory fees and licenses** - administrative expense treatment
- **Invoicing for reimbursement** - revenue vs. expense recovery analysis

### Revenue Recognition (MFRS 115)
- **Principal vs. Agent analysis** - critical for service businesses
- **Performance obligations** - when control transfers
- **Variable consideration** - discounts, rebates, incentives
- **Significant financing component** - payment terms > 12 months

### SST (Sales and Service Tax) - Malaysian Specific
- **Output SST on Sales/Services**: 
  - Collected from customers = Liability (SST Payable)
  - NOT part of revenue per MFRS 115 para 47-48
  - Dr: Trade Receivables (gross amount), Cr: Revenue (net), Cr: SST Payable
  
- **Input SST on Purchases - NOT RECOVERABLE**:
  - ❌ CRITICAL: SST paid CANNOT be recovered or offset (unlike former GST)
  - ✅ Include SST in cost of asset/expense per MFRS 116 para 16(b), MFRS 102 para 11
  - Dr: Asset/Expense (including SST), Cr: Cash/Payables
  - Royal Malaysian Customs SST Act 2018: Single-stage consumption tax, no input tax credit
  - Example: Purchase equipment RM10,000 + 10% SST RM1,000 = Dr: Equipment RM11,000
  
- **Why SST is Different**:
  - GST (abolished 2018): Multi-stage VAT, input tax recoverable via offset
  - SST (current): Single-stage tax, input tax is FINAL COST
  - MFRS treatment: Non-refundable purchase taxes become part of asset cost

### Financial Instruments (MFRS 9)
- **Trade receivables** - amortized cost measurement
- **Expected Credit Loss (ECL)** - mandatory simplified approach
- **Aging analysis requirements** - KPMG disclosure guidance
- **Loss allowance movements** - opening, additions, write-offs

### Common Malaysian Transactions
- **EPF & SOCSO contributions** - employee benefit expenses
- **SST (Sales & Service Tax)** - CRITICAL: Output SST collected from customers = liability (separate from revenue per MFRS 115). Input SST paid on purchases = NOT RECOVERABLE, include in asset/expense cost per MFRS 116 para 16(b) and MFRS 102 para 11. Unlike former GST, Malaysian SST is single-stage with no input tax credit mechanism.
- **Related party transactions** - MFRS 124 disclosures
- **Rental deposits** - financial asset treatment

## Example: Stamp Duty Collection Invoice

### User Input
```
Unicorn Sdn Bhd issued invoice RM150 to collect stamping fees paid to LHDN
```

### AI Analysis Output

**Overall Reasoning:**
"This transaction involves Unicorn Sdn Bhd recovering stamp duty costs paid on behalf of a client. Economic substance analysis: (1) Company paid RM150 stamp duty to LHDN, (2) Now issuing invoice to recover this cost from client. Treatment depends on business model: If there's a service element (facilitation/processing), recognize as revenue per MFRS 115. If pure reimbursement with no markup, consider netted presentation. Based on 'issued invoice' language, assuming service fee treatment is appropriate."

**Journal Entry:**

| Account | Debit | Credit | MFRS Ref | Reasoning |
|---------|-------|--------|----------|-----------|
| Trade Receivables | 150 | 0 | MFRS 9 para 5.1.1, 5.5.1-5.5.20 | Financial asset measured at amortized cost. Must apply ECL model - simplified approach for trade receivables means recognize lifetime ECL immediately using provision matrix. |
| Service Revenue | 0 | 150 | MFRS 115 para 31-38 | Revenue recognized when performance obligation satisfied (stamp duty processing service provided). Control transferred to customer when they receive benefit of the service. |

**KPMG Disclosure Guidance:**

**For Trade Receivables:**
- Disclose credit risk management policies
- Provide quantitative aging analysis
- Explain ECL methodology (provision matrix, historical loss rates, forward-looking adjustments)
- Show loss allowance movements
- Disclose concentration of credit risk

**For Service Revenue:**
- Disaggregate revenue by major service lines
- Disclose nature of services and performance obligations
- Explain timing of revenue recognition (point in time vs. over time)
- Address principal vs. agent considerations if applicable
- Include significant judgments in determining transaction price

## Example: Stamp Duty Payment

### User Input
```
Paid RM150 stamp duty to LHDN for property transfer documents
```

### AI Analysis Output

**Overall Reasoning:**
"Direct payment of stamp duty to government authority. This is an expense transaction with cash outflow. Stamp duty represents consumption of economic benefits (cash) to fulfill legal obligation. Per MFRS 101 para 99, expense recognized when decrease in future economic benefits occurs through decrease in asset. Non-recoverable cost relating to property transaction."

**Journal Entry:**

| Account | Debit | Credit | MFRS Ref | Reasoning |
|---------|-------|--------|----------|-----------|
| Stamp Duty Expense | 150 | 0 | MFRS 101 para 99, MFRS Framework para 4.49 | Expense recognized when economic benefits flow from entity. Stamp duty is administrative expense relating to transaction with government. |
| Cash and Bank | 0 | 150 | MFRS 107 | Cash outflow classified as operating activity in cash flow statement. |

**KPMG Disclosure Guidance:**

**For Stamp Duty Expense:**
- Disclose separately if material per MFRS 101 para 97-98
- Include in nature of expense analysis
- Consider classification as administrative expense
- If relating to asset acquisition (e.g., property), consider capitalizing as part of asset cost per MFRS 116

**For Cash Flows:**
- Classify in operating activities (unless relating to investing/financing activity)
- Show components of cash and cash equivalents
- Reconcile to statement of financial position

## Key MFRS Standards Reference

### MFRS 101 - Presentation of Financial Statements
- Overall presentation requirements
- Going concern assessment
- Consistency and comparability
- Materiality and aggregation

### MFRS 9 - Financial Instruments
- Classification: Amortized cost, FVOCI, FVTPL
- Expected Credit Loss (ECL) model - MANDATORY
- Simplified approach for trade receivables
- Business model and SPPI test

### MFRS 15 - Revenue from Contracts with Customers
- 5-step model for revenue recognition
- Identify contract and performance obligations
- Determine and allocate transaction price
- Recognize when control transfers
- Principal vs. agent considerations

### MFRS 107 - Cash Flow Statement
- Operating, investing, financing classification
- Components of cash and cash equivalents
- Reconciliation requirements

### MFRS 112 - Income Taxes
- Current and deferred tax
- Temporary differences
- Tax rate reconciliation
- Unutilized tax losses/credits

### MFRS 116 - Property, Plant & Equipment
- Cost model vs. revaluation model
- Depreciation methods and useful lives
- Subsequent expenditure
- Impairment testing

### MFRS 117 - Leases
- Right-of-use assets
- Lease liabilities at PV of payments
- Short-term and low-value exemptions
- Lessor accounting

### MFRS 137 - Provisions
- Present obligation from past event
- Probable outflow of resources
- Reliable estimate required
- Contingent liabilities

## Malaysian Regulatory Context

### Companies Act 2016
- Financial statements must give true and fair view
- Directors' report required
- Statutory declarations
- Audit requirements

### LHDN (Inland Revenue Board)
- Stamp duty on instruments
- Tax compliance requirements
- Form submission deadlines

### Bursa Malaysia (for listed entities)
- Additional disclosure requirements
- Quarterly reporting
- Material transactions
- Related party transactions

### SSM (Companies Commission)
- Annual return filing
- Financial statement submission
- Compliance monitoring

## How to Use This Guidance

1. **Enter Natural Language Transaction**
   - Describe in plain English
   - Include amounts, parties, context
   - System handles any format

2. **Review AI Analysis**
   - Check overall reasoning
   - Verify MFRS standards cited
   - Review line-by-line explanations

3. **Learn from Guidance**
   - Read KPMG disclosure notes
   - Understand accounting principles
   - Build accounting knowledge

4. **Adjust if Needed**
   - Edit accounts if necessary
   - Modify amounts
   - AI provides best suggestion

5. **Save with Confidence**
   - Full audit trail maintained
   - Standards compliance documented
   - Professional-grade records

## Benefits

✅ **Authoritative References** - Specific MFRS citations with paragraph numbers

✅ **Professional Guidance** - KPMG Malaysia disclosure recommendations

✅ **Educational** - Learn accounting principles with every transaction

✅ **Malaysian Context** - Understands local business and regulatory environment

✅ **Audit Trail** - Complete documentation of accounting treatment rationale

✅ **Confidence Scoring** - Know where professional judgment required

✅ **Flexible & Practical** - Handles unusual transactions while maintaining standards

## Future Enhancements

- Integration with MASB (Malaysian Accounting Standards Board) updates
- Industry-specific guidance (manufacturing, services, technology)
- Tax vs. accounting treatment comparisons
- Automated disclosure note generation
- SSM and Bursa Malaysia compliance checking

---

**Built for Malaysian accountants, by accounting professionals**

Following MFRS standards, KPMG guidelines, and Malaysian regulatory requirements.
