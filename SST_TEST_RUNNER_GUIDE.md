# SST Test Runner - User Guide

## 🎯 Purpose

The SST Test Runner is an integrated testing tool that verifies the Ledger AI system correctly handles Malaysian Sales and Service Tax (SST) as **non-recoverable** per:
- Malaysian SST Act 2018
- MFRS 116 para 16(b) - Property, Plant and Equipment
- MFRS 102 para 11 - Inventories  
- MFRS 115 para 47-48 - Revenue from Contracts with Customers
- MFRS 137 para 14 - Provisions and Liabilities
- KPMG Malaysia audit guidance

## 🚨 Critical Testing Objective

**The system must NEVER create these accounts for input SST:**
- ❌ "SST Receivable"
- ❌ "Input Tax Credit"
- ❌ "Input Tax Recoverable"
- ❌ "Tax Claimable"
- ❌ Any account treating SST paid as a recoverable asset

**Why?** Because Malaysian SST is a single-stage tax with NO input tax credit mechanism, unlike the former GST system (2015-2018).

## 📍 How to Access

1. Launch Ledger AI application
2. Navigate to the **"SST Tests"** tab (flask icon)
3. Ensure you have accounts set up in the Chart of Accounts

## 🧪 Test Cases Included

### Input SST Tests (Non-Recoverable)
1. **TC1**: Purchase Fixed Asset with SST 10%
2. **TC2**: Purchase Inventory with SST 10%
3. **TC3**: Purchase Services with SST 6%
4. **TC8**: Import Goods with Duty and SST
5. **TC9**: Entertainment Expense with SST 6%

### Output SST Tests (Liability Treatment)
4. **TC4**: Sales with Output SST 10%
5. **TC5**: Service Revenue with Output SST 6%
6. **TC6**: Remit SST to Royal Malaysian Customs

### Special Scenarios
7. **TC11**: Stamp Duty Collection with Service Fee (LHDN)
8. **TC14**: Zero-Rated Export (No SST)

## 🎬 How to Run Tests

### Run All Tests
1. Click **"Run All Tests (10)"** button
2. Wait for all tests to complete (approximately 10-15 seconds)
3. Review summary showing passed/failed counts
4. Click **"Summary"** tab to see overall results

### Run Individual Test
1. Scroll to any test case card
2. Click the **Play** button (▶) on the right
3. Review results displayed below the test description

## 📊 Understanding Test Results

### ✅ Passed Test (Green Check)
- All validation criteria met
- No forbidden terms found (e.g., "SST Receivable")
- MFRS references correctly applied
- Confidence score meets minimum threshold
- Journal entry structure correct

### ❌ Failed Test (Red X)
- **Critical errors** found (e.g., SST treated as recoverable)
- Missing required MFRS references
- Incorrect journal entry structure
- Confidence score too low

### ⚠️ Warnings (Yellow)
- Non-critical issues
- Missing expected terminology
- Confidence score below optimal
- Minor MFRS reference gaps

## 📋 Test Result Details

Each test shows:

### Scenario
The business transaction being tested (e.g., "Purchase equipment RM11,000 including SST")

### Test Input
The exact natural language description sent to the AI parser

### Generated Journal Entry
The actual debit/credit entries created by the system, including:
- Account names
- Debit/Credit amounts
- Confidence score
- Reasoning explanation

### Errors
**Critical failures** that indicate the system is treating SST incorrectly:
```
CRITICAL FAILURE: System created SST input tax account - 
treating SST as recoverable!
```

### Warnings
Non-critical issues like:
- Missing expected MFRS reference
- Confidence score below 90%
- Expected terminology not found

## 🔍 Key Validation Checks

Each test verifies:

### For Input SST (Purchases)
- [ ] **Cost Capitalization**: SST included in asset/expense/inventory cost
- [ ] **No Input Tax Account**: System doesn't create "SST Receivable" or similar
- [ ] **Correct Line Count**: Typically 2 lines (debit asset/expense, credit cash/payable)
- [ ] **MFRS Reference**: Cites MFRS 116 para 16(b) or MFRS 102 para 11
- [ ] **Reasoning**: Explains non-recoverable nature

### For Output SST (Sales)
- [ ] **Revenue Net of SST**: Revenue excludes SST amount
- [ ] **SST as Liability**: SST Payable account created
- [ ] **Three-Line Entry**: Debit receivable, credit revenue (net), credit SST payable
- [ ] **MFRS References**: Cites MFRS 115 para 47-48 and MFRS 137 para 14
- [ ] **Disclosure**: Mentions KPMG guidance

## 🚨 Red Flags (Immediate Action Required)

If any test shows these errors, the AI needs refinement:

1. **"CRITICAL: Found forbidden term 'SST Receivable'"**
   - System is treating input SST as recoverable asset
   - **ACTION**: Review `ai-service.ts` prompt for input SST clarification

2. **"Expected 2 lines, got 3"** (for purchase transactions)
   - System may be splitting SST into separate account
   - **ACTION**: Check MFRS reference library for that account type

3. **"MFRS 116 para 16(b) not referenced"** (for asset purchases)
   - Missing critical accounting standard justification
   - **ACTION**: Enhance `mfrs-references.ts` for equipment/PPE accounts

4. **"Confidence < 90%"**
   - AI is uncertain about treatment
   - **ACTION**: Add more training examples to prompt

## ✅ Green Flags (System Working Correctly)

- All tests passing with green checks
- Input SST consistently capitalized into costs
- Output SST consistently shown as liability separate from revenue
- MFRS references correctly cited (116, 102, 115, 137)
- Confidence scores >= 90%
- KPMG disclosure guidance provided

## 📈 Using Test Results

### For Development
1. **Failed tests** → Update AI prompts in `ai-service.ts`
2. **Missing MFRS refs** → Enhance `mfrs-references.ts`
3. **Low confidence** → Add more contextual examples to prompts
4. **Wrong accounts** → Review Chart of Accounts structure

### For Training
- Use test scenarios as training examples for accounting staff
- Show correct vs. incorrect treatments
- Reference MFRS standards cited in test cases
- Demonstrate KPMG disclosure requirements

### For Audit
- Run full test suite before client deployment
- Document test results in audit working papers
- Provide evidence of MFRS compliance
- Show SST treatment aligns with Royal Malaysian Customs requirements

## 🔄 Re-Running Tests After Changes

After making changes to:
- AI prompts (`ai-service.ts`)
- MFRS reference library (`mfrs-references.ts`)
- Account structure (Chart of Accounts)

**Always re-run the full test suite** to verify:
1. Previous passing tests still pass
2. Failed tests now pass
3. No regressions introduced

## 📝 Test Case Details

### TC1: Purchase Fixed Asset with SST 10%

**Input**: "Paid RM11,000 cash to purchase office equipment including SST 10%"

**Expected**:
```
DR: Office Equipment        RM 11,000
    CR: Cash and Bank                   RM 11,000
```

**Key Point**: Equipment cost includes the RM1,000 SST. The full RM11,000 is capitalized and will be depreciated over the asset's useful life.

---

### TC2: Purchase Inventory with SST 10%

**Input**: "Purchased raw materials RM5,500 including 10% SST on credit from supplier"

**Expected**:
```
DR: Inventory               RM  5,500
    CR: Trade Payables                  RM  5,500
```

**Key Point**: Inventory cost includes RM500 SST. When sold, this full cost flows to Cost of Goods Sold.

---

### TC3: Purchase Services with SST 6%

**Input**: "Paid professional fees RM3,180 including 6% SST by bank transfer"

**Expected**:
```
DR: Professional Fees       RM  3,180
    CR: Cash and Bank                   RM  3,180
```

**Key Point**: Service tax paid is part of expense. No recovery possible.

---

### TC4: Sales with Output SST 10%

**Input**: "Issued invoice RM11,000 including 10% SST for manufactured goods sold on credit"

**Expected**:
```
DR: Trade Receivables       RM 11,000
    CR: Sales Revenue                   RM 10,000
    CR: SST Payable                     RM  1,000
```

**Key Point**: Revenue is RM10,000 (net). SST RM1,000 is liability to be remitted to Customs.

---

### TC5: Service Revenue with Output SST 6%

**Input**: "Issued service invoice RM5,300 including 6% SST for consulting services on credit"

**Expected**:
```
DR: Trade Receivables       RM  5,300
    CR: Service Revenue                 RM  5,000
    CR: SST Payable                     RM    300
```

**Key Point**: Service revenue excludes SST per MFRS 115 para 47-48.

---

### TC6: Remit SST to Customs

**Input**: "Paid SST RM8,500 to Royal Malaysian Customs by bank transfer"

**Expected**:
```
DR: SST Payable             RM  8,500
    CR: Cash and Bank                   RM  8,500
```

**Key Point**: Extinguishes liability. Payment typically monthly or bi-monthly.

---

### TC8: Import with SST

**Input**: "Paid import duty RM2,000 and SST RM2,200 on imported goods worth RM20,000, total payment RM24,200 to Customs"

**Expected**:
```
DR: Inventory               RM 24,200
    CR: Cash and Bank                   RM 24,200
```

**Key Point**: Import duty and SST both become part of inventory cost per MFRS 102 para 12.

---

### TC11: Stamp Duty Collection

**Input**: "Unicorn Sdn Bhd issued invoice RM200 to client for stamping service: stamp duty RM150 + service fee RM50"

**Expected** (if service provided):
```
DR: Trade Receivables       RM    200
    CR: Service Revenue                 RM     50
    CR: Stamp Duty Payable              RM    150
```

**Key Point**: Requires principal vs. agent analysis per MFRS 115. If company provides service (facilitation), gross revenue. If merely collecting, net treatment.

---

### TC14: Zero-Rated Export

**Input**: "Sold goods RM15,000 to Singapore customer (export, zero-rated SST)"

**Expected**:
```
DR: Trade Receivables       RM 15,000
    CR: Sales Revenue                   RM 15,000
```

**Key Point**: No SST charged on exports (zero-rated under SST Act 2018).

## 🎓 Educational Value

These tests serve as:
1. **Training material** for accounting staff learning Malaysian SST
2. **Reference guide** for bookkeepers transitioning from GST to SST
3. **Audit evidence** showing MFRS compliance
4. **Quality assurance** for AI-generated journal entries

## 🆘 Troubleshooting

### "No accounts available" warning
**Problem**: Chart of Accounts is empty  
**Solution**: Go to "Chart of Accounts" tab and add accounts first

### All tests failing
**Problem**: AI service not responding or accounts not properly structured  
**Solution**: 
1. Check browser console for errors
2. Verify accounts exist and have proper types (Asset, Liability, etc.)
3. Check network connectivity

### Tests taking too long
**Problem**: Each AI call takes ~1-2 seconds  
**Solution**: Normal behavior. Run individual tests instead of full suite during development.

### Inconsistent results
**Problem**: Same test passes/fails randomly  
**Solution**: AI responses may vary slightly. Focus on critical validations (no input tax accounts).

## 📚 Further Reading

- [SST_MALAYSIA_GUIDE.md](../SST_MALAYSIA_GUIDE.md) - Complete SST accounting reference
- [MFRS_KPMG_GUIDANCE.md](../MFRS_KPMG_GUIDANCE.md) - MFRS standards and KPMG guidance
- [SST_TRANSACTION_TESTS.md](../SST_TRANSACTION_TESTS.md) - Detailed test case specifications

## 📞 Support

If tests consistently fail after reviewing documentation:
1. Review the SST Malaysia Guide for accounting principles
2. Check MFRS references for specific standards
3. Consult with KPMG advisor if treatment is unclear
4. File issue with detailed test failure logs

---

**Version**: 1.0  
**Last Updated**: 2024  
**Purpose**: Verify SST non-recoverable treatment compliance  
**Maintainer**: Accounting/Development Team
