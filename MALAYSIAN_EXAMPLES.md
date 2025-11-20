# Malaysian Transaction Examples - MFRS & KPMG Guidance

Quick reference guide for common Malaysian business transactions with proper MFRS treatment and KPMG disclosure guidance.

---

## 1. Stamp Duty - Payment to LHDN

### Scenario
Company pays RM150 stamp duty to LHDN for property transfer documents.

### Natural Language Input
```
Paid RM150 stamp duty to LHDN for property transfer
```

### Journal Entry
| Account | Debit | Credit |
|---------|-------|--------|
| Stamp Duty Expense | 150 | - |
| Cash and Bank | - | 150 |

### MFRS References
**Stamp Duty Expense:**
- **MFRS 101 para 99**: Expenses recognized when decrease in future economic benefits occurs through decrease in asset
- **MFRS Framework para 4.49**: Expenses encompass losses and expenses arising in ordinary course
- **Reasoning**: Stamp duty represents consumption of economic benefits (cash outflow) to government. Non-recoverable cost relating to specific transaction. If relating to asset acquisition (e.g., property), consider capitalizing as part of acquisition cost per MFRS 116.

**Cash and Bank:**
- **MFRS 107**: Cash flows from operating activities (unless relating to asset acquisition, then investing activity)

### KPMG Disclosure Guidance
- Disclose stamp duties separately if material (MFRS 101 para 97-98)
- Include in nature of expense analysis per MFRS 101 para 99-105
- Classify as administrative expense in P&L presentation
- For significant asset acquisitions, disclose stamp duty as part of acquisition costs in notes
- Consider separate line item if stamp duties exceed materiality threshold

---

## 2. Stamp Duty - Invoice to Collect/Reimburse

### Scenario
Company issues invoice to client to collect RM150 for stamping fees already paid to LHDN on client's behalf.

### Natural Language Input
```
Unicorn Sdn Bhd issued invoice RM150 to collect stamping fees paid to LHDN
```

### Journal Entry
| Account | Debit | Credit |
|---------|-------|--------|
| Trade Receivables | 150 | - |
| Service Revenue | - | 150 |

### MFRS References
**Trade Receivables:**
- **MFRS 9 para 5.1.1**: Financial assets measured at amortized cost when held to collect contractual cash flows and SPPI test passed
- **MFRS 9 para 5.5.1-5.5.20**: MANDATORY expected credit loss (ECL) model applies
- **Simplified approach**: For trade receivables without significant financing component, recognize lifetime ECL immediately
- **Reasoning**: Represents contractual right to receive cash. Must assess expected credit losses using provision matrix based on historical loss rates adjusted for forward-looking information.

**Service Revenue:**
- **MFRS 115 para 31**: Revenue recognized when performance obligation satisfied
- **MFRS 115 para B34-B38**: Principal vs. agent consideration - if entity controls service before transfer AND adds distinct value → Principal → Gross revenue
- **Reasoning**: If company provides facilitation/processing service with stamp duty filing, recognize as revenue. If pure reimbursement with no markup/service, consider netted presentation against expense instead.

### KPMG Disclosure Guidance
**For Trade Receivables:**
- Disclose credit risk management policies and procedures
- Provide quantitative aging analysis of receivables
- Explain ECL calculation methodology (provision matrix approach, historical loss rates, forward-looking adjustments)
- Show movements in loss allowance (opening balance, additions, write-offs, recoveries, closing balance)
- Disclose write-off policy
- Identify concentration of credit risk by industry/geography/customer

**For Service Revenue:**
- Disaggregate revenue by major service lines (e.g., processing fees, collection services)
- Disclose nature of services and performance obligations
- Explain timing of revenue recognition (point in time vs. over time)
- Address principal vs. agent considerations if applicable
- Include significant judgments in determining transaction price
- Disclose typical payment terms

### Alternative Treatment - Pure Reimbursement
If NO service element exists (pure pass-through):
```
DR: Trade Receivables 150
CR: Stamp Duty Expense 150 (offset previously recorded expense)
```
**Note**: This netted presentation is appropriate only if no distinct service was provided.

---

## 3. EPF & SOCSO Contributions

### Scenario
Monthly employer contributions: EPF RM800, SOCSO RM60.

### Natural Language Input
```
Paid EPF RM800 and SOCSO RM60 for January 2024
```

### Journal Entry
| Account | Debit | Credit |
|---------|-------|--------|
| Staff Costs (EPF) | 800 | - |
| Staff Costs (SOCSO) | 60 | - |
| Cash and Bank | - | 860 |

### MFRS References
**Staff Costs:**
- **MFRS 119 para 8**: Short-term employee benefits recognized when services rendered
- **MFRS 101 para 99**: Expense recognized when economic benefits flow from entity
- **Reasoning**: EPF and SOCSO are statutory employee benefits. Recognized as expense when employer obligation arises from employee service during the period.

### KPMG Disclosure Guidance
- Disclose total employee benefit expenses per MFRS 119 para 53
- Separate key management personnel compensation per MFRS 124
- Consider disaggregating by: salaries, EPF, SOCSO, other benefits
- Disclose average number of employees if material

---

## 4. SST Collection and Payment

### Scenario
Sold services RM10,000 with 6% SST RM600. Total invoice RM10,600.

### Natural Language Input
```
Invoiced customer RM10,600 including 6% SST on services worth RM10,000
```

### Journal Entry - At Invoice (Output SST)
| Account | Debit | Credit |
|---------|-------|--------|
| Trade Receivables | 10,600 | - |
| Service Revenue | - | 10,000 |
| SST Payable | - | 600 |

### Journal Entry - When Paid to Customs
| Account | Debit | Credit |
|---------|-------|--------|
| SST Payable | 600 | - |
| Cash and Bank | - | 600 |

### CRITICAL: SST on Purchases (Input Tax) - NOT RECOVERABLE IN MALAYSIA

**Unlike GST, SST paid on purchases CANNOT be offset or recovered.**

#### Scenario: Purchase with SST
Company purchases office equipment RM5,000 with 10% SST RM500. Total paid RM5,500.

#### Journal Entry - Purchase with SST
| Account | Debit | Credit |
|---------|-------|--------|
| Office Equipment (Asset) | 5,500 | - |
| Cash and Bank | - | 5,500 |

**OR** if expensed immediately:
| Account | Debit | Credit |
|---------|-------|--------|
| Office Supplies Expense | 5,500 | - |
| Cash and Bank | - | 5,500 |

**REASONING**: SST paid on purchases becomes PART OF THE COST per MFRS 116 para 16(b) and MFRS 102 para 11. Do NOT create "SST Receivable" or attempt to offset against SST Payable. Malaysian SST is a single-stage tax - no input tax credit mechanism exists.

### MFRS References
**SST Payable (Output Tax):**
- **MFRS 137 para 14**: Liability recognized when present obligation exists, probable outflow, and reliable estimate
- **MFRS Framework para 4.46**: Liability is present obligation to transfer economic resource
- **Reasoning**: SST collected from customer creates statutory obligation to remit to Royal Malaysian Customs. Liability extinguished when payment made.

**Service Revenue:**
- **MFRS 115 para 47-48**: Transaction price excludes amounts collected on behalf of third parties (taxes)
- **Reasoning**: SST is NOT revenue of the entity - it's collected as agent for government. Recognize at net amount.

**SST on Purchases (Input Tax):**
- **MFRS 116 para 16(b)**: Cost of PPE includes "import duties and non-refundable purchase taxes"
- **MFRS 102 para 11**: Cost of inventories includes "purchase price...and other costs...less...purchase discounts, rebates and other similar items"
- **Royal Malaysian Customs SST Act 2018**: SST is a single-stage consumption tax. No input tax credit mechanism (unlike GST). SST paid is FINAL COST.
- **Reasoning**: Since SST paid CANNOT be recovered or offset, it forms part of asset/expense cost per MFRS principles. This differs fundamentally from previous GST system where input tax was recoverable.

### KPMG Disclosure Guidance
**For Output SST (Sales):**
- Disclose revenue net of SST per MFRS 115 para 47-48
- Show SST payable separately in current liabilities
- Disclose accounting policy for taxes collected on behalf of third parties
- If material balances exist, disclose payment terms and any provisions for disputes

**For Input SST (Purchases):**
- Disclose accounting policy: "SST paid on purchases is included in the cost of assets or expenses as it is non-recoverable per Malaysian SST legislation"
- For material purchases, consider noting SST impact on cost of inventories/PPE in accounting policy note
- No separate asset or receivable should be shown for SST paid

### Key Differences: SST vs GST (Historical)
| Aspect | SST (Current) | GST (Historical - Abolished) |
|--------|---------------|------------------------------|
| **Input Tax Recovery** | ❌ NOT recoverable | ✅ Recoverable via offset |
| **Accounting Treatment** | Part of asset/expense cost | Separate "Input Tax Receivable" |
| **Tax Type** | Single-stage consumption tax | Multi-stage value-added tax |
| **Rates** | 10% (goods), 6% (services) | 6% standard rate |
| **MFRS Impact** | Include in cost (MFRS 116, 102) | Net presentation possible |

---

## 5. Professional Fees (Audit, Tax, Legal)

### Scenario
Paid audit fees RM15,000 to KPMG PLT for annual audit.

### Natural Language Input
```
Paid RM15,000 audit fees to KPMG PLT
```

### Journal Entry
| Account | Debit | Credit |
|---------|-------|--------|
| Professional Fees - Audit | 15,000 | - |
| Cash and Bank | - | 15,000 |

### MFRS References
**Professional Fees:**
- **MFRS 101 para 99**: Expense recognized when services received
- **MFRS 124**: Related party disclosure if auditor has related party relationship
- **Reasoning**: Audit services consumed during period. Recognize as administrative expense when service rendered.

### KPMG Disclosure Guidance
- **MANDATORY per Companies Act 2016**: Disclose auditor's remuneration separately in notes
- Breakdown by: audit fees, tax services, other services
- Disclose name of audit firm
- If related party, disclose per MFRS 124 requirements
- Consider disclosure of non-audit services to demonstrate independence

---

## 6. Accrued LHDN Penalties/Interest

### Scenario
Accrued RM500 late payment penalty from LHDN for late tax filing.

### Natural Language Input
```
Accrued RM500 penalty from LHDN for late tax payment
```

### Journal Entry
| Account | Debit | Credit |
|---------|-------|--------|
| Penalties and Fines | 500 | - |
| LHDN Penalties Payable | - | 500 |

### MFRS References
**Penalties Payable:**
- **MFRS 137 para 14**: Provision/liability when present obligation, probable outflow, reliable estimate
- **MFRS 112 para 79**: Tax penalties disclosed separately from income tax expense
- **Reasoning**: Penalty creates statutory obligation to LHDN. Recognize when assessment received or when entity determines liability is probable.

**Penalties Expense:**
- **MFRS 112 para 79**: Penalties not part of income tax expense - present separately
- **MFRS 101 para 97**: Separate material items by nature
- **Reasoning**: Non-deductible for tax purposes. Not operating expense - classify as other expense or separately disclosed item.

### KPMG Disclosure Guidance
- Disclose penalties separately from normal expenses per MFRS 101 para 97
- Not tax-deductible - consider disclosure in tax reconciliation per MFRS 112
- Explain nature of penalty and circumstances leading to it
- If material or recurring, consider disclosing policies to prevent future occurrences
- Show separately from income tax expense per MFRS 112 para 79

---

## 7. Fixed Deposits with Banks

### Scenario
Placed RM100,000 in 12-month fixed deposit earning 3% p.a.

### Natural Language Input
```
Placed RM100,000 in 12-month fixed deposit with Maybank at 3% interest
```

### Journal Entry - Placement
| Account | Debit | Credit |
|---------|-------|--------|
| Fixed Deposits | 100,000 | - |
| Cash and Bank | - | 100,000 |

### Journal Entry - Accrued Interest (monthly)
| Account | Debit | Credit |
|---------|-------|--------|
| Interest Receivable | 250 | - |
| Interest Income | - | 250 |

### MFRS References
**Fixed Deposits:**
- **MFRS 9 para 4.1.2**: Financial asset measured at amortized cost
- **MFRS 107**: Cash equivalent if maturity ≤ 3 months; otherwise separate classification
- **Reasoning**: If maturity > 3 months, NOT cash equivalent. Classify as current or non-current based on maturity date. Apply ECL model but usually negligible for deposits with licensed banks.

**Interest Income:**
- **MFRS 9 para 5.4.1**: Interest income using effective interest method
- **MFRS 101 para 82(a)**: Present interest income separately
- **Reasoning**: Recognize over time as earned. Accrual basis per MFRS Framework.

### KPMG Disclosure Guidance
- Disclose fixed deposits separately from cash per MFRS 107
- State maturity dates and interest rates
- Disclose any restrictions on use (e.g., pledged as security)
- Credit risk assessment (usually low for licensed banks)
- Reconcile between cash and cash equivalents vs. fixed deposits

---

## Key Malaysian Standards Summary

| Standard | Focus | Common Applications |
|----------|-------|---------------------|
| **MFRS 9** | Financial Instruments | Receivables, payables, investments, ECL |
| **MFRS 15** | Revenue | Sales, services, principal vs. agent |
| **MFRS 101** | Presentation | Overall FS presentation, materiality |
| **MFRS 107** | Cash Flows | Cash classification, operating/investing/financing |
| **MFRS 112** | Income Taxes | Current tax, deferred tax, disclosures |
| **MFRS 116** | PPE | Fixed assets, depreciation |
| **MFRS 117** | Leases | Right-of-use assets, lease liabilities |
| **MFRS 119** | Employee Benefits | Salaries, EPF, SOCSO, pensions |
| **MFRS 124** | Related Parties | KMP, related entities, disclosures |
| **MFRS 137** | Provisions | Liabilities, contingencies |

---

## Malaysian Regulatory Bodies

- **MASB** (Malaysian Accounting Standards Board) - Issues MFRS
- **SSM** (Suruhanjaya Syarikat Malaysia / Companies Commission) - Companies Act enforcement
- **LHDN** (Lembaga Hasil Dalam Negeri / Inland Revenue Board) - Tax administration
- **Bursa Malaysia** - Listing requirements for public companies
- **Bank Negara Malaysia** - Banking and financial institution regulations
- **Royal Malaysian Customs** - SST administration

---

## Best Practices

1. **Document Everything**: Maintain invoices, receipts, and supporting documents
2. **Timely Recording**: Record transactions promptly for accurate records
3. **Consistent Classification**: Use same accounts for similar transactions
4. **Regular Reconciliation**: Monthly bank and account reconciliations
5. **Disclosure Adequacy**: Follow KPMG guidance for complete disclosures
6. **Professional Review**: Have accounts reviewed by qualified accountant annually
7. **Stay Updated**: Monitor MASB announcements for MFRS changes

---

**Need more examples?** The AI engine handles thousands of transaction types with proper MFRS analysis. Just describe your transaction in plain English!
