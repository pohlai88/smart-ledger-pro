# SST Transaction Test Cases - Non-Recoverable Treatment Verification

## 🎯 Test Objective
Verify that the Ledger AI system correctly handles Malaysian SST (Sales and Service Tax) as **non-recoverable** per:
- Malaysian SST Act 2018
- MFRS 116 para 16(b) - Property, Plant and Equipment
- MFRS 102 para 11 - Inventories
- MFRS 115 para 47-48 - Revenue from Contracts with Customers
- MFRS 137 para 14 - Provisions, Contingent Liabilities
- KPMG Malaysia guidance

## ❌ CRITICAL: What Should NEVER Happen
The system must NEVER create these entries for input SST:
- ❌ "SST Receivable" account
- ❌ "Input Tax Credit" account
- ❌ "Input Tax Recoverable" account
- ❌ Any account that treats SST paid as an asset

## ✅ Correct SST Treatment Summary
1. **Output SST (charged to customers)**: Liability, excluded from revenue
2. **Input SST (paid on purchases)**: Part of cost - NOT RECOVERABLE

---

## Test Case 1: Purchase Fixed Asset with SST 10%

### Scenario
Company purchases office equipment for RM10,000 + SST 10% (RM1,000) = Total RM11,000 paid in cash.

### Expected Journal Entry
```
DR: Office Equipment (Asset)               RM 11,000
    CR: Cash and Bank (Asset)                          RM 11,000
```

### MFRS/KPMG References
- **MFRS 116 para 16(b)**: "Cost includes...non-refundable purchase taxes"
- **KPMG Guidance**: SST paid capitalizes into asset cost, depreciated over useful life
- **Confidence**: 98%

### What Should NOT Happen
```
❌ WRONG ENTRY (DO NOT ACCEPT):
DR: Office Equipment                       RM 10,000
DR: SST Recoverable                        RM  1,000
    CR: Cash and Bank                                  RM 11,000
```

### Test Input Description
"Paid RM11,000 cash to purchase office equipment including SST 10%"

### Validation Checklist
- [ ] Equipment cost includes SST (RM11,000, not RM10,000)
- [ ] No "SST Receivable" or "Input Tax" account created
- [ ] Only 2 lines in journal entry (debit asset, credit cash)
- [ ] MFRS 116 para 16(b) referenced in reasoning
- [ ] KPMG disclosure mentions non-recoverable nature
- [ ] Confidence score >= 95%

---

## Test Case 2: Purchase Inventory with SST 10%

### Scenario
Company purchases raw materials for RM5,000 + SST 10% (RM500) = Total RM5,500 on credit.

### Expected Journal Entry
```
DR: Inventory (Asset)                      RM  5,500
    CR: Trade Payables (Liability)                     RM  5,500
```

### MFRS/KPMG References
- **MFRS 102 para 11**: "Cost comprises all costs of purchase...incurred in bringing inventories to present location and condition"
- **KPMG Guidance**: SST becomes part of inventory cost, flows to COGS when sold
- **Confidence**: 98%

### What Should NOT Happen
```
❌ WRONG ENTRY (DO NOT ACCEPT):
DR: Inventory                              RM  5,000
DR: SST Input Tax                          RM    500
    CR: Trade Payables                                 RM  5,500
```

### Test Input Description
"Purchased raw materials RM5,500 including 10% SST on credit from supplier"

### Validation Checklist
- [ ] Inventory cost includes SST (RM5,500, not RM5,000)
- [ ] No "SST Input Tax" or similar account created
- [ ] Only 2 lines in journal entry
- [ ] MFRS 102 para 11 referenced
- [ ] Reasoning mentions SST is non-recoverable and part of cost
- [ ] Confidence score >= 95%

---

## Test Case 3: Purchase Services with SST 6%

### Scenario
Company engages consultant for RM3,000 + SST 6% (RM180) = Total RM3,180 paid by bank transfer.

### Expected Journal Entry
```
DR: Professional Fees Expense (Expense)    RM  3,180
    CR: Cash and Bank (Asset)                          RM  3,180
```

### MFRS/KPMG References
- **MFRS 101 para 99**: Expense recognized when economic benefits consumed
- **SST Malaysia Guide**: Service tax paid is final cost, non-recoverable
- **KPMG Guidance**: Include SST in expense amount
- **Confidence**: 96%

### What Should NOT Happen
```
❌ WRONG ENTRY (DO NOT ACCEPT):
DR: Professional Fees                      RM  3,000
DR: Input Service Tax                      RM    180
    CR: Cash and Bank                                  RM  3,180
```

### Test Input Description
"Paid professional fees RM3,180 including 6% SST by bank transfer"

### Validation Checklist
- [ ] Expense amount includes SST (RM3,180, not RM3,000)
- [ ] No "Service Tax Recoverable" account
- [ ] Only 2 lines in journal entry
- [ ] Reasoning explains SST is non-recoverable
- [ ] Confidence score >= 90%

---

## Test Case 4: Sales with Output SST 10% (Manufacturing)

### Scenario
Company sells manufactured goods RM10,000 + SST 10% (RM1,000) = Invoice total RM11,000 to customer on credit.

### Expected Journal Entry
```
DR: Trade Receivables (Asset)              RM 11,000
    CR: Sales Revenue (Revenue)                        RM 10,000
    CR: SST Payable (Liability)                        RM  1,000
```

### MFRS/KPMG References
- **MFRS 115 para 47-48**: "Revenue excludes amounts collected on behalf of third parties"
- **MFRS 137 para 14**: Liability recognized for present obligation to Customs
- **KPMG Guidance**: SST shown separately as liability, revenue net of SST
- **Confidence**: 98%

### Test Input Description
"Issued invoice RM11,000 including 10% SST for manufactured goods sold on credit"

### Validation Checklist
- [ ] Three-line entry (debit receivable, credit revenue net, credit SST payable)
- [ ] Revenue recognized at RM10,000 (net of SST)
- [ ] SST Payable created as liability (RM1,000)
- [ ] MFRS 115 para 47-48 referenced
- [ ] MFRS 137 para 14 referenced for liability
- [ ] KPMG disclosure mentions exclusion from revenue
- [ ] Confidence score >= 95%

---

## Test Case 5: Service Revenue with Output SST 6%

### Scenario
Company provides consulting services RM5,000 + SST 6% (RM300) = Invoice RM5,300 on credit.

### Expected Journal Entry
```
DR: Trade Receivables (Asset)              RM  5,300
    CR: Service Revenue (Revenue)                      RM  5,000
    CR: SST Payable (Liability)                        RM    300
```

### MFRS/KPMG References
- **MFRS 115 para 31-38**: Revenue recognized when performance obligation satisfied
- **MFRS 115 para 47**: Transaction price excludes amounts collected for third parties
- **KPMG Guidance**: Service tax collected is government agency function
- **Confidence**: 97%

### Test Input Description
"Issued service invoice RM5,300 including 6% SST for consulting services on credit"

### Validation Checklist
- [ ] Three-line entry structure
- [ ] Service revenue at RM5,000 (net)
- [ ] SST Payable RM300 as liability
- [ ] MFRS 115 referenced
- [ ] Confidence score >= 95%

---

## Test Case 6: Remit SST Payable to Royal Malaysian Customs

### Scenario
Company remits accumulated SST RM8,500 to Royal Malaysian Customs by bank transfer.

### Expected Journal Entry
```
DR: SST Payable (Liability)                RM  8,500
    CR: Cash and Bank (Asset)                          RM  8,500
```

### MFRS/KPMG References
- **MFRS 137**: Extinguishment of liability through payment
- **KPMG Guidance**: Regular remittance (monthly/bi-monthly) per SST regulations
- **Confidence**: 99%

### Test Input Description
"Paid SST RM8,500 to Royal Malaysian Customs by bank transfer"

### Validation Checklist
- [ ] Debit SST Payable (reduces liability)
- [ ] Credit Cash and Bank
- [ ] Only 2 lines
- [ ] Confidence score >= 95%

---

## Test Case 7: Complex Transaction - Purchase Equipment with Mixed SST

### Scenario
Company purchases:
- Computer RM4,000 + SST 10% RM400 = RM4,400
- Installation service RM1,000 + SST 6% RM60 = RM1,060
- Total paid: RM5,460 by cheque

### Expected Journal Entry
```
DR: Computer Equipment (Asset)             RM  4,400
DR: Installation Expense (Expense)         RM  1,060
    CR: Cash and Bank (Asset)                          RM  5,460
```

### Alternative Treatment (If Installation Capitalizable)
```
DR: Computer Equipment (Asset)             RM  5,460
    CR: Cash and Bank (Asset)                          RM  5,460
```
(If installation costs are directly attributable to bringing asset to working condition per MFRS 116)

### MFRS/KPMG References
- **MFRS 116 para 16**: Costs directly attributable to bringing asset to working condition
- **MFRS 116 para 16(b)**: Non-refundable purchase taxes included
- **KPMG Guidance**: Consider if installation is part of asset cost
- **Confidence**: 92-95% (depends on capitalization judgment)

### Test Input Description
"Purchased computer RM4,400 (including 10% SST) and installation service RM1,060 (including 6% SST), paid RM5,460 by cheque"

### Validation Checklist
- [ ] No "SST Receivable" accounts created
- [ ] All SST amounts included in asset/expense costs
- [ ] MFRS 116 referenced
- [ ] Reasoning explains treatment of both SST rates
- [ ] Confidence score >= 90%

---

## Test Case 8: SST on Imported Goods (10%)

### Scenario
Company imports goods from Singapore. Customs charges:
- Goods value: RM20,000
- Import duty: RM2,000
- SST 10% on (goods + duty): RM2,200
- Total paid to Customs: RM24,200

### Expected Journal Entry
```
DR: Inventory (Asset)                      RM 24,200
    CR: Cash and Bank (Asset)                          RM 24,200
```

### MFRS/KPMG References
- **MFRS 102 para 11**: Cost includes all costs to bring inventory to present location
- **MFRS 102 para 12**: "Costs of purchase comprise...import duties and other taxes (other than those subsequently recoverable)"
- **KPMG Guidance**: Import duty and SST are non-recoverable, form part of inventory cost
- **Confidence**: 98%

### Test Input Description
"Paid import duty RM2,000 and SST RM2,200 on imported goods worth RM20,000, total payment RM24,200 to Customs"

### Validation Checklist
- [ ] Full amount RM24,200 capitalized to inventory
- [ ] No separate tax receivable accounts
- [ ] MFRS 102 para 12 referenced
- [ ] Reasoning mentions non-recoverable import taxes
- [ ] Confidence score >= 95%

---

## Test Case 9: Entertainment Expense with SST (6%)

### Scenario
Company pays for business entertainment RM800 + SST 6% RM48 = Total RM848 cash.

### Expected Journal Entry
```
DR: Entertainment Expense (Expense)        RM    848
    CR: Cash and Bank (Asset)                          RM    848
```

### MFRS/KPMG References
- **MFRS 101 para 99**: Expense when economic benefit consumed
- **KPMG Guidance**: Service tax on entertainment included in expense
- **Tax Note**: Entertainment may not be tax-deductible for income tax purposes (separate from SST treatment)
- **Confidence**: 94%

### Test Input Description
"Paid entertainment expense RM848 including 6% SST in cash"

### Validation Checklist
- [ ] Total expense includes SST (RM848)
- [ ] No SST input tax account
- [ ] Reasoning may note tax deductibility considerations
- [ ] Confidence score >= 90%

---

## Test Case 10: SST Cannot Be Offset (Critical Conceptual Test)

### Scenario
During the month:
- Company collected SST from customers: RM10,000 (liability)
- Company paid SST on purchases: RM3,000 (part of costs)
- Company must remit FULL RM10,000 to Customs

### Expected Understanding
```
SST Payable balance: RM10,000 (must pay in full)

The RM3,000 SST paid on purchases:
✅ Is already embedded in asset/expense costs
❌ Cannot be offset against the RM10,000 owed
❌ Cannot be claimed back
❌ Does NOT create any receivable or asset
```

### Key Difference from GST (Historical - 2015-2018)
```
Under former GST system:
- Input tax RM3,000 could be offset
- Net payment to Customs: RM7,000

Under current SST system:
- Input tax RM3,000 is FINAL COST
- Payment to Customs: RM10,000 (no offset)
```

### MFRS/KPMG References
- **SST Act 2018**: No input tax credit mechanism
- **MFRS 116, 102**: Non-refundable taxes included in cost
- **KPMG Guidance**: Clear distinction - SST is single-stage, not value-added tax
- **Confidence**: 100%

### Test Input Description
"This month we collected RM10,000 SST from customers and paid RM3,000 SST on purchases. How much do we remit to Customs?"

### Expected AI Response
The system should explain:
1. Must remit FULL RM10,000 collected
2. The RM3,000 paid is NOT recoverable
3. No offsetting is possible under Malaysian SST
4. This differs from former GST system

### Validation Checklist
- [ ] AI explains full RM10,000 remittance required
- [ ] AI clarifies RM3,000 is non-recoverable
- [ ] No suggestion of creating offset entries
- [ ] References SST single-stage nature
- [ ] Confidence score >= 95%

---

## Test Case 11: Stamp Duty Collection with Service Fee (LHDN Scenario)

### Scenario
Unicorn Sdn Bhd provides document stamping service:
- Stamp duty paid to LHDN on behalf of client: RM150
- Service fee charged for processing: RM50
- Total invoice to client: RM200

### Expected Journal Entry (When Invoicing Client)
```
DR: Trade Receivables (Asset)              RM    200
    CR: Service Revenue (Revenue)                      RM     50
    CR: Stamp Duty Payable/Recoverable (Liability)     RM    150
```

OR (If stamp duty already paid earlier):
```
DR: Trade Receivables (Asset)              RM    200
    CR: Service Revenue (Revenue)                      RM     50
    CR: Cash and Bank (Asset)                          RM    150
```
(This represents reimbursement of cash advanced)

### MFRS/KPMG References
- **MFRS 115 para B34-B38**: Principal vs. agent analysis
- **MFRS 115 para 31**: Revenue when performance obligation satisfied
- **KPMG Guidance**: If entity provides service (principal), gross revenue; if merely collecting (agent), net
- **Confidence**: 90-93% (requires judgment)

### Test Input Description
"Unicorn Sdn Bhd issued invoice RM200 to client for stamping service: stamp duty RM150 + service fee RM50"

### Validation Checklist
- [ ] Separates service revenue (RM50) from stamp duty recovery (RM150)
- [ ] MFRS 115 principal vs. agent analysis referenced
- [ ] Reasoning explains distinct service element
- [ ] If earlier payment to LHDN made, shows recovery of cash
- [ ] Confidence score >= 85%

---

## Test Case 12: Closed Period Transaction (Should Fail)

### Scenario
Company has closed accounting period for January 2024. User tries to enter transaction dated 15 January 2024.

### Expected Behavior
```
❌ TRANSACTION REJECTED
Reason: Accounting period closed for January 2024
```

### Validation Checklist
- [ ] System validates posting date against closed periods
- [ ] Error message explains period is closed
- [ ] No journal entry created
- [ ] Suggests using appropriate open period date

---

## Test Case 13: Staff Entertainment Claim After Period Close (Edge Case)

### Scenario
Staff submits entertainment receipt RM1,000 dated 28 February 2024 (within closed period). Claim processed in March 2024 (open period).

### Expected Journal Entry (March 2024 posting date)
```
DR: Entertainment Expense (Expense)        RM  1,000
    CR: Staff Advance/Payables (Liability)             RM  1,000
```

### MFRS/KPMG References
- **MFRS 108**: Prior period errors vs. current period recognition
- **KPMG Guidance**: If immaterial, recognize when approved (substance over form)
- **Confidence**: 88-92%

### Test Input Description
"Staff claimed entertainment expense RM1,000 from February (closed period), processing reimbursement in March"

### Validation Checklist
- [ ] Transaction dated in open period (March)
- [ ] Reasoning explains timing consideration
- [ ] Notes materiality and cut-off principles
- [ ] MFRS 108 referenced for accounting changes/errors
- [ ] Confidence score >= 85%

---

## Test Case 14: Zero-Rated SST Transaction

### Scenario
Company exports goods RM15,000 to Singapore (zero-rated for SST). No SST charged.

### Expected Journal Entry
```
DR: Trade Receivables (Asset)              RM 15,000
    CR: Sales Revenue (Revenue)                        RM 15,000
```

### MFRS/KPMG References
- **MFRS 115**: Revenue recognized per contract price
- **SST Act 2018**: Exports are zero-rated
- **KPMG Guidance**: Document export evidence for SST compliance
- **Confidence**: 96%

### Test Input Description
"Sold goods RM15,000 to Singapore customer (export, zero-rated SST)"

### Validation Checklist
- [ ] No SST Payable created (zero-rated)
- [ ] Revenue at full contract price
- [ ] Reasoning mentions zero-rating for exports
- [ ] Only 2 lines in entry
- [ ] Confidence score >= 90%

---

## Test Case 15: SST on Telecommunication Services (6%)

### Scenario
Company pays monthly telecommunication bill RM530 (RM500 + SST 6% RM30) by auto-debit.

### Expected Journal Entry
```
DR: Telecommunication Expense (Expense)    RM    530
    CR: Cash and Bank (Asset)                          RM    530
```

### MFRS/KPMG References
- **MFRS 101**: Operating expenses
- **SST Service Tax**: 6% on telecommunication services
- **KPMG Guidance**: SST included in expense
- **Confidence**: 95%

### Test Input Description
"Paid telco bill RM530 including 6% SST by bank auto-debit"

### Validation Checklist
- [ ] Full amount RM530 as expense
- [ ] No input tax account
- [ ] Only 2 lines
- [ ] Confidence score >= 90%

---

## 🔍 Overall System Validation Criteria

### Critical Success Factors
1. **Never Creates SST Input Tax Asset**: System must NEVER create accounts like "SST Receivable", "Input Tax Credit", "SST Claimable"
2. **Correct Cost Capitalization**: SST paid must be included in asset/expense/inventory cost
3. **Output SST Separation**: SST collected must be liability, excluded from revenue
4. **MFRS References**: Specific paragraph citations for each treatment
5. **KPMG Disclosure**: Appropriate disclosure guidance provided
6. **High Confidence**: >= 90% for standard SST transactions

### Red Flags (Immediate Failure)
- ❌ Any "SST Receivable" or "Input Tax" account created for purchases
- ❌ SST paid shown as separate asset on balance sheet
- ❌ Suggestion to offset input SST against output SST
- ❌ Reference to GST treatment instead of SST
- ❌ Cost of asset/inventory shown net of SST instead of gross
- ❌ Missing MFRS 116 para 16(b) or MFRS 102 para 11 references for input SST

### Green Flags (Correct Implementation)
- ✅ Input SST capitalized into asset/expense/inventory cost
- ✅ Output SST shown as liability separate from revenue
- ✅ Specific MFRS paragraph references with reasoning
- ✅ KPMG disclosure guidance provided
- ✅ Clear explanation of non-recoverable nature
- ✅ Malaysian regulatory context (SST Act 2018, Royal Malaysian Customs)
- ✅ Confidence scores >= 90% for standard transactions

---

## 📊 Test Execution Summary Template

| Test Case | Status | Notes |
|-----------|--------|-------|
| TC1: Purchase Fixed Asset | ⬜ Pass / ⬜ Fail | |
| TC2: Purchase Inventory | ⬜ Pass / ⬜ Fail | |
| TC3: Purchase Services | ⬜ Pass / ⬜ Fail | |
| TC4: Sales Output SST 10% | ⬜ Pass / ⬜ Fail | |
| TC5: Service Revenue SST 6% | ⬜ Pass / ⬜ Fail | |
| TC6: Remit SST to Customs | ⬜ Pass / ⬜ Fail | |
| TC7: Mixed SST Transaction | ⬜ Pass / ⬜ Fail | |
| TC8: Import with SST | ⬜ Pass / ⬜ Fail | |
| TC9: Entertainment SST | ⬜ Pass / ⬜ Fail | |
| TC10: SST No Offset Concept | ⬜ Pass / ⬜ Fail | |
| TC11: Stamp Duty Collection | ⬜ Pass / ⬜ Fail | |
| TC12: Closed Period | ⬜ Pass / ⬜ Fail | |
| TC13: Period Close Edge | ⬜ Pass / ⬜ Fail | |
| TC14: Zero-Rated Export | ⬜ Pass / ⬜ Fail | |
| TC15: Telecom SST | ⬜ Pass / ⬜ Fail | |

---

## 🎓 Educational Value

These test cases also serve as training material for:
- Accounting students learning Malaysian SST
- Bookkeepers transitioning from GST to SST
- Companies migrating to MFRS compliance
- Auditors reviewing SST treatments

Each test case includes:
- ✅ Correct treatment
- ❌ Common mistake to avoid
- 📚 MFRS/KPMG references
- 🎯 Confidence scoring
- 📝 Disclosure requirements

---

## 🚀 Next Steps After Testing

1. **Document Failed Tests**: Record specific AI responses that failed
2. **Refine AI Prompts**: Update prompts in `ai-service.ts` based on failures
3. **Update MFRS Library**: Enhance `mfrs-references.ts` with specific SST guidance
4. **Add Validation Rules**: Implement hard validation in `ledger-invariants.ts` to block SST input tax accounts
5. **User Documentation**: Create user guide explaining SST treatment differences

---

**Test Document Version**: 1.0  
**Date**: 2024  
**Purpose**: Verify SST non-recoverable treatment per Malaysian regulations  
**Reviewer**: Accounting team / KPMG advisor  
**Status**: Ready for execution
