import type { AccountType } from './types'

export interface MFRSReference {
  section: string
  title: string
  description: string
  accountTypes: AccountType[]
  kpmgGuidance?: string
  disclosureRequired?: boolean
  disclosureNotes?: string[]
}

export const mfrsReferenceLibrary: Record<string, MFRSReference> = {
  'MFRS 101': {
    section: 'MFRS 101',
    title: 'Presentation of Financial Statements',
    description: 'Overall requirements for presentation of financial statements, going concern assessment, accrual basis of accounting, materiality, aggregation, offsetting, and comparative information. Requires complete set: Statement of Financial Position, Statement of Profit or Loss and OCI, Statement of Changes in Equity, Statement of Cash Flows, and Notes',
    accountTypes: ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'],
    kpmgGuidance: 'Ensure consistent presentation and classification year-on-year unless MFRS change requires reclassification. Malaysian specific considerations: (1) Companies Act 2016 requires directors\' report accompanying financial statements, (2) Bursa Malaysia listing requirements for listed entities, (3) SSM filing requirements, (4) Consider presenting expenses by function (cost of sales, admin, distribution) which is common in Malaysia vs. by nature. CRITICAL: Present fairly and comply with all applicable MFRS; cannot offset assets/liabilities or income/expenses unless required/permitted by MFRS',
    disclosureRequired: true,
    disclosureNotes: [
      'Explicit statement of compliance with MFRS',
      'Basis of measurement (historical cost, fair value, etc.) and accounting policies applied',
      'Key sources of estimation uncertainty and judgments with significant effect',
      'Capital management disclosures: objectives, policies, processes',
      'For Malaysian entities: Directors\' declaration per Companies Act 2016, going concern basis considering Malaysian economic conditions'
    ]
  },
  'MFRS 102': {
    section: 'MFRS 102',
    title: 'Inventories',
    description: 'Accounting treatment for inventories measured at lower of cost and net realizable value',
    accountTypes: ['Asset', 'Expense'],
    kpmgGuidance: 'Cost includes purchase price, conversion costs, and other costs incurred in bringing inventories to present location and condition',
    disclosureRequired: true,
    disclosureNotes: [
      'Accounting policies for inventories',
      'Carrying amount by classification',
      'Amount recognized as expense (cost of sales)',
      'Write-downs and reversals'
    ]
  },
  'MFRS 107': {
    section: 'MFRS 107',
    title: 'Statement of Cash Flows',
    description: 'Requirements for presenting information about cash flows during the period',
    accountTypes: ['Asset'],
    kpmgGuidance: 'Classify cash flows into operating, investing, and financing activities',
    disclosureRequired: true,
    disclosureNotes: [
      'Components of cash and cash equivalents',
      'Reconciliation to amounts in statement of financial position',
      'Significant non-cash transactions'
    ]
  },
  'MFRS 108': {
    section: 'MFRS 108',
    title: 'Accounting Policies, Changes in Accounting Estimates and Errors',
    description: 'Criteria for selecting and changing accounting policies, changes in estimates, and corrections of errors',
    accountTypes: ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'],
    kpmgGuidance: 'Apply changes in accounting policies retrospectively, changes in estimates prospectively',
    disclosureRequired: true,
    disclosureNotes: [
      'Nature and reason for changes',
      'Amount of adjustment for current and prior periods',
      'Impact on earnings per share'
    ]
  },
  'MFRS 109': {
    section: 'MFRS 109',
    title: 'Financial Instruments',
    description: 'Recognition, measurement, and disclosure of financial instruments including expected credit losses. Classification based on business model and contractual cash flow characteristics (SPPI test)',
    accountTypes: ['Asset', 'Liability', 'Expense', 'Revenue'],
    kpmgGuidance: 'Classify financial assets as: (1) Amortized cost - hold to collect, SPPI test passed, (2) FVOCI - hold to collect and sell, SPPI passed, (3) FVTPL - all others or fair value option elected. CRITICAL for Malaysian entities: ECL model is MANDATORY for all financial assets at amortized cost and FVOCI. Simplified approach for trade receivables: recognize lifetime ECL immediately using provision matrix based on historical loss rates adjusted for forward-looking factors (e.g., economic downturn, industry-specific risks). For Malaysian SMEs: Bank Negara Malaysia guidelines may apply for financial institutions.',
    disclosureRequired: true,
    disclosureNotes: [
      'Basis of classification and measurement by category (amortized cost, FVOCI, FVTPL)',
      'Credit risk management policies and procedures',
      'Expected credit loss (ECL) methodology: inputs, assumptions, estimation techniques',
      'Quantitative aging analysis and loss allowance movements (by stage if using general approach)',
      'Fair value disclosures: techniques, inputs (Level 1/2/3), sensitivity analysis',
      'Hedging activities and risk management objectives',
      'For Malaysian entities: Consider SSM and Bursa Malaysia additional requirements if applicable'
    ]
  },
  'MFRS 110': {
    section: 'MFRS 110',
    title: 'Consolidated Financial Statements',
    description: 'Requirements for preparation and presentation of consolidated financial statements',
    accountTypes: ['Asset', 'Liability', 'Equity'],
    kpmgGuidance: 'Consolidate when control exists (power, exposure to variable returns, and ability to use power)',
    disclosureRequired: true,
    disclosureNotes: [
      'Composition of the group',
      'Non-controlling interests',
      'Restrictions on assets and liabilities',
      'Significant judgments in determining control'
    ]
  },
  'MFRS 112': {
    section: 'MFRS 112',
    title: 'Income Taxes',
    description: 'Accounting for current and deferred tax consequences of transactions and events',
    accountTypes: ['Asset', 'Liability', 'Expense'],
    kpmgGuidance: 'Recognize deferred tax for temporary differences between accounting and tax bases',
    disclosureRequired: true,
    disclosureNotes: [
      'Components of tax expense',
      'Reconciliation of effective tax rate',
      'Deferred tax assets and liabilities',
      'Unutilized tax losses and tax credits'
    ]
  },
  'MFRS 115': {
    section: 'MFRS 115',
    title: 'Revenue from Contracts with Customers',
    description: '5-step model for revenue recognition: identify contract, performance obligations, determine price, allocate price, recognize revenue when (or as) performance obligations satisfied',
    accountTypes: ['Revenue', 'Asset', 'Liability'],
    kpmgGuidance: 'Recognize revenue when control transfers to customer. Key Malaysian considerations: (1) Determine if entity is principal or agent (common in service/intermediary businesses), (2) For reimbursement scenarios (e.g., invoicing to recover stamp duties), assess if service element exists justifying gross revenue vs. net presentation, (3) Variable consideration (discounts, rebates) must be estimated using expected value or most likely amount method, (4) Significant financing component if payment terms exceed 12 months',
    disclosureRequired: true,
    disclosureNotes: [
      'Disaggregation of revenue by major product/service lines, geographical markets, timing of transfer',
      'Contract balances: opening and closing balances of receivables, contract assets, contract liabilities',
      'Performance obligations: nature, typical payment terms, when satisfied (point in time vs. over time)',
      'Significant judgments: determining performance obligations, transaction price, variable consideration',
      'Assets recognized from costs to obtain or fulfill contracts',
      'For Malaysian entities: Consider Bursa Malaysia additional disclosure requirements if listed'
    ]
  },
  'MFRS 116': {
    section: 'MFRS 116',
    title: 'Property, Plant and Equipment',
    description: 'Recognition, measurement, depreciation, and impairment of property, plant and equipment',
    accountTypes: ['Asset', 'Expense'],
    kpmgGuidance: 'Measure at cost less accumulated depreciation and impairment, or use revaluation model',
    disclosureRequired: true,
    disclosureNotes: [
      'Measurement bases and depreciation methods',
      'Useful lives or depreciation rates',
      'Gross carrying amount and accumulated depreciation',
      'Reconciliation of carrying amounts',
      'Revaluation details if applicable'
    ]
  },
  'MFRS 117': {
    section: 'MFRS 117',
    title: 'Leases',
    description: 'Lessee recognizes right-of-use asset and lease liability for all leases (with limited exceptions)',
    accountTypes: ['Asset', 'Liability', 'Expense'],
    kpmgGuidance: 'Recognize lease liability at PV of lease payments and ROU asset at initial measurement of liability plus initial direct costs',
    disclosureRequired: true,
    disclosureNotes: [
      'ROU assets by class',
      'Maturity analysis of lease liabilities',
      'Expenses for short-term and low-value leases',
      'Total cash outflow for leases',
      'Additions, modifications, and reassessments'
    ]
  },
  'MFRS 119': {
    section: 'MFRS 119',
    title: 'Employee Benefits',
    description: 'Accounting for all forms of employee benefits including short-term, post-employment, and termination benefits',
    accountTypes: ['Liability', 'Expense', 'Equity'],
    kpmgGuidance: 'Recognize liability when employee has provided service and expense as services are consumed',
    disclosureRequired: true,
    disclosureNotes: [
      'Description of defined benefit plans',
      'Amounts recognized in financial statements',
      'Key actuarial assumptions',
      'Sensitivity analysis',
      'Funding arrangements and policy'
    ]
  },
  'MFRS 123': {
    section: 'MFRS 123',
    title: 'Borrowing Costs',
    description: 'Capitalization of borrowing costs directly attributable to acquisition, construction or production of qualifying assets',
    accountTypes: ['Asset', 'Expense'],
    kpmgGuidance: 'Capitalize borrowing costs for qualifying assets; expense all other borrowing costs',
    disclosureRequired: true,
    disclosureNotes: [
      'Amount of borrowing costs capitalized',
      'Capitalization rate used'
    ]
  },
  'MFRS 124': {
    section: 'MFRS 124',
    title: 'Related Party Disclosures',
    description: 'Disclosure requirements for related party relationships and transactions',
    accountTypes: ['Asset', 'Liability', 'Revenue', 'Expense'],
    kpmgGuidance: 'Disclose relationships and transactions that could affect financial position and performance',
    disclosureRequired: true,
    disclosureNotes: [
      'Nature of related party relationships',
      'Outstanding balances and terms',
      'Transactions with key management personnel',
      'Guarantees given or received'
    ]
  },
  'MFRS 128': {
    section: 'MFRS 128',
    title: 'Investments in Associates and Joint Ventures',
    description: 'Application of equity method for investments in associates and joint ventures',
    accountTypes: ['Asset', 'Revenue'],
    kpmgGuidance: 'Apply equity method: recognize initial investment at cost, adjust for share of post-acquisition profits/losses',
    disclosureRequired: true,
    disclosureNotes: [
      'Nature, extent and financial effects',
      'Fair value if quoted price available',
      'Summarized financial information',
      'Unrecognized share of losses'
    ]
  },
  'MFRS 132': {
    section: 'MFRS 132',
    title: 'Financial Instruments: Presentation',
    description: 'Classification of financial instruments as liability or equity and offsetting',
    accountTypes: ['Asset', 'Liability', 'Equity'],
    kpmgGuidance: 'Classify as liability if contractual obligation to deliver cash or another financial asset',
    disclosureRequired: true,
    disclosureNotes: [
      'Terms and conditions of financial instruments',
      'Carrying amounts by category',
      'Details of offsetting arrangements'
    ]
  },
  'MFRS 136': {
    section: 'MFRS 136',
    title: 'Impairment of Assets',
    description: 'Procedures to ensure assets are not carried above recoverable amount',
    accountTypes: ['Asset', 'Expense'],
    kpmgGuidance: 'Test for impairment when indicators exist; recognize impairment loss when carrying amount exceeds recoverable amount',
    disclosureRequired: true,
    disclosureNotes: [
      'Impairment losses recognized and reversed',
      'Events leading to impairment',
      'Key assumptions for value in use calculations',
      'Goodwill impairment testing'
    ]
  },
  'MFRS 137': {
    section: 'MFRS 137',
    title: 'Provisions, Contingent Liabilities and Contingent Assets',
    description: 'Recognition and measurement of provisions based on present obligation, probable outflow, and reliable estimate',
    accountTypes: ['Liability', 'Expense'],
    kpmgGuidance: 'Recognize provision when present obligation exists from past event, probable outflow, and amount can be reliably estimated',
    disclosureRequired: true,
    disclosureNotes: [
      'Nature and timing of obligations',
      'Carrying amount and movements',
      'Major assumptions about future events',
      'Contingent liabilities not recognized'
    ]
  },
  'MFRS 138': {
    section: 'MFRS 138',
    title: 'Intangible Assets',
    description: 'Recognition, measurement and disclosure of intangible assets (identifiable, non-monetary, without physical substance)',
    accountTypes: ['Asset', 'Expense'],
    kpmgGuidance: 'Recognize if probable future economic benefits and cost can be measured reliably; research costs expensed, development costs capitalized if criteria met',
    disclosureRequired: true,
    disclosureNotes: [
      'Useful lives (finite or indefinite)',
      'Amortization methods and rates',
      'Carrying amounts by class',
      'Reconciliation of movements',
      'Research and development expenses'
    ]
  },
  'MFRS 140': {
    section: 'MFRS 140',
    title: 'Investment Property',
    description: 'Property held for rental income or capital appreciation (or both) rather than owner-occupation',
    accountTypes: ['Asset', 'Revenue', 'Expense'],
    kpmgGuidance: 'Choose either fair value model (changes to P&L) or cost model (similar to PPE)',
    disclosureRequired: true,
    disclosureNotes: [
      'Measurement model adopted',
      'Fair value and valuation methods',
      'Amounts recognized in P&L',
      'Contractual obligations and restrictions'
    ]
  }
}

export function getMFRSReferenceForAccount(accountCode: string, accountName: string, accountType: AccountType, transactionContext?: string): {
  mfrsReference: string
  reasoning: string
  confidence: number
  kpmgDisclosure?: string
} {
  const context = (transactionContext || '').toLowerCase()
  const name = accountName.toLowerCase()
  
  if (accountType === 'Asset') {
    if (name.includes('cash') || name.includes('bank')) {
      return {
        mfrsReference: 'MFRS 107',
        reasoning: 'Cash and cash equivalents must be presented per MFRS 107, classified in operating, investing, or financing activities',
        confidence: 95,
        kpmgDisclosure: 'Disclose components of cash and cash equivalents and reconcile to statement of financial position'
      }
    }
    
    if (name.includes('receivable') || name.includes('debtor') || name.includes('amount due') || name.includes('trade debtors')) {
      return {
        mfrsReference: 'MFRS 9 para 5.1.1, MFRS 9 para 5.5.1-5.5.20 (ECL)',
        reasoning: 'Trade receivables are financial assets under MFRS 9 para 5.1.1, measured at amortized cost when: (1) held within business model whose objective is to hold to collect contractual cash flows, AND (2) contractual terms give rise to cash flows that are solely payments of principal and interest (SPPI test). MANDATORY: Apply expected credit loss (ECL) model per MFRS 9 para 5.5.1-5.5.20. For trade receivables without significant financing component, simplified approach applies: recognize lifetime ECL at initial recognition. ECL = probability-weighted estimate of credit losses (present value of cash shortfalls) considering reasonable and supportable information about past, current, and forecast economic conditions.',
        confidence: 98,
        kpmgDisclosure: 'Per KPMG Malaysia guidance: CRITICAL disclosures per MFRS 7 and MFRS 9: (1) Credit risk management strategy and how credit risk is monitored, (2) Quantitative aging analysis of receivables, (3) ECL calculation methodology (individual vs. collective, provision matrix approach, historical loss rates, forward-looking adjustments), (4) Movements in loss allowance (opening, additions, write-offs, recoveries, closing), (5) Write-off policy, (6) Significant increase in credit risk indicators (e.g., 30 days past due), (7) Concentration of credit risk by industry/geography/customer. For related party receivables, separate disclosure required per MFRS 124. Consider disclosure of payment terms, security held (if any), and impaired receivables.'
      }
    }
    
    if (name.includes('inventory') || name.includes('stock')) {
      return {
        mfrsReference: 'MFRS 102',
        reasoning: 'Inventories measured at lower of cost and net realizable value per MFRS 102',
        confidence: 98,
        kpmgDisclosure: 'Disclose inventory accounting policies, carrying amounts by category, and any write-downs'
      }
    }
    
    if (name.includes('property') || name.includes('plant') || name.includes('equipment') || name.includes('ppe')) {
      return {
        mfrsReference: 'MFRS 116',
        reasoning: 'Property, plant and equipment recognized at cost less accumulated depreciation and impairment per MFRS 116',
        confidence: 97,
        kpmgDisclosure: 'Disclose depreciation methods, useful lives, gross carrying amounts, and accumulated depreciation'
      }
    }
    
    if (name.includes('right-of-use') || name.includes('rou') || context.includes('lease')) {
      return {
        mfrsReference: 'MFRS 117',
        reasoning: 'Right-of-use assets recognized for leases under MFRS 117, measured at cost including initial lease liability',
        confidence: 96,
        kpmgDisclosure: 'Disclose ROU assets by class, lease terms, and maturity analysis of lease liabilities'
      }
    }
    
    if (name.includes('intangible') || name.includes('goodwill') || name.includes('patent') || name.includes('trademark')) {
      return {
        mfrsReference: 'MFRS 138',
        reasoning: 'Intangible assets recognized when identifiable, controlled, and probable future economic benefits per MFRS 138',
        confidence: 94,
        kpmgDisclosure: 'Disclose whether finite or indefinite life, amortization methods, carrying amounts, and movements'
      }
    }
    
    if (name.includes('investment property')) {
      return {
        mfrsReference: 'MFRS 140',
        reasoning: 'Investment property held for rental income or capital appreciation, measured at fair value or cost model per MFRS 140',
        confidence: 97,
        kpmgDisclosure: 'Disclose measurement model, fair value, valuation methods, and P&L amounts'
      }
    }
    
    if (name.includes('deferred tax') && accountType === 'Asset') {
      return {
        mfrsReference: 'MFRS 112',
        reasoning: 'Deferred tax assets recognized for deductible temporary differences and unused tax losses per MFRS 112',
        confidence: 96,
        kpmgDisclosure: 'Disclose components of deferred tax, reconciliation of movements, and unutilized tax benefits'
      }
    }
    
    if (name.includes('contract asset')) {
      return {
        mfrsReference: 'MFRS 115',
        reasoning: 'Contract assets represent entity\'s right to consideration for goods/services transferred per MFRS 115',
        confidence: 95,
        kpmgDisclosure: 'Disclose contract balances, changes during period, and performance obligations'
      }
    }
  }
  
  if (accountType === 'Liability') {
    if (name.includes('sst') || name.includes('sales tax') || name.includes('service tax')) {
      return {
        mfrsReference: 'MFRS 137 para 14, MFRS 115 para 47-48',
        reasoning: 'SST collected from customers creates statutory obligation to remit to Royal Malaysian Customs per SST Act 2018. This is a liability per MFRS 137 para 14: present obligation exists from past event (sale to customer), probable outflow (payment to Customs), reliable estimate (SST rate × transaction value). CRITICAL: SST is NOT part of revenue per MFRS 115 para 47-48 - amounts collected on behalf of third parties (government) excluded from transaction price. Revenue recognized net of SST. Liability extinguished when remitted to Customs.',
        confidence: 98,
        kpmgDisclosure: 'Per KPMG Malaysia guidance: Disclose accounting policy for SST - "SST collected from customers is recognized as liability and excluded from revenue per MFRS 115 para 47-48." Show SST Payable separately in current liabilities. Disclose payment terms (typically monthly/bi-monthly to Royal Malaysian Customs). If material provisions exist for SST disputes/assessments, disclose per MFRS 137. Note: SST paid on purchases is NOT recoverable and forms part of cost - disclose this policy separately.'
      }
    }
    
    if (name.includes('stamp duty payable') || name.includes('fee payable') || (name.includes('payable') && (context.includes('stamp') || context.includes('lhdn') || context.includes('government')))) {
      return {
        mfrsReference: 'MFRS 137 para 10-14, MFRS Framework para 4.46',
        reasoning: 'Accrued government fees and stamp duties recognized as liability when ALL three criteria met per MFRS 137 para 14: (1) Present obligation (legal or constructive) exists from past event, (2) Probable outflow of resources embodying economic benefits to settle, (3) Reliable estimate can be made. Stamp duty liability arises when triggering event occurs (e.g., document execution) creating legal obligation to pay LHDN. Per MFRS Framework para 4.46, liability exists when entity has present obligation to transfer economic resource as result of past event. Measurement at best estimate of expenditure required per MFRS 137 para 36. If stamp duty already paid and now being recovered, NOT a liability - use receivable/revenue treatment instead.',
        confidence: 95,
        kpmgDisclosure: 'Per KPMG Malaysia guidance: Disclose nature of statutory obligations, carrying amount of accrued government fees, timing of expected settlement, and major assumptions if estimates involved. If material, disclose separately from trade payables per MFRS 101 para 54(k). Consider disclosure of: (1) nature of government/regulatory fees (stamp duty, licenses, permits), (2) basis of accrual, (3) payment terms, (4) movements during period. For contingent stamp duty liabilities (disputes with LHDN), apply MFRS 137 contingent liability disclosure requirements.'
      }
    }
    
    if (name.includes('payable') || name.includes('creditor')) {
      return {
        mfrsReference: 'MFRS 109',
        reasoning: 'Trade payables are financial liabilities under MFRS 109, typically measured at amortized cost',
        confidence: 94,
        kpmgDisclosure: 'Disclose terms and conditions, carrying amounts, and liquidity risk management'
      }
    }
    
    if (name.includes('loan') || name.includes('borrowing') || name.includes('debt')) {
      return {
        mfrsReference: 'MFRS 109',
        reasoning: 'Borrowings are financial liabilities measured at amortized cost using effective interest method per MFRS 109',
        confidence: 95,
        kpmgDisclosure: 'Disclose terms, interest rates, maturity profile, and fair value'
      }
    }
    
    if (name.includes('lease liabilit')) {
      return {
        mfrsReference: 'MFRS 117',
        reasoning: 'Lease liabilities measured at present value of lease payments under MFRS 117',
        confidence: 97,
        kpmgDisclosure: 'Disclose maturity analysis, undiscounted cash flows, and total cash outflow'
      }
    }
    
    if (name.includes('provision')) {
      return {
        mfrsReference: 'MFRS 137',
        reasoning: 'Provisions recognized when present obligation from past event, probable outflow, and reliable estimate per MFRS 137',
        confidence: 93,
        kpmgDisclosure: 'Disclose nature, timing, carrying amounts, movements, and assumptions about future events'
      }
    }
    
    if (name.includes('deferred tax') && accountType === 'Liability') {
      return {
        mfrsReference: 'MFRS 112',
        reasoning: 'Deferred tax liabilities recognized for taxable temporary differences per MFRS 112',
        confidence: 96,
        kpmgDisclosure: 'Disclose components, movements, effective tax rate reconciliation'
      }
    }
    
    if (name.includes('contract liabilit') || name.includes('deferred revenue')) {
      return {
        mfrsReference: 'MFRS 115',
        reasoning: 'Contract liabilities represent obligation to transfer goods/services for advance consideration per MFRS 115',
        confidence: 96,
        kpmgDisclosure: 'Disclose contract balances, revenue recognized from opening balance, and remaining performance obligations'
      }
    }
    
    if (name.includes('employee benefit') || name.includes('pension') || name.includes('retirement')) {
      return {
        mfrsReference: 'MFRS 119',
        reasoning: 'Employee benefit obligations recognized as services provided, with actuarial valuation for defined benefit plans per MFRS 119',
        confidence: 94,
        kpmgDisclosure: 'Disclose plan descriptions, amounts recognized, actuarial assumptions, and sensitivity analysis'
      }
    }
  }
  
  if (accountType === 'Revenue') {
    if (name.includes('service fee') || name.includes('processing fee') || name.includes('handling fee') || name.includes('collection fee') || name.includes('stamping') || context.includes('fee') || context.includes('collect') || context.includes('invoice') || context.includes('reimburs')) {
      return {
        mfrsReference: 'MFRS 115 para 31-38, MFRS 115 para B34',
        reasoning: 'Service fees recognized as revenue when (or as) performance obligation satisfied by transferring promised service to customer per MFRS 115 para 31. For reimbursement/collection scenarios, determine if entity is principal or agent (MFRS 115 para B34-B38): (1) If entity controls service before transfer to customer AND adds distinct value (e.g., processing, facilitation) → Principal → Recognize gross revenue. (2) If entity merely arranges for another party to provide service WITHOUT controlling it → Agent → Recognize net fee/commission only. For stamp duty collection with service element, typically principal treatment applies if entity provides facilitation service with markup.',
        confidence: 93,
        kpmgDisclosure: 'Per KPMG Malaysia guidance: Disclose revenue recognition policy including (1) nature of services and performance obligations, (2) timing of satisfaction (point in time vs. over time), (3) significant payment terms, (4) principal vs. agent considerations if applicable, (5) disaggregation of revenue by major service lines. For reimbursement revenues, disclose gross vs. net presentation policy and amounts per MFRS 115 para 110-129. Material judgments regarding principal vs. agent determination require specific disclosure.'
      }
    }
    
    if (name.includes('revenue') || name.includes('sales') || name.includes('income')) {
      return {
        mfrsReference: 'MFRS 115',
        reasoning: 'Revenue recognized when control transfers to customer using 5-step model per MFRS 115',
        confidence: 97,
        kpmgDisclosure: 'Disclose disaggregation of revenue, contract balances, performance obligations, and significant judgments'
      }
    }
    
    if (name.includes('interest income') || name.includes('finance income')) {
      return {
        mfrsReference: 'MFRS 109',
        reasoning: 'Interest income recognized using effective interest method per MFRS 109',
        confidence: 95,
        kpmgDisclosure: 'Disclose calculation methodology and significant income components'
      }
    }
    
    if (name.includes('rental') && accountType === 'Revenue') {
      return {
        mfrsReference: 'MFRS 140',
        reasoning: 'Rental income from investment property recognized on straight-line basis per MFRS 140',
        confidence: 93,
        kpmgDisclosure: 'Disclose rental income recognized and future minimum lease payments receivable'
      }
    }
  }
  
  if (accountType === 'Expense') {
    if (name.includes('stamp') || name.includes('stamping') || context.includes('stamp')) {
      return {
        mfrsReference: 'MFRS 101 para 99, MFRS Framework para 4.49',
        reasoning: 'Stamp duty represents a consumption of economic benefits (cash outflow) to government authorities. Recognized as expense when incurred per MFRS 101 para 99 (expenses recognized when decrease in future economic benefits related to decrease in asset occurs). Per MFRS Framework para 4.49, expenses encompass losses as well as expenses arising in ordinary course of business. Stamp duty is typically non-recoverable and relates to specific transaction or document registration.',
        confidence: 96,
        kpmgDisclosure: 'Per KPMG Malaysia guidance: Disclose stamp duties and government fees separately if material (MFRS 101 para 97-98 requires separate line items for material amounts). Consider classification as administrative expense. Include in nature of expense analysis per MFRS 101 para 99-105. For significant transactions (e.g., property acquisitions), disclose stamp duty as part of acquisition costs in notes to financial statements.'
      }
    }
    
    if (name.includes('lhdn') || name.includes('government fee') || name.includes('regulatory') || name.includes('license')) {
      return {
        mfrsReference: 'MFRS 101 para 97-99, MFRS Framework para 4.49',
        reasoning: 'Government and regulatory fees (including LHDN charges, licenses, permits) recognized as expense when: (1) obligation to pay arises from past event, (2) economic benefits flow from entity, (3) amount can be measured reliably. Per MFRS 101 para 99, expense recognized when item results in decrease in future economic benefits through decrease in asset or increase in liability. These are typically operating expenses of administrative nature.',
        confidence: 94,
        kpmgDisclosure: 'Per KPMG Malaysia guidance: Separately disclose material government fees and regulatory compliance costs (MFRS 101 para 97). Include analysis by nature (government fees, licenses, statutory compliance) in notes. Consider disclosure of contingent liabilities if regulatory matters pending. For entities in regulated industries (banking, insurance, capital markets), enhanced disclosure recommended for regulatory cost trends and compliance obligations.'
      }
    }
    
    if (name.includes('cost of sales') || name.includes('cost of goods')) {
      return {
        mfrsReference: 'MFRS 102',
        reasoning: 'Cost of sales includes inventory costs recognized as expense when sold per MFRS 102',
        confidence: 95,
        kpmgDisclosure: 'Disclose amount of inventories recognized as expense and write-downs'
      }
    }
    
    if (name.includes('depreciation')) {
      return {
        mfrsReference: 'MFRS 116',
        reasoning: 'Depreciation expense systematically allocated over useful life per MFRS 116',
        confidence: 97,
        kpmgDisclosure: 'Disclose depreciation methods, useful lives, and total depreciation charge'
      }
    }
    
    if (name.includes('amortis') || name.includes('amortiz')) {
      if (name.includes('intangible')) {
        return {
          mfrsReference: 'MFRS 138',
          reasoning: 'Amortization of intangible assets with finite useful lives per MFRS 138',
          confidence: 96,
          kpmgDisclosure: 'Disclose amortization methods, useful lives, and total amortization charge'
        }
      }
      return {
        mfrsReference: 'MFRS 116 / MFRS 138',
        reasoning: 'Amortization expense for intangible assets or depreciation for tangible assets',
        confidence: 92
      }
    }
    
    if (name.includes('impairment')) {
      return {
        mfrsReference: 'MFRS 136',
        reasoning: 'Impairment loss recognized when carrying amount exceeds recoverable amount per MFRS 136',
        confidence: 96,
        kpmgDisclosure: 'Disclose impairment losses, events leading to impairment, and key assumptions for recoverable amount'
      }
    }
    
    if (name.includes('finance cost') || name.includes('interest expense')) {
      return {
        mfrsReference: 'MFRS 109 / MFRS 123',
        reasoning: 'Finance costs recognized using effective interest method per MFRS 109; capitalize for qualifying assets per MFRS 123',
        confidence: 94,
        kpmgDisclosure: 'Disclose total finance costs and amount capitalized if applicable'
      }
    }
    
    if (name.includes('tax') || name.includes('income tax')) {
      return {
        mfrsReference: 'MFRS 112',
        reasoning: 'Income tax expense includes current and deferred tax per MFRS 112',
        confidence: 97,
        kpmgDisclosure: 'Disclose components of tax expense, effective tax rate reconciliation, and deferred tax movements'
      }
    }
    
    if (name.includes('employee') || name.includes('salary') || name.includes('wage') || name.includes('staff')) {
      return {
        mfrsReference: 'MFRS 119',
        reasoning: 'Employee benefit expenses recognized as services consumed per MFRS 119',
        confidence: 93,
        kpmgDisclosure: 'Disclose total employee benefit expenses and key management compensation'
      }
    }
    
    if (name.includes('professional') || name.includes('consulting') || name.includes('legal') || name.includes('accounting')) {
      return {
        mfrsReference: 'MFRS 101',
        reasoning: 'Professional service fees recognized as expense when services received per MFRS 101',
        confidence: 90,
        kpmgDisclosure: 'Disclose material professional fees and related party services'
      }
    }
  }
  
  if (accountType === 'Equity') {
    if (name.includes('share capital') || name.includes('common stock')) {
      return {
        mfrsReference: 'MFRS 132',
        reasoning: 'Share capital classified as equity when no contractual obligation to deliver cash per MFRS 132',
        confidence: 97,
        kpmgDisclosure: 'Disclose number of shares authorized, issued and fully paid, par value, and movements'
      }
    }
    
    if (name.includes('retained earnings') || name.includes('accumulated profit')) {
      return {
        mfrsReference: 'MFRS 101',
        reasoning: 'Retained earnings represent accumulated profits available for distribution per MFRS 101',
        confidence: 96,
        kpmgDisclosure: 'Disclose movements including dividends declared and appropriations'
      }
    }
    
    if (name.includes('reserve')) {
      return {
        mfrsReference: 'MFRS 101',
        reasoning: 'Reserves separately disclosed to show nature of equity components per MFRS 101',
        confidence: 94,
        kpmgDisclosure: 'Disclose nature, purpose, and movements in each reserve'
      }
    }
  }
  
  return {
    mfrsReference: 'MFRS 101',
    reasoning: 'General presentation requirements apply per MFRS 101 for all financial statement items',
    confidence: 75,
    kpmgDisclosure: 'Disclose significant accounting policies and judgments'
  }
}
