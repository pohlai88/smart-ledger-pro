import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Sparkle, 
  CheckCircle, 
  XCircle, 
  Play, 
  Target,
  ChartBar,
  ListChecks,
  Info
} from '@phosphor-icons/react'
import { toast } from 'sonner'
import type { Account, AccountMapping } from '@/lib/types'
import { suggestAccountMappings } from '@/lib/ai-service'
import { validateMappings, getMappingStatistics } from '@/lib/mapping-validation'
import { calculateConfidenceColor } from '@/lib/accounting'

interface TestScenario {
  id: string
  name: string
  description: string
  oldAccounts: Array<{ code: string; name: string; type: string }>
  expectedMappings: Array<{ 
    oldCode: string
    expectedNewCode: string
    expectedReasoning: string
  }>
  difficulty: 'easy' | 'medium' | 'hard'
  focus: string
}

const testScenarios: TestScenario[] = [
  {
    id: 'terminology-variants',
    name: 'Terminology Variations',
    description: 'Tests ability to match semantically equivalent accounts with different terminology',
    difficulty: 'easy',
    focus: 'Semantic equivalence recognition',
    oldAccounts: [
      { code: 'OLD-1010', name: 'Sundry Debtors', type: 'Asset' },
      { code: 'OLD-2010', name: 'Sundry Creditors', type: 'Liability' },
      { code: 'OLD-1020', name: 'Stock in Trade', type: 'Asset' },
      { code: 'OLD-3010', name: 'P&L Account', type: 'Equity' },
    ],
    expectedMappings: [
      { 
        oldCode: 'OLD-1010', 
        expectedNewCode: '1220',
        expectedReasoning: 'Sundry Debtors is the traditional UK/Malaysian term for Trade Receivables'
      },
      { 
        oldCode: 'OLD-2010', 
        expectedNewCode: '2110',
        expectedReasoning: 'Sundry Creditors is equivalent to Trade Payables'
      },
      { 
        oldCode: 'OLD-1020', 
        expectedNewCode: '1330',
        expectedReasoning: 'Stock in Trade is traditional terminology for Inventory'
      },
      { 
        oldCode: 'OLD-3010', 
        expectedNewCode: '3200',
        expectedReasoning: 'P&L Account represents accumulated profits (Retained Earnings)'
      },
    ]
  },
  {
    id: 'legacy-to-modern',
    name: 'Legacy to Modern Standards',
    description: 'Maps outdated account names to current MFRS-compliant terminology',
    difficulty: 'medium',
    focus: 'Standard compliance and modernization',
    oldAccounts: [
      { code: 'LEGACY-150', name: 'Fixed Assets', type: 'Asset' },
      { code: 'LEGACY-160', name: 'Provision for Bad Debts', type: 'Asset' },
      { code: 'LEGACY-210', name: 'Bank Overdraft', type: 'Liability' },
      { code: 'LEGACY-310', name: 'Capital Account', type: 'Equity' },
    ],
    expectedMappings: [
      { 
        oldCode: 'LEGACY-150', 
        expectedNewCode: '1510',
        expectedReasoning: 'Fixed Assets is legacy term for Property, Plant & Equipment per MFRS 116'
      },
      { 
        oldCode: 'LEGACY-160', 
        expectedNewCode: '1290',
        expectedReasoning: 'Provision for Bad Debts updated to Loss Allowance per MFRS 9 ECL model'
      },
      { 
        oldCode: 'LEGACY-210', 
        expectedNewCode: '2310',
        expectedReasoning: 'Bank Overdraft is a form of short-term borrowing'
      },
      { 
        oldCode: 'LEGACY-310', 
        expectedNewCode: '3100',
        expectedReasoning: 'Capital Account represents Share Capital in corporate entities'
      },
    ]
  },
  {
    id: 'ambiguous-accounts',
    name: 'Ambiguous & Complex Cases',
    description: 'Tests AI reasoning with vague or multi-purpose account names',
    difficulty: 'hard',
    focus: 'Contextual reasoning and best-match selection',
    oldAccounts: [
      { code: 'AMB-001', name: 'Deposits', type: 'Asset' },
      { code: 'AMB-002', name: 'Advances', type: 'Asset' },
      { code: 'AMB-003', name: 'Provisions', type: 'Liability' },
      { code: 'AMB-004', name: 'Accruals', type: 'Liability' },
    ],
    expectedMappings: [
      { 
        oldCode: 'AMB-001', 
        expectedNewCode: '1410',
        expectedReasoning: 'Deposits could be security deposits (asset) - requires judgment'
      },
      { 
        oldCode: 'AMB-002', 
        expectedNewCode: '1430',
        expectedReasoning: 'Advances as asset likely represents prepayments or advances to suppliers'
      },
      { 
        oldCode: 'AMB-003', 
        expectedNewCode: '2420',
        expectedReasoning: 'Provisions represent obligations requiring estimation per MFRS 137'
      },
      { 
        oldCode: 'AMB-004', 
        expectedNewCode: '2210',
        expectedReasoning: 'Accruals represent accrued expenses (unpaid obligations)'
      },
    ]
  },
  {
    id: 'cross-regional',
    name: 'Cross-Regional Terminology',
    description: 'Maps UK/Australian/US terminology to Malaysian standards',
    difficulty: 'medium',
    focus: 'International accounting terminology',
    oldAccounts: [
      { code: 'UK-100', name: 'Debtors Control Account', type: 'Asset' },
      { code: 'US-200', name: 'Accounts Receivable', type: 'Asset' },
      { code: 'AU-300', name: 'Plant and Equipment', type: 'Asset' },
      { code: 'UK-400', name: 'Creditors Control Account', type: 'Liability' },
    ],
    expectedMappings: [
      { 
        oldCode: 'UK-100', 
        expectedNewCode: '1220',
        expectedReasoning: 'UK terminology for Trade Receivables control account'
      },
      { 
        oldCode: 'US-200', 
        expectedNewCode: '1220',
        expectedReasoning: 'US terminology, same substance as Trade Receivables'
      },
      { 
        oldCode: 'AU-300', 
        expectedNewCode: '1510',
        expectedReasoning: 'Australian term for PPE under AASB 116 (equiv. to MFRS 116)'
      },
      { 
        oldCode: 'UK-400', 
        expectedNewCode: '2110',
        expectedReasoning: 'UK control account for Trade Payables'
      },
    ]
  },
  {
    id: 'type-consistency',
    name: 'Account Type Integrity',
    description: 'Validates that AI never maps across different account types',
    difficulty: 'easy',
    focus: 'Type validation and accounting principles',
    oldAccounts: [
      { code: 'TYPE-A1', name: 'Current Assets', type: 'Asset' },
      { code: 'TYPE-L1', name: 'Current Liabilities', type: 'Liability' },
      { code: 'TYPE-E1', name: 'Operating Expenses', type: 'Expense' },
      { code: 'TYPE-R1', name: 'Sales Revenue', type: 'Revenue' },
    ],
    expectedMappings: [
      { 
        oldCode: 'TYPE-A1', 
        expectedNewCode: '1110',
        expectedReasoning: 'Must map Asset to Asset - never cross types'
      },
      { 
        oldCode: 'TYPE-L1', 
        expectedNewCode: '2110',
        expectedReasoning: 'Must map Liability to Liability - accounting equation integrity'
      },
      { 
        oldCode: 'TYPE-E1', 
        expectedNewCode: '5110',
        expectedReasoning: 'Must map Expense to Expense - P&L classification'
      },
      { 
        oldCode: 'TYPE-R1', 
        expectedNewCode: '4100',
        expectedReasoning: 'Must map Revenue to Revenue - income statement structure'
      },
    ]
  }
]

interface TestResult {
  scenarioId: string
  mappings: AccountMapping[]
  correctCount: number
  totalCount: number
  accuracy: number
  averageConfidence: number
  typeErrors: number
  executionTime: number
  validationErrors: number
  validationWarnings: number
}

interface AccuracyDemoProps {
  accounts: Account[]
}

export function AccuracyDemo({ accounts }: AccuracyDemoProps) {
  const [results, setResults] = useState<TestResult[]>([])
  const [running, setRunning] = useState(false)
  const [currentScenario, setCurrentScenario] = useState<string | null>(null)

  const runScenarioTest = async (scenario: TestScenario): Promise<TestResult> => {
    const startTime = Date.now()
    
    const mappings = await suggestAccountMappings(scenario.oldAccounts, accounts, true)
    
    const executionTime = Date.now() - startTime
    
    const validation = validateMappings(mappings, scenario.oldAccounts, accounts)
    
    let correctCount = 0
    for (const expected of scenario.expectedMappings) {
      const actualMapping = mappings.find(m => m.oldAccountCode === expected.oldCode)
      if (actualMapping && actualMapping.newAccountCode === expected.expectedNewCode) {
        correctCount++
      }
    }
    
    const typeErrors = validation.errors.filter(e => e.field === 'type-mismatch').length
    
    const stats = getMappingStatistics(mappings)
    
    return {
      scenarioId: scenario.id,
      mappings,
      correctCount,
      totalCount: scenario.expectedMappings.length,
      accuracy: (correctCount / scenario.expectedMappings.length) * 100,
      averageConfidence: stats.averageConfidence,
      typeErrors,
      executionTime,
      validationErrors: validation.errors.length,
      validationWarnings: validation.warnings.length
    }
  }

  const runAllScenarios = async () => {
    if (accounts.length === 0) {
      toast.error('Please add accounts to Chart of Accounts first')
      return
    }

    setRunning(true)
    setResults([])

    for (const scenario of testScenarios) {
      setCurrentScenario(scenario.id)
      try {
        const result = await runScenarioTest(scenario)
        setResults(prev => [...prev, result])
        toast.success(`Completed: ${scenario.name}`)
      } catch (error) {
        toast.error(`Failed: ${scenario.name}`)
        if (import.meta.env.DEV) {
          console.error(error)
        }
      }
      await new Promise(resolve => setTimeout(resolve, 500))
    }

    setCurrentScenario(null)
    setRunning(false)
    toast.success('All accuracy tests completed!')
  }

  const runSingleScenario = async (scenarioId: string) => {
    if (accounts.length === 0) {
      toast.error('Please add accounts to Chart of Accounts first')
      return
    }

    const scenario = testScenarios.find(s => s.id === scenarioId)
    if (!scenario) return

    setRunning(true)
    setCurrentScenario(scenarioId)

    try {
      const result = await runScenarioTest(scenario)
      setResults(prev => {
        const filtered = prev.filter(r => r.scenarioId !== scenarioId)
        return [...filtered, result]
      })
      toast.success(`Test completed: ${scenario.name}`)
    } catch (error) {
      toast.error(`Test failed: ${scenario.name}`)
      if (import.meta.env.DEV) {
        console.error(error)
      }
    }

    setCurrentScenario(null)
    setRunning(false)
  }

  const overallStats = results.length > 0 ? {
    totalTests: results.length,
    totalMappings: results.reduce((sum, r) => sum + r.totalCount, 0),
    correctMappings: results.reduce((sum, r) => sum + r.correctCount, 0),
    overallAccuracy: (results.reduce((sum, r) => sum + r.correctCount, 0) / 
                      results.reduce((sum, r) => sum + r.totalCount, 0)) * 100,
    avgConfidence: results.reduce((sum, r) => sum + r.averageConfidence, 0) / results.length,
    avgExecutionTime: results.reduce((sum, r) => sum + r.executionTime, 0) / results.length,
    totalTypeErrors: results.reduce((sum, r) => sum + r.typeErrors, 0),
    totalValidationErrors: results.reduce((sum, r) => sum + r.validationErrors, 0)
  } : null

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="flex items-center gap-3">
                <Target className="w-6 h-6" />
                Mapping Accuracy Demonstration
              </CardTitle>
              <CardDescription className="mt-2">
                Comprehensive test suite demonstrating AI mapping accuracy across various scenarios
              </CardDescription>
            </div>
            <Button
              onClick={runAllScenarios}
              disabled={running || accounts.length === 0}
              className="gap-2"
            >
              <Play className="w-4 h-4" />
              Run All Tests
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Alert>
            <Info className="w-4 h-4" />
            <AlertTitle>What This Demonstrates</AlertTitle>
            <AlertDescription className="text-sm space-y-2">
              <p>This test suite validates the AI mapping engine's ability to:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Recognize semantic equivalence across different terminology</li>
                <li>Map legacy accounts to modern MFRS-compliant accounts</li>
                <li>Handle ambiguous account names with contextual reasoning</li>
                <li>Maintain account type integrity (never map Asset→Liability, etc.)</li>
                <li>Provide high-confidence matches with detailed reasoning</li>
              </ul>
            </AlertDescription>
          </Alert>

          {accounts.length === 0 && (
            <Alert className="mt-4">
              <AlertDescription>
                Please add accounts in the Chart of Accounts tab before running accuracy tests.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {overallStats && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ChartBar className="w-5 h-5" />
              Overall Accuracy Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Overall Accuracy</p>
                <p className={`text-3xl font-bold ${calculateConfidenceColor(overallStats.overallAccuracy)}`}>
                  {overallStats.overallAccuracy.toFixed(1)}%
                </p>
                <Progress value={overallStats.overallAccuracy} className="h-2" />
              </div>
              
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Avg Confidence</p>
                <p className={`text-3xl font-bold ${calculateConfidenceColor(overallStats.avgConfidence)}`}>
                  {overallStats.avgConfidence.toFixed(0)}%
                </p>
                <Progress value={overallStats.avgConfidence} className="h-2" />
              </div>
              
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Correct Mappings</p>
                <p className="text-3xl font-bold text-green-600">
                  {overallStats.correctMappings}/{overallStats.totalMappings}
                </p>
                <p className="text-xs text-muted-foreground">
                  Across {overallStats.totalTests} scenarios
                </p>
              </div>
              
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Avg Time</p>
                <p className="text-3xl font-bold">
                  {(overallStats.avgExecutionTime / 1000).toFixed(1)}s
                </p>
                <p className="text-xs text-muted-foreground">
                  Per scenario
                </p>
              </div>
            </div>

            {overallStats.totalTypeErrors === 0 && (
              <Alert className="mt-4 border-green-600 bg-green-50">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <AlertTitle className="text-green-600">Perfect Type Integrity</AlertTitle>
                <AlertDescription className="text-green-600">
                  Zero account type mismatches detected. The AI correctly maintains accounting equation integrity.
                </AlertDescription>
              </Alert>
            )}

            {overallStats.totalTypeErrors > 0 && (
              <Alert variant="destructive" className="mt-4">
                <XCircle className="w-4 h-4" />
                <AlertTitle>Type Errors Detected</AlertTitle>
                <AlertDescription>
                  {overallStats.totalTypeErrors} account type mismatch(es) found. Review results below.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="scenarios" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="scenarios">
            <ListChecks className="w-4 h-4 mr-2" />
            Test Scenarios
          </TabsTrigger>
          <TabsTrigger value="results" disabled={results.length === 0}>
            <ChartBar className="w-4 h-4 mr-2" />
            Detailed Results
          </TabsTrigger>
        </TabsList>

        <TabsContent value="scenarios" className="space-y-4">
          <ScrollArea className="h-[600px] pr-4">
            {testScenarios.map(scenario => {
              const result = results.find(r => r.scenarioId === scenario.id)
              const isRunning = currentScenario === scenario.id

              return (
                <Card key={scenario.id} className="mb-4">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <CardTitle className="text-base">{scenario.name}</CardTitle>
                          <Badge variant={
                            scenario.difficulty === 'easy' ? 'default' :
                            scenario.difficulty === 'medium' ? 'secondary' : 'destructive'
                          }>
                            {scenario.difficulty}
                          </Badge>
                          {result && (
                            <Badge variant={result.accuracy >= 80 ? 'default' : 'destructive'}>
                              {result.accuracy.toFixed(0)}% Accuracy
                            </Badge>
                          )}
                        </div>
                        <CardDescription className="mt-2">
                          {scenario.description}
                        </CardDescription>
                        <p className="text-xs text-muted-foreground mt-1">
                          <strong>Focus:</strong> {scenario.focus}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => runSingleScenario(scenario.id)}
                        disabled={running || accounts.length === 0}
                      >
                        {isRunning ? (
                          <Sparkle className="w-4 h-4 animate-pulse" />
                        ) : (
                          <Play className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </CardHeader>
                  
                  {result && (
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                          <p className="text-2xl font-bold text-green-600">
                            {result.correctCount}
                          </p>
                          <p className="text-xs text-muted-foreground">Correct</p>
                        </div>
                        <div>
                          <p className={`text-2xl font-bold ${calculateConfidenceColor(result.averageConfidence)}`}>
                            {result.averageConfidence}%
                          </p>
                          <p className="text-xs text-muted-foreground">Confidence</p>
                        </div>
                        <div>
                          <p className="text-2xl font-bold">
                            {(result.executionTime / 1000).toFixed(1)}s
                          </p>
                          <p className="text-xs text-muted-foreground">Time</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-sm font-medium">Mappings:</p>
                        {scenario.expectedMappings.map((expected, idx) => {
                          const actual = result.mappings.find(m => m.oldAccountCode === expected.oldCode)
                          const isCorrect = actual?.newAccountCode === expected.expectedNewCode
                          
                          return (
                            <div key={idx} className="flex items-start gap-2 text-sm p-2 bg-muted/50 rounded">
                              {isCorrect ? (
                                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                              ) : (
                                <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                              )}
                              <div className="flex-1">
                                <p className="font-mono">
                                  {expected.oldCode} → {actual?.newAccountCode || 'NOT MAPPED'}
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                  Expected: {expected.expectedNewCode} | 
                                  {actual && ` Confidence: ${actual.confidence}%`}
                                </p>
                                {actual?.notes && (
                                  <p className="text-xs text-muted-foreground mt-1 italic">
                                    {actual.notes}
                                  </p>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </CardContent>
                  )}
                </Card>
              )
            })}
          </ScrollArea>
        </TabsContent>

        <TabsContent value="results" className="space-y-4">
          <ScrollArea className="h-[600px] pr-4">
            {results.map(result => {
              const scenario = testScenarios.find(s => s.id === result.scenarioId)
              if (!scenario) return null

              return (
                <Card key={result.scenarioId} className="mb-4">
                  <CardHeader>
                    <CardTitle className="text-base">{scenario.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Accuracy:</span>
                        <span className={`ml-2 font-bold ${calculateConfidenceColor(result.accuracy)}`}>
                          {result.accuracy.toFixed(1)}%
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Avg Confidence:</span>
                        <span className={`ml-2 font-bold ${calculateConfidenceColor(result.averageConfidence)}`}>
                          {result.averageConfidence}%
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Type Errors:</span>
                        <span className={`ml-2 font-bold ${result.typeErrors === 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {result.typeErrors}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Execution Time:</span>
                        <span className="ml-2 font-bold">
                          {(result.executionTime / 1000).toFixed(2)}s
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm font-medium">All Mappings Generated:</p>
                      {result.mappings.map(mapping => (
                        <div key={mapping.id} className="text-xs p-2 bg-muted rounded space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-mono">
                              {mapping.oldAccountCode} → {mapping.newAccountCode}
                            </span>
                            <Badge 
                              variant="outline" 
                              className={calculateConfidenceColor(mapping.confidence)}
                            >
                              {mapping.confidence}%
                            </Badge>
                          </div>
                          <p className="text-muted-foreground">
                            {mapping.oldAccountName} → {mapping.newAccountName}
                          </p>
                          {mapping.notes && (
                            <p className="text-muted-foreground italic pt-1 border-t border-border">
                              {mapping.notes}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  )
}
