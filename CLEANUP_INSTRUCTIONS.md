# 🧹 Legacy Documentation Cleanup Instructions

## Overview
This document lists legacy documentation files that should be removed before final deployment. These files were used during development but are no longer needed in production.

## Files to Remove (Legacy Documentation)

### Internal Analysis & Review Documents
- ❌ `ACCOUNT_MAPPING_ANALYSIS.md` - Internal technical analysis (information integrated into README)
- ❌ `CODE_AUDIT_HARDENING.md` - Internal security audit notes (consolidated into SECURITY.md)
- ❌ `CODE_QUALITY_REVIEW.md` - Internal code review notes (no longer needed)
- ❌ `FINAL_VALIDATION_REPORT.md` - Internal validation report (merged into README)

### Development & Testing Documentation
- ❌ `ONBOARDING_CLEANUP.md` - Internal cleanup notes from development
- ❌ `ONBOARDING_GUIDE.md` - Technical implementation guide (functionality is self-documenting)
- ❌ `SST_TEST_RUNNER_GUIDE.md` - Testing guide for SST feature
- ❌ `SST_TRANSACTION_TESTS.md` - Test case documentation
- ❌ `TESTING_CLOSED_PERIODS.md` - Test documentation for period validation
- ❌ `TEST_EXECUTION_GUIDE.md` - Test execution procedures

### Status Documents
- ❌ `READY_FOR_POSTING.md` - Internal status document (no longer needed)
- ❌ `MALAYSIAN_EXAMPLES.md` - Examples already integrated into main documentation

## Files to Keep (Essential)

### User Documentation
- ✅ `README.md` - Primary user-facing documentation with complete feature overview
- ✅ `PRD.md` - Product requirements document
- ✅ `MFRS_KPMG_GUIDANCE.md` - Malaysian accounting standards reference
- ✅ `SST_MALAYSIA_GUIDE.md` - SST compliance guide for Malaysian businesses

### Legal & Security
- ✅ `LICENSE` - MIT license (required)
- ✅ `SECURITY.md` - Security policies and reporting procedures

### Configuration Files
- ✅ All configuration files (package.json, tsconfig.json, etc.)

## How to Clean Up

### Option 1: Manual Deletion (Recommended for clarity)
```bash
# Navigate to project root
cd /workspaces/spark-template

# Remove legacy documentation
rm ACCOUNT_MAPPING_ANALYSIS.md
rm CODE_AUDIT_HARDENING.md
rm CODE_QUALITY_REVIEW.md
rm FINAL_VALIDATION_REPORT.md
rm MALAYSIAN_EXAMPLES.md
rm ONBOARDING_CLEANUP.md
rm ONBOARDING_GUIDE.md
rm READY_FOR_POSTING.md
rm SST_TEST_RUNNER_GUIDE.md
rm SST_TRANSACTION_TESTS.md
rm TESTING_CLOSED_PERIODS.md
rm TEST_EXECUTION_GUIDE.md

# Remove this instruction file after cleanup
rm CLEANUP_INSTRUCTIONS.md
```

### Option 2: Automated Script
```bash
#!/bin/bash
# cleanup-legacy.sh

LEGACY_FILES=(
  "ACCOUNT_MAPPING_ANALYSIS.md"
  "CODE_AUDIT_HARDENING.md"
  "CODE_QUALITY_REVIEW.md"
  "FINAL_VALIDATION_REPORT.md"
  "MALAYSIAN_EXAMPLES.md"
  "ONBOARDING_CLEANUP.md"
  "ONBOARDING_GUIDE.md"
  "READY_FOR_POSTING.md"
  "SST_TEST_RUNNER_GUIDE.md"
  "SST_TRANSACTION_TESTS.md"
  "TESTING_CLOSED_PERIODS.md"
  "TEST_EXECUTION_GUIDE.md"
)

for file in "${LEGACY_FILES[@]}"; do
  if [ -f "$file" ]; then
    rm "$file"
    echo "✓ Removed: $file"
  else
    echo "⊘ Not found: $file"
  fi
done

echo ""
echo "✅ Legacy documentation cleanup complete!"
echo ""
echo "Remaining documentation files:"
ls *.md
```

## Verification

After cleanup, your root directory should contain only these markdown files:
- `README.md`
- `PRD.md`
- `MFRS_KPMG_GUIDANCE.md`
- `SST_MALAYSIA_GUIDE.md`
- `SECURITY.md`
- `LICENSE` (not .md but important)

## Final Steps

1. Run the cleanup script or delete files manually
2. Verify remaining documentation is correct
3. Delete this `CLEANUP_INSTRUCTIONS.md` file
4. Commit changes: `git add -A && git commit -m "Remove legacy documentation"`
5. Application is ready for production deployment! 🚀

---

**Note:** This cleanup removes internal development documentation only. All user-facing features and functionality remain intact and fully operational.
