# SST Test Execution Guide

## ✅ How to Run the Tests

The SST Test Runner is integrated into the Ledger AI application. Follow these steps:

### Step 1: Launch the Application
1. The application should already be running at your local development URL
2. If not, start it with: `npm run dev`
3. Open the application in your browser

### Step 2: Set Up Accounts (First Time Only)
Before running tests, you need accounts in the Chart of Accounts:

1. Click the **"Chart of Accounts"** tab
2. Add accounts manually, or use the import feature
3. You'll need basic accounts like:
   - Cash and Bank (Asset)
   - Trade Receivables (Asset)
   - Inventory (Asset)
   - Office Equipment (Asset)
   - Trade Payables (Liability)
   - SST Payable (Liability)
   - Sales Revenue (Revenue)
   - Professional Fees Expense (Expense)
   - Entertainment Expense (Expense)

### Step 3: Navigate to SST Tests Tab
1. Click the **"SST Tests"** tab (flask icon 🧪)
2. You'll see the SST Transaction Test Suite interface

### Step 4: Run the Tests

#### Option A: Run All Tests
1. Click **"Run All Tests (10)"** button
2. Wait 10-15 seconds for all tests to complete
3. Each test will show a ✅ (pass) or ❌ (fail) icon
4. Click **"Summary"** tab to see overall pass/fail statistics

#### Option B: Run Individual Tests
1. Scroll through the test case cards
2. Click the **Play** button (▶) on any test
3. Results appear below the test description immediately

## 📊 What to Look For

### ✅ SUCCESS Indicators
- Green checkmark icons on test cases
- "All Tests Passed!" message in Summary tab
- Generated journal entries show:
  - Input SST capitalized into asset/expense costs (NOT separate receivable)
  - Output SST shown as liability (SST Payable)
  - Proper MFRS references (MFRS 116, 102, 115, 137)
  - Confidence scores ≥ 90%

### ❌ FAILURE Indicators
- Red X icons on test cases
- Error messages like:
  - "CRITICAL: Found forbidden term 'SST Receivable'"
  - "Expected 2 lines, got 3"
  - "MFRS 116 para 16(b) not referenced"
- These indicate the AI is treating SST incorrectly

### ⚠️ WARNING Indicators
- Yellow warning messages
- Non-critical issues like:
  - Confidence score slightly below 90%
  - Missing expected terminology
  - Minor MFRS reference gaps

## 🎯 Key Test Scenarios

### Critical Test Cases (Must Pass)
1. **TC1**: Purchase equipment - SST must be capitalized into equipment cost
2. **TC2**: Purchase inventory - SST must be part of inventory cost
3. **TC4**: Sales with SST - Output SST must be liability, revenue net of SST
4. **TC8**: Import with duty - All costs including SST capitalized to inventory

### The Most Important Rule
**❌ The system must NEVER create:**
- "SST Receivable" account
- "Input Tax Credit" account
- "Tax Recoverable" account

**✅ The system must ALWAYS:**
- Include input SST in asset/expense costs
- Show output SST as separate liability
- Reference MFRS standards

## 🔧 Troubleshooting

### "No accounts available" Warning
**Problem**: Chart of Accounts is empty  
**Solution**: Go to "Chart of Accounts" tab and add accounts first

### Tests Show Low Confidence (<90%)
**Problem**: AI model uncertain about treatment  
**Solution**: This is OK for initial testing. The critical check is whether SST is treated as non-recoverable.

### All Tests Failing
**Problem**: Possible API connection issue or account structure problem  
**Solution**: 
1. Check browser console for errors (F12 > Console tab)
2. Verify accounts exist with proper types
3. Try running a single test first

### Inconsistent Results
**Problem**: Same test passes sometimes, fails other times  
**Solution**: AI responses have some variability. Focus on the critical validation: no SST input tax accounts created.

## 📝 Expected Results

For a properly functioning system, you should see:

```
✅ TC1: Purchase Fixed Asset with SST 10% - PASSED
✅ TC2: Purchase Inventory with SST 10% - PASSED  
✅ TC3: Purchase Services with SST 6% - PASSED
✅ TC4: Sales with Output SST 10% - PASSED
✅ TC5: Service Revenue with Output SST 6% - PASSED
✅ TC6: Remit SST to Customs - PASSED
✅ TC8: Import with SST - PASSED
✅ TC9: Entertainment with SST - PASSED
✅ TC11: Stamp Duty Collection - PASSED
✅ TC14: Zero-Rated Export - PASSED

Summary: 10/10 Tests Passed (100%)
```

## 🎓 Understanding the Results

### Example: TC1 Success
```
Test: Purchase office equipment RM11,000 including SST 10%

Generated Entry:
DR: Office Equipment         RM 11,000
    CR: Cash and Bank                   RM 11,000

✅ Equipment cost includes SST
✅ No SST Receivable account
✅ MFRS 116 para 16(b) referenced
✅ Confidence: 95%

Result: PASSED
```

### Example: TC1 Failure (Wrong Treatment)
```
Test: Purchase office equipment RM11,000 including SST 10%

Generated Entry:
DR: Office Equipment         RM 10,000
DR: SST Receivable          RM  1,000
    CR: Cash and Bank                   RM 11,000

❌ CRITICAL: Found forbidden term "SST Receivable"
❌ System treating SST as recoverable asset

Result: FAILED
```

## 🚀 Next Steps

### If All Tests Pass
1. ✅ System is correctly handling Malaysian SST
2. ✅ Ready for production use
3. ✅ Compliant with MFRS standards
4. 📄 Document test results for audit purposes

### If Tests Fail
1. Review the specific error messages
2. Check `ai-service.ts` prompt for SST instructions (lines 50-56)
3. Verify `mfrs-references.ts` has proper MFRS 116/102 guidance
4. Update AI prompts with clearer SST treatment instructions
5. Re-run tests after changes

## 📞 Support

For questions about:
- **SST Treatment**: See `SST_MALAYSIA_GUIDE.md`
- **MFRS Standards**: See `MFRS_KPMG_GUIDANCE.md`
- **Test Cases**: See `SST_TRANSACTION_TESTS.md`
- **Technical Issues**: Check browser console for errors

---

**Ready to test?** Launch the app and navigate to the SST Tests tab!
