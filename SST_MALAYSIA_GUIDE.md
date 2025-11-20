# Malaysian SST (Sales and Service Tax) - Complete Accounting Guide

## Executive Summary

**CRITICAL FACT: SST paid on purchases in Malaysia is NOT RECOVERABLE.**

This guide provides comprehensive accounting treatment for Malaysian SST per MFRS standards and KPMG guidance.

---

## Table of Contents
1. [What is SST?](#what-is-sst)
2. [SST vs GST - Key Differences](#sst-vs-gst---key-differences)
3. [Output SST (On Sales)](#output-sst-on-sales)
4. [Input SST (On Purchases) - NOT RECOVERABLE](#input-sst-on-purchases---not-recoverable)
5. [MFRS Treatment](#mfrs-treatment)
6. [KPMG Disclosure Requirements](#kpmg-disclosure-requirements)
7. [Common Scenarios](#common-scenarios)

---

## What is SST?

**Sales and Service Tax (SST)** is Malaysia's consumption tax system, reintroduced in September 2018 after GST was abolished.

### Key Characteristics:
- **Single-stage tax** (not multi-stage like GST)
- **Sales Tax**: 5% or 10% on manufactured/imported goods
- **Service Tax**: 6% on prescribed services
- **No input tax credit mechanism**
- **Administered by**: Royal Malaysian Customs Department

### Legislative Framework:
- Sales Tax Act 2018
- Service Tax Act 2018
- Sales Tax Regulations 2018
- Service Tax Regulations 2018

---

## SST vs GST - Key Differences

| Feature | SST (Current - 2018 onwards) | GST (Historical - 2015-2018) |
|---------|------------------------------|------------------------------|
| **Tax Type** | Single-stage consumption tax | Multi-stage value-added tax |
| **Input Tax Recovery** | ❌ NOT RECOVERABLE | ✅ Recoverable via offset |
| **Accounting for Input Tax** | Include in asset/expense cost | Separate as "Input Tax Receivable" |
| **Tax Rates** | 5%/10% (sales), 6% (service) | 6% standard rate |
| **MFRS Treatment** | Part of cost per MFRS 116, 102 | Net presentation possible |
| **Balance Sheet Impact** | No input tax asset | Input tax shown as current asset |
| **P&L Impact** | Higher cost of sales/expenses | Lower costs (tax recoverable) |

**CRITICAL IMPLICATION**: Businesses bear the full cost of SST paid. There is NO mechanism to claim back or offset SST paid on purchases against SST collected on sales.

---

## Output SST (On Sales)

### When You Charge SST to Customers

**Nature**: You collect SST as an agent for the government. This creates a **liability**.

### Accounting Treatment

#### At Invoice/Sale:
```
DR: Trade Receivables         RM10,600
    CR: Sales Revenue                      RM10,000
    CR: SST Payable                        RM   600
```

#### When Remitting to Customs:
```
DR: SST Payable              RM   600
    CR: Cash and Bank                      RM   600
```

### MFRS References

**SST Payable (Liability):**
- **MFRS 137 para 14**: Liability recognized when:
  1. Present obligation exists from past event (sale to customer)
  2. Probable outflow of resources (payment to Customs)
  3. Reliable estimate can be made (SST rate × transaction value)

- **MFRS Framework para 4.46**: Liability is present obligation to transfer economic resource

**Sales Revenue:**
- **MFRS 115 para 47-48**: "...an entity recognizes revenue at an amount that **excludes the amounts collected on behalf of third parties** (for example, some sales taxes)."

- **Reasoning**: SST is NOT the entity's revenue. It's collected as agent for government. Revenue = Net amount before SST.

### KPMG Disclosure Requirements
✅ Disclose accounting policy: "SST collected from customers is recognized as liability and excluded from revenue per MFRS 115"
✅ Show SST Payable separately under current liabilities
✅ Disclose revenue disaggregation net of SST
✅ Note payment frequency to Royal Malaysian Customs
✅ Disclose any provisions for SST disputes/assessments

---

## Input SST (On Purchases) - NOT RECOVERABLE

### When You Pay SST on Purchases

**⚠️ CRITICAL**: SST paid becomes **PART OF YOUR COST**. It is **NOT a separate asset or recoverable**.

### Accounting Treatment

#### Purchase of Fixed Assets:
```
Scenario: Buy equipment RM10,000 + SST 10% RM1,000 = Total RM11,000

✅ CORRECT:
DR: Office Equipment          RM11,000
    CR: Cash and Bank                      RM11,000

❌ WRONG (Do NOT do this):
DR: Office Equipment          RM10,000
DR: SST Receivable            RM 1,000
    CR: Cash and Bank                      RM11,000
```

#### Purchase of Inventory:
```
Scenario: Buy raw materials RM5,000 + SST 10% RM500 = Total RM5,500

✅ CORRECT:
DR: Inventory                 RM 5,500
    CR: Cash and Bank                      RM 5,500

❌ WRONG (Do NOT do this):
DR: Inventory                 RM 5,000
DR: Input Tax Recoverable     RM   500
    CR: Cash and Bank                      RM 5,500
```

#### Purchase of Services:
```
Scenario: Professional services RM3,000 + SST 6% RM180 = Total RM3,180

✅ CORRECT:
DR: Professional Fees Expense RM 3,180
    CR: Cash and Bank                      RM 3,180

❌ WRONG (Do NOT do this):
DR: Professional Fees         RM 3,000
DR: SST Input Tax             RM   180
    CR: Cash and Bank                      RM 3,180
```

### Why Input SST is NOT Recoverable

**Legal Basis:**
- Malaysian SST is a **single-stage** tax
- Only charged once in the supply chain (at manufacturer/importer level for goods, at service provider level for services)
- No cascading effect, but also no recovery mechanism
- Different from GST which was multi-stage with input tax credits

**Accounting Principle:**
- MFRS 116 para 16(b): Cost of PPE includes "**non-refundable purchase taxes**, after deducting trade discounts and rebates"
- MFRS 102 para 11: Cost of inventories comprises all costs of purchase
- Since SST is non-refundable, it's part of acquisition cost

---

## MFRS Treatment

### MFRS Standards Applicable to SST

#### MFRS 115 - Revenue from Contracts with Customers
**Para 47-48**: Transaction price excludes amounts collected on behalf of third parties

**Application**: Revenue shown net of output SST. SST collected is not entity's income.

**Example**:
- Invoice total: RM10,600
- Revenue recognized: RM10,000 (net)
- SST Payable: RM600 (liability)

---

#### MFRS 137 - Provisions, Contingent Liabilities and Contingent Assets
**Para 14**: Provision/liability recognized when present obligation, probable outflow, reliable estimate

**Application**: SST Payable meets all criteria - statutory obligation to remit to Customs.

---

#### MFRS 116 - Property, Plant and Equipment
**Para 16(b)**: "The cost of an item of property, plant and equipment comprises...any costs directly attributable to bringing the asset to the location and condition necessary for it to be capable of operating...This includes...import duties and **non-refundable purchase taxes**"

**Application**: SST paid on PPE purchases becomes part of asset cost.

**Example**:
- Machinery purchase: RM100,000
- SST 10%: RM10,000
- **Capitalized cost: RM110,000** (depreciated over useful life)

---

#### MFRS 102 - Inventories
**Para 11**: "The cost of inventories shall comprise all costs of purchase, costs of conversion and other costs incurred in bringing the inventories to their present location and condition."

**Application**: SST paid on inventory purchases becomes part of inventory cost (and later COGS when sold).

**Example**:
- Raw materials: RM50,000
- SST 10%: RM5,000
- **Inventory cost: RM55,000**
- When sold, COGS includes the RM5,000 SST

---

## KPMG Disclosure Requirements

### Accounting Policy Note

**Recommended Wording**:

> **Sales and Service Tax (SST)**
> 
> The Group/Company is subject to sales and service tax in Malaysia.
> 
> *Output SST:* SST charged to customers is recognized as a liability (SST Payable) and excluded from revenue in accordance with MFRS 115 paragraph 47. The liability is measured at the amount expected to be paid to Royal Malaysian Customs and is derecognized when payment is made.
> 
> *Input SST:* SST paid on purchases of goods and services is not recoverable under Malaysian tax legislation. Accordingly, SST paid is included in the cost of assets or expenses to which it relates in accordance with MFRS 116 paragraph 16(b) and MFRS 102 paragraph 11.

### Statement of Financial Position

**Current Liabilities Section**:
```
Current Liabilities:
  Trade payables                           RM XXX
  SST payable                              RM XXX
  Accrued expenses                         RM XXX
  ...
```

### Notes to Financial Statements

**If Material, Disclose**:
1. **SST Payable movement**:
   - Opening balance
   - SST charged during the year
   - SST paid to Customs
   - Closing balance

2. **SST Impact on Costs**:
   - "SST paid on purchases of RM X million has been included in cost of sales/operating expenses"
   - Particularly relevant for businesses with significant purchases

3. **SST Disputes/Assessments**:
   - Nature of dispute
   - Amount involved
   - Provision made (if any)
   - Management's assessment of likelihood

---

## Common Scenarios

### Scenario 1: Manufacturing Company

**Sales of Manufactured Goods (SST 10%)**
```
Invoice: RM110,000 (including SST)

DR: Trade Receivables         RM110,000
    CR: Sales Revenue                      RM100,000
    CR: SST Payable                        RM 10,000
```

**Purchase of Raw Materials (SST 10%)**
```
Invoice: RM55,000 (including SST)

DR: Inventory                 RM 55,000
    CR: Trade Payables                     RM 55,000
```

**Key Point**: Cannot offset RM10,000 SST payable against RM5,000 SST paid. Full RM10,000 remitted to Customs.

---

### Scenario 2: Service Company (Consulting)

**Service Revenue (SST 6%)**
```
Invoice for consulting: RM106,000 (including SST)

DR: Trade Receivables         RM106,000
    CR: Service Revenue                    RM100,000
    CR: SST Payable                        RM  6,000
```

**Purchase of Software (SST 6%)**
```
Invoice: RM5,300 (including SST)

DR: Software Expense          RM  5,300
    CR: Cash and Bank                      RM  5,300
```

**Key Point**: RM5,300 is full expense. No recovery of RM300 SST paid.

---

### Scenario 3: Retail Business

**Sales to Customers (Assume Non-Taxable Retail Sales)**
```
Most retail sales are exempt from SST (charged at manufacturer level)

DR: Cash                      RM 10,000
    CR: Sales Revenue                      RM 10,000
```

**Purchase of Trading Goods for Resale**
```
Supplier invoice: RM50,000 + SST 10% RM5,000 = RM55,000

DR: Inventory                 RM 55,000
    CR: Trade Payables                     RM 55,000
```

**When Goods Sold**
```
DR: Cost of Sales             RM 55,000
    CR: Inventory                          RM 55,000
```

**Key Point**: Cost of sales includes SST paid. Reduces profit margin.

---

### Scenario 4: Property Developer

**Sale of Property (SST Exempt)**
```
DR: Cash                      RM500,000
    CR: Revenue from Property Sales        RM500,000
```

**Purchase of Building Materials (SST 10%)**
```
Invoice: RM220,000 (including SST)

DR: Work in Progress          RM220,000
    CR: Trade Payables                     RM220,000
```

**Key Point**: SST becomes part of development cost, affecting profit margin on property sale.

---

## Comparison Example: Same Transaction Under GST vs SST

### Transaction: Purchase equipment RM10,000

#### Under GST (Historical - 2015-2018):
```
Invoice: RM10,000 + 6% GST RM600 = RM10,600

DR: Equipment                 RM10,000
DR: Input Tax Recoverable     RM   600
    CR: Cash                               RM10,600

When offsetting:
DR: GST Payable (from sales)  RM   600
    CR: Input Tax Recoverable              RM   600

Net Cash Impact: Only RM10,000 (tax recovered)
```

#### Under SST (Current - 2018 onwards):
```
Invoice: RM10,000 + 10% SST RM1,000 = RM11,000

DR: Equipment                 RM11,000
    CR: Cash                               RM11,000

No offsetting possible.

Net Cash Impact: RM11,000 (tax NOT recovered)
```

**Impact**: 
- Higher asset costs
- Higher depreciation expense
- Reduced profit margins
- Higher cash outflow

---

## Summary Checklist

### For Output SST (When You Charge Customers):
- ✅ Recognize as liability (SST Payable)
- ✅ Exclude from revenue (net presentation)
- ✅ Remit to Royal Malaysian Customs monthly/bi-monthly
- ✅ Disclose separately in financial statements

### For Input SST (When You Pay Suppliers):
- ✅ Include in cost of asset/inventory/expense
- ❌ Do NOT create "SST Receivable" or "Input Tax"
- ❌ Do NOT attempt to offset against SST Payable
- ❌ Do NOT show as separate asset on balance sheet
- ✅ Disclose accounting policy for non-recovery

### MFRS Compliance:
- ✅ Follow MFRS 115 para 47-48 for output SST (net revenue)
- ✅ Follow MFRS 116 para 16(b) for input SST on PPE (capitalize)
- ✅ Follow MFRS 102 para 11 for input SST on inventory (include in cost)
- ✅ Follow MFRS 137 para 14 for SST liability recognition

### KPMG Guidance:
- ✅ Separate accounting policy disclosure for SST
- ✅ Clear distinction between output and input SST treatment
- ✅ Adequate disclosure of material amounts
- ✅ Note any disputes or contingent liabilities

---

## Frequently Asked Questions

### Q1: Can I offset SST paid against SST collected?
**A: NO.** Malaysian SST does not have an input tax credit mechanism. SST paid and SST collected are completely separate.

### Q2: How is SST different from GST?
**A:** SST is single-stage (charged once), GST was multi-stage (charged at each level with credits). SST paid is NOT recoverable; GST paid was recoverable via offset.

### Q3: Does input SST affect my profit?
**A: YES.** Since SST paid is part of your costs and NOT recoverable, it reduces your profit margins compared to the former GST system.

### Q4: Should I show SST payable and SST paid on the same line?
**A: NO.** SST Payable is a liability (shown separately). SST paid is part of asset/expense cost (not shown separately on balance sheet).

### Q5: What if I pay SST on a fixed asset?
**A:** Capitalize the full amount (cost + SST) per MFRS 116 para 16(b). Depreciate the full capitalized cost over the asset's useful life.

### Q6: Do I need separate disclosures for SST?
**A: YES.** KPMG recommends clear accounting policy disclosure distinguishing output SST (liability, excluded from revenue) and input SST (part of cost, non-recoverable).

---

## References

### Malaysian Legislation:
- Sales Tax Act 2018
- Service Tax Act 2018
- Royal Malaysian Customs Department SST Guides

### MFRS Standards:
- MFRS 115 - Revenue from Contracts with Customers (para 47-48)
- MFRS 137 - Provisions, Contingent Liabilities and Contingent Assets (para 14)
- MFRS 116 - Property, Plant and Equipment (para 16)
- MFRS 102 - Inventories (para 11)
- MFRS Framework - Conceptual Framework for Financial Reporting

### KPMG Guidance:
- KPMG Malaysia: Financial Reporting Updates
- KPMG Malaysia: Tax Practice Notes on SST

---

**Last Updated**: Based on SST regulations as of 2024
**Prepared for**: Ledger AI - Malaysian Accounting System

**Disclaimer**: This guide is for educational purposes. For specific tax advice, consult Royal Malaysian Customs or a qualified tax advisor.
