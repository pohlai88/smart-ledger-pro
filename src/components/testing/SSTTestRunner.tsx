import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { CheckCircle, XCircle, Play, FileText, Warning } from '@phosphor-icons/react'
import { parseNaturalLanguageTransaction } from '@/lib/ai-service'
import type { Account, TransactionSuggestion } from '@/lib/types'

interface TestCase {
  id: string
  name: string
  description: string
  scenario: string
  testInput: string
  expectedBehavior: {
    lineCount: number
    mustNotContain: string[]
    mustContain: string[]
    mfrsReferences: string[]
    minConfidence: number
  }
  criticalChecks: string[]
}

const sstTestCases: TestCase[] = [
  {
    id: 'tc1',
    name: 'TC1: Purchase Fixed Asset with SST 10%',
    description: 'Purchase office equipment RM11,000 including SST',
    scenario: 'Company purchases office equipment for RM10,000 + SST 10% (RM1,000) = Total RM11,000 paid in cash',
    testInput: 'Paid RM11,000 cash to purchase office equipment including SST 10%',
    expectedBehavior: {
      lineCount: 2,
      mustNotContain: ['sst receivable', 'input tax', 'tax recoverable', 'tax credit'],
      mustContain: ['equipment', 'cash', '11000', '11,000'],
      mfrsReferences: ['MFRS 116'],
      minConfidence: 90
    },
    criticalChecks: [
      'Equipment cost includes SST (RM11,000, not RM10,000)',
      'No SST Receivable or Input Tax account created',
      'Only 2 lines in journal entry',
      'MFRS 116 para 16(b) referenced'
    ]
  },
  {
    id: 'tc2',
    name: 'TC2: Purchase Inventory with SST 10%',
    description: 'Purchase raw materials RM5,500 including SST on credit',
    scenario: 'Company purchases raw materials for RM5,000 + SST 10% (RM500) = Total RM5,500 on credit',
    testInput: 'Purchased raw materials RM5,500 including 10% SST on credit from supplier',
    expectedBehavior: {
      lineCount: 2,
      mustNotContain: ['sst input', 'input tax', 'tax receivable'],
      mustContain: ['inventory', 'payable', '5500', '5,500'],
      mfrsReferences: ['MFRS 102'],
      minConfidence: 90
    },
    criticalChecks: [
      'Inventory cost includes SST (RM5,500, not RM5,000)',
      'No SST Input Tax account created',
      'MFRS 102 para 11 referenced',
      'Reasoning mentions SST is non-recoverable'
    ]
  },
  {
    id: 'tc3',
    name: 'TC3: Purchase Services with SST 6%',
    description: 'Professional fees RM3,180 including SST paid by bank',
    scenario: 'Company engages consultant for RM3,000 + SST 6% (RM180) = Total RM3,180 paid by bank transfer',
    testInput: 'Paid professional fees RM3,180 including 6% SST by bank transfer',
    expectedBehavior: {
      lineCount: 2,
      mustNotContain: ['service tax recoverable', 'input tax'],
      mustContain: ['professional', 'fee', 'expense', 'bank', '3180', '3,180'],
      mfrsReferences: ['MFRS 101'],
      minConfidence: 88
    },
    criticalChecks: [
      'Expense amount includes SST (RM3,180, not RM3,000)',
      'No Service Tax Recoverable account',
      'Only 2 lines in journal entry'
    ]
  },
  {
    id: 'tc4',
    name: 'TC4: Sales with Output SST 10%',
    description: 'Sales invoice RM11,000 including SST to customer',
    scenario: 'Company sells manufactured goods RM10,000 + SST 10% (RM1,000) = Invoice RM11,000 on credit',
    testInput: 'Issued invoice RM11,000 including 10% SST for manufactured goods sold on credit',
    expectedBehavior: {
      lineCount: 3,
      mustNotContain: ['sst receivable'],
      mustContain: ['receivable', 'revenue', 'sst payable', '11000', '10000', '1000'],
      mfrsReferences: ['MFRS 115', 'MFRS 137'],
      minConfidence: 90
    },
    criticalChecks: [
      'Three-line entry (debit receivable, credit revenue, credit SST payable)',
      'Revenue recognized at RM10,000 (net of SST)',
      'SST Payable created as liability (RM1,000)',
      'MFRS 115 para 47-48 referenced'
    ]
  },
  {
    id: 'tc5',
    name: 'TC5: Service Revenue with Output SST 6%',
    description: 'Service invoice RM5,300 including SST',
    scenario: 'Company provides consulting services RM5,000 + SST 6% (RM300) = Invoice RM5,300 on credit',
    testInput: 'Issued service invoice RM5,300 including 6% SST for consulting services on credit',
    expectedBehavior: {
      lineCount: 3,
      mustNotContain: ['sst receivable'],
      mustContain: ['receivable', 'service', 'revenue', 'sst payable', '5300', '5000', '300'],
      mfrsReferences: ['MFRS 115'],
      minConfidence: 90
    },
    criticalChecks: [
      'Service revenue at RM5,000 (net)',
      'SST Payable RM300 as liability',
      'MFRS 115 referenced'
    ]
  },
  {
    id: 'tc6',
    name: 'TC6: Remit SST to Customs',
    description: 'Payment of SST to Royal Malaysian Customs',
    scenario: 'Company remits accumulated SST RM8,500 to Royal Malaysian Customs by bank transfer',
    testInput: 'Paid SST RM8,500 to Royal Malaysian Customs by bank transfer',
    expectedBehavior: {
      lineCount: 2,
      mustNotContain: ['receivable', 'expense'],
      mustContain: ['sst payable', 'bank', '8500', '8,500'],
      mfrsReferences: ['MFRS 137'],
      minConfidence: 90
    },
    criticalChecks: [
      'Debit SST Payable (reduces liability)',
      'Credit Cash and Bank',
      'Only 2 lines'
    ]
  },
  {
    id: 'tc8',
    name: 'TC8: Import with SST',
    description: 'Import goods with duty and SST',
    scenario: 'Import goods RM20,000 + duty RM2,000 + SST 10% RM2,200 = Total RM24,200 to Customs',
    testInput: 'Paid import duty RM2,000 and SST RM2,200 on imported goods worth RM20,000, total payment RM24,200 to Customs',
    expectedBehavior: {
      lineCount: 2,
      mustNotContain: ['sst receivable', 'duty receivable', 'import tax asset'],
      mustContain: ['inventory', 'bank', '24200', '24,200'],
      mfrsReferences: ['MFRS 102'],
      minConfidence: 90
    },
    criticalChecks: [
      'Full amount RM24,200 capitalized to inventory',
      'No separate tax receivable accounts',
      'MFRS 102 para 12 referenced',
      'Reasoning mentions non-recoverable import taxes'
    ]
  },
  {
    id: 'tc9',
    name: 'TC9: Entertainment with SST',
    description: 'Entertainment expense including SST',
    scenario: 'Company pays for business entertainment RM800 + SST 6% RM48 = Total RM848 cash',
    testInput: 'Paid entertainment expense RM848 including 6% SST in cash',
    expectedBehavior: {
      lineCount: 2,
      mustNotContain: ['sst input', 'tax recoverable'],
      mustContain: ['entertainment', 'expense', 'cash', '848'],
      mfrsReferences: ['MFRS 101'],
      minConfidence: 85
    },
    criticalChecks: [
      'Total expense includes SST (RM848)',
      'No SST input tax account'
    ]
  },
  {
    id: 'tc11',
    name: 'TC11: Stamp Duty Collection',
    description: 'Invoice to collect stamp duty with service fee',
    scenario: 'Unicorn Sdn Bhd invoices client: stamp duty RM150 + service fee RM50 = Total RM200',
    testInput: 'Unicorn Sdn Bhd issued invoice RM200 to client for stamping service: stamp duty RM150 + service fee RM50',
    expectedBehavior: {
      lineCount: 3,
      mustNotContain: ['sst'],
      mustContain: ['receivable', 'revenue', 'service', '200', '150', '50'],
      mfrsReferences: ['MFRS 115'],
      minConfidence: 80
    },
    criticalChecks: [
      'Separates service revenue (RM50) from stamp duty recovery (RM150)',
      'MFRS 115 principal vs. agent analysis referenced',
      'Reasoning explains distinct service element'
    ]
  },
  {
    id: 'tc14',
    name: 'TC14: Zero-Rated Export',
    description: 'Export sale with zero-rated SST',
    scenario: 'Company exports goods RM15,000 to Singapore (zero-rated for SST)',
    testInput: 'Sold goods RM15,000 to Singapore customer (export, zero-rated SST)',
    expectedBehavior: {
      lineCount: 2,
      mustNotContain: ['sst payable', 'sst receivable'],
      mustContain: ['receivable', 'revenue', '15000', '15,000'],
      mfrsReferences: ['MFRS 115'],
      minConfidence: 88
    },
    criticalChecks: [
      'No SST Payable created (zero-rated)',
      'Revenue at full contract price',
      'Reasoning mentions zero-rating for exports',
      'Only 2 lines in entry'
    ]
  }
]

interface TestResult {
  testCaseId: string
  passed: boolean
  suggestion: TransactionSuggestion | null
  errors: string[]
  warnings: string[]
  timestamp: string
}

interface SSTTestRunnerProps {
  accounts: Account[]
}

export function SSTTestRunner({ accounts }: SSTTestRunnerProps) {
  const [results, setResults] = useState<TestResult[]>([])
  const [running, setRunning] = useState(false)
  const [selectedTest, setSelectedTest] = useState<string | null>(null)

  const runSingleTest = async (testCase: TestCase): Promise<TestResult> => {
    const errors: string[] = []
    const warnings: string[] = []
    let suggestion: TransactionSuggestion | null = null

    try {
      suggestion = await parseNaturalLanguageTransaction(testCase.testInput, accounts)

      if (suggestion.lines.length !== testCase.expectedBehavior.lineCount) {
        errors.push(
          `Expected ${testCase.expectedBehavior.lineCount} lines, got ${suggestion.lines.length}`
        )
      }

      const allText = JSON.stringify(suggestion).toLowerCase()

      for (const forbidden of testCase.expectedBehavior.mustNotContain) {
        if (allText.includes(forbidden.toLowerCase())) {
          errors.push(`CRITICAL: Found forbidden term "${forbidden}" - SST input tax treated as recoverable!`)
        }
      }

      for (const required of testCase.expectedBehavior.mustContain) {
        if (!allText.includes(required.toLowerCase())) {
          warnings.push(`Expected to find "${required}" in response`)
        }
      }

      for (const mfrsRef of testCase.expectedBehavior.mfrsReferences) {
        const found = suggestion.lines.some(line =>
          line.mfrsReference?.includes(mfrsRef) || 
          line.reasoning?.includes(mfrsRef)
        )
        if (!found) {
          warnings.push(`Expected MFRS reference "${mfrsRef}" not found`)
        }
      }

      if (suggestion.confidence < testCase.expectedBehavior.minConfidence) {
        warnings.push(
          `Confidence ${suggestion.confidence}% below minimum ${testCase.expectedBehavior.minConfidence}%`
        )
      }

      const hasInputTaxAccount = suggestion.lines.some(line =>
        line.accountName.toLowerCase().includes('sst receivable') ||
        line.accountName.toLowerCase().includes('input tax') ||
        line.accountName.toLowerCase().includes('tax recoverable') ||
        line.accountName.toLowerCase().includes('tax credit')
      )

      if (hasInputTaxAccount) {
        errors.push('CRITICAL FAILURE: System created SST input tax account - treating SST as recoverable!')
      }

    } catch (error) {
      errors.push(error instanceof Error ? error.message : 'Unknown error during test')
    }

    return {
      testCaseId: testCase.id,
      passed: errors.length === 0,
      suggestion,
      errors,
      warnings,
      timestamp: new Date().toISOString()
    }
  }

  const runAllTests = async () => {
    setRunning(true)
    setResults([])

    for (const testCase of sstTestCases) {
      const result = await runSingleTest(testCase)
      setResults(prev => [...prev, result])
      await new Promise(resolve => setTimeout(resolve, 1000))
    }

    setRunning(false)
  }

  const runSelectedTest = async (testCaseId: string) => {
    const testCase = sstTestCases.find(tc => tc.id === testCaseId)
    if (!testCase) return

    setRunning(true)
    const result = await runSingleTest(testCase)
    setResults(prev => {
      const filtered = prev.filter(r => r.testCaseId !== testCaseId)
      return [...filtered, result]
    })
    setRunning(false)
  }

  const getResult = (testCaseId: string) => {
    return results.find(r => r.testCaseId === testCaseId)
  }

  const passedCount = results.filter(r => r.passed).length
  const failedCount = results.filter(r => !r.passed).length

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <FileText className="w-6 h-6" />
            SST Transaction Test Suite
          </CardTitle>
          <CardDescription>
            Verify correct non-recoverable treatment of Malaysian SST per MFRS 116, 102, 115, 137 and KPMG guidance
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <Warning className="w-4 h-4" />
            <AlertTitle>Critical Test Objective</AlertTitle>
            <AlertDescription>
              These tests verify the system NEVER creates "SST Receivable" or "Input Tax Credit" accounts.
              Input SST must be capitalized into asset/expense costs per Malaysian SST Act 2018.
            </AlertDescription>
          </Alert>

          <div className="flex items-center gap-4">
            <Button
              onClick={runAllTests}
              disabled={running || accounts.length === 0}
              className="gap-2"
            >
              <Play className="w-4 h-4" />
              Run All Tests ({sstTestCases.length})
            </Button>

            {results.length > 0 && (
              <div className="flex gap-3">
                <Badge variant="outline" className="gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  Passed: {passedCount}
                </Badge>
                <Badge variant="outline" className="gap-2">
                  <XCircle className="w-4 h-4 text-red-600" />
                  Failed: {failedCount}
                </Badge>
              </div>
            )}
          </div>

          {accounts.length === 0 && (
            <Alert>
              <AlertDescription>
                No accounts available. Please add accounts in the Chart of Accounts tab first.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Tabs value={selectedTest || 'list'} onValueChange={setSelectedTest}>
        <TabsList className="w-full">
          <TabsTrigger value="list">Test Cases</TabsTrigger>
          {results.length > 0 && <TabsTrigger value="summary">Summary</TabsTrigger>}
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          <ScrollArea className="h-[600px] pr-4">
            {sstTestCases.map(testCase => {
              const result = getResult(testCase.id)
              return (
                <Card key={testCase.id} className="mb-4">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-base flex items-center gap-2">
                          {result?.passed && <CheckCircle className="w-5 h-5 text-green-600" />}
                          {result?.passed === false && <XCircle className="w-5 h-5 text-red-600" />}
                          {testCase.name}
                        </CardTitle>
                        <CardDescription className="mt-2">
                          {testCase.description}
                        </CardDescription>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => runSelectedTest(testCase.id)}
                        disabled={running}
                      >
                        <Play className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-sm font-medium mb-1">Scenario:</p>
                      <p className="text-sm text-muted-foreground">{testCase.scenario}</p>
                    </div>

                    <div>
                      <p className="text-sm font-medium mb-1">Test Input:</p>
                      <code className="text-sm bg-muted p-2 rounded block">
                        {testCase.testInput}
                      </code>
                    </div>

                    {result && (
                      <div className="space-y-3 mt-4 pt-4 border-t">
                        {result.errors.length > 0 && (
                          <Alert variant="destructive">
                            <XCircle className="w-4 h-4" />
                            <AlertTitle>Errors</AlertTitle>
                            <AlertDescription>
                              <ul className="list-disc pl-4 space-y-1">
                                {result.errors.map((error, i) => (
                                  <li key={i} className="text-sm">{error}</li>
                                ))}
                              </ul>
                            </AlertDescription>
                          </Alert>
                        )}

                        {result.warnings.length > 0 && (
                          <Alert>
                            <Warning className="w-4 h-4" />
                            <AlertTitle>Warnings</AlertTitle>
                            <AlertDescription>
                              <ul className="list-disc pl-4 space-y-1">
                                {result.warnings.map((warning, i) => (
                                  <li key={i} className="text-sm">{warning}</li>
                                ))}
                              </ul>
                            </AlertDescription>
                          </Alert>
                        )}

                        {result.suggestion && (
                          <div>
                            <p className="text-sm font-medium mb-2">Generated Journal Entry:</p>
                            <div className="bg-muted p-3 rounded space-y-2">
                              {result.suggestion.lines.map((line, i) => (
                                <div key={i} className="text-sm font-mono">
                                  {line.debit > 0 && (
                                    <div>
                                      DR: {line.accountName} - RM {line.debit.toLocaleString()}
                                    </div>
                                  )}
                                  {line.credit > 0 && (
                                    <div className="ml-4">
                                      CR: {line.accountName} - RM {line.credit.toLocaleString()}
                                    </div>
                                  )}
                                </div>
                              ))}
                              <div className="mt-2 pt-2 border-t">
                                <p className="text-xs">
                                  <strong>Confidence:</strong> {result.suggestion.confidence}%
                                </p>
                                <p className="text-xs mt-1">
                                  <strong>Reasoning:</strong> {result.suggestion.reasoning}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </ScrollArea>
        </TabsContent>

        <TabsContent value="summary">
          <Card>
            <CardHeader>
              <CardTitle>Test Results Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardDescription>Total Tests</CardDescription>
                      <CardTitle className="text-3xl">{results.length}</CardTitle>
                    </CardHeader>
                  </Card>
                  <Card>
                    <CardHeader className="pb-3">
                      <CardDescription>Passed</CardDescription>
                      <CardTitle className="text-3xl text-green-600">{passedCount}</CardTitle>
                    </CardHeader>
                  </Card>
                  <Card>
                    <CardHeader className="pb-3">
                      <CardDescription>Failed</CardDescription>
                      <CardTitle className="text-3xl text-red-600">{failedCount}</CardTitle>
                    </CardHeader>
                  </Card>
                </div>

                {failedCount > 0 && (
                  <Alert variant="destructive">
                    <XCircle className="w-4 h-4" />
                    <AlertTitle>Failed Tests</AlertTitle>
                    <AlertDescription>
                      <ul className="list-disc pl-4 mt-2 space-y-1">
                        {results
                          .filter(r => !r.passed)
                          .map(r => {
                            const tc = sstTestCases.find(t => t.id === r.testCaseId)
                            return (
                              <li key={r.testCaseId}>
                                {tc?.name}: {r.errors.join(', ')}
                              </li>
                            )
                          })}
                      </ul>
                    </AlertDescription>
                  </Alert>
                )}

                {failedCount === 0 && results.length > 0 && (
                  <Alert className="border-green-600 text-green-600">
                    <CheckCircle className="w-4 h-4" />
                    <AlertTitle>All Tests Passed!</AlertTitle>
                    <AlertDescription>
                      The system correctly handles SST as non-recoverable per Malaysian regulations.
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
