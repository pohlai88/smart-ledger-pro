import type { Account, AccountType, AccountingStandard } from './types'
import { generateId } from './accounting'

export interface KPMGRecommendation {
  standard: AccountingStandard
  title: string
  description: string
  advantages: string[]
  considerations: string[]
  bestFor: string[]
}

export const kpmgRecommendations: Record<AccountingStandard, KPMGRecommendation> = {
  IFRS: {
    standard: 'IFRS',
    title: 'International Financial Reporting Standards',
    description: 'Global accounting framework adopted by over 140 countries, emphasizing principles-based approach.',
    advantages: [
      'Global recognition and comparability across jurisdictions',
      'Principles-based approach provides flexibility',
      'Required for listed companies in most countries',
      'Enhanced transparency with fair value measurements',
      'Comprehensive disclosure requirements'
    ],
    considerations: [
      'Requires significant professional judgment',
      'Complex fair value and impairment models',
      'More costly to implement than local standards',
      'Regular updates require ongoing training',
      'May differ from tax accounting treatment'
    ],
    bestFor: [
      'Multinational corporations',
      'Companies seeking foreign investment',
      'Listed companies in IFRS jurisdictions',
      'Organizations planning international expansion',
      'Entities requiring global financial statement comparability'
    ]
  },
  GAAP: {
    standard: 'GAAP',
    title: 'Generally Accepted Accounting Principles (US GAAP)',
    description: 'Rule-based accounting framework used primarily in the United States.',
    advantages: [
      'Detailed guidance reduces ambiguity',
      'Well-established in US capital markets',
      'Industry-specific guidance available',
      'Aligned with US tax regulations',
      'Extensive implementation guidance and precedents'
    ],
    considerations: [
      'Complex rule-based structure',
      'Limited international acceptance',
      'Frequent standard updates required',
      'Industry-specific exceptions increase complexity',
      'May lack flexibility in unique situations'
    ],
    bestFor: [
      'US-based companies',
      'Companies listed on US exchanges',
      'US subsidiaries of foreign entities',
      'Organizations primarily serving US market',
      'Entities requiring detailed prescriptive guidance'
    ]
  },
  MFRS: {
    standard: 'MFRS',
    title: 'Malaysian Financial Reporting Standards',
    description: 'Malaysian accounting framework aligned with IFRS, tailored for local regulatory requirements.',
    advantages: [
      'Convergence with IFRS ensures international comparability',
      'Adapted to Malaysian regulatory environment',
      'Simplified adoption path for Malaysian entities',
      'Aligned with Bursa Malaysia requirements',
      'Local guidance and support resources available'
    ],
    considerations: [
      'Some differences from full IFRS remain',
      'Updates may lag behind IFRS amendments',
      'Limited recognition outside Malaysia and ASEAN',
      'Requires understanding of local interpretations',
      'Transition costs from previous frameworks'
    ],
    bestFor: [
      'Malaysian companies and subsidiaries',
      'Entities listed on Bursa Malaysia',
      'Companies operating in ASEAN region',
      'Organizations with Malaysian regulatory obligations',
      'SMEs seeking IFRS-aligned framework with local support'
    ]
  }
}

interface KPMGChartTemplate {
  code: string
  name: string
  type: AccountType
  description?: string
}

export const kpmgChartTemplates: Record<AccountingStandard, KPMGChartTemplate[]> = {
  GAAP: [
    { code: '1000', name: 'Assets', type: 'Asset', description: 'Total Assets' },
    { code: '1100', name: 'Current Assets', type: 'Asset', description: 'Assets expected to be converted to cash within one year' },
    { code: '1110', name: 'Cash and Cash Equivalents', type: 'Asset', description: 'Cash on hand and in banks' },
    { code: '1120', name: 'Marketable Securities', type: 'Asset', description: 'Short-term investments' },
    { code: '1130', name: 'Accounts Receivable', type: 'Asset', description: 'Amounts owed by customers' },
    { code: '1135', name: 'Allowance for Doubtful Accounts', type: 'Asset', description: 'Contra asset for uncollectible receivables' },
    { code: '1140', name: 'Inventory', type: 'Asset', description: 'Goods available for sale' },
    { code: '1150', name: 'Prepaid Expenses', type: 'Asset', description: 'Expenses paid in advance' },
    { code: '1160', name: 'Other Current Assets', type: 'Asset', description: 'Miscellaneous current assets' },
    
    { code: '1200', name: 'Non-Current Assets', type: 'Asset', description: 'Long-term assets' },
    { code: '1210', name: 'Property, Plant and Equipment', type: 'Asset', description: 'Tangible fixed assets' },
    { code: '1215', name: 'Accumulated Depreciation', type: 'Asset', description: 'Contra asset for depreciation' },
    { code: '1220', name: 'Intangible Assets', type: 'Asset', description: 'Non-physical assets with value' },
    { code: '1225', name: 'Accumulated Amortization', type: 'Asset', description: 'Contra asset for amortization' },
    { code: '1230', name: 'Long-term Investments', type: 'Asset', description: 'Investments held for more than one year' },
    { code: '1240', name: 'Deferred Tax Assets', type: 'Asset', description: 'Tax benefits to be realized in future' },
    { code: '1250', name: 'Other Non-Current Assets', type: 'Asset', description: 'Miscellaneous long-term assets' },
    
    { code: '2000', name: 'Liabilities', type: 'Liability', description: 'Total Liabilities' },
    { code: '2100', name: 'Current Liabilities', type: 'Liability', description: 'Obligations due within one year' },
    { code: '2110', name: 'Accounts Payable', type: 'Liability', description: 'Amounts owed to suppliers' },
    { code: '2120', name: 'Short-term Debt', type: 'Liability', description: 'Debt due within one year' },
    { code: '2130', name: 'Accrued Expenses', type: 'Liability', description: 'Expenses incurred but not yet paid' },
    { code: '2140', name: 'Deferred Revenue', type: 'Liability', description: 'Advance payments from customers' },
    { code: '2150', name: 'Current Portion of Long-term Debt', type: 'Liability', description: 'LT debt due within one year' },
    { code: '2160', name: 'Other Current Liabilities', type: 'Liability', description: 'Miscellaneous current liabilities' },
    
    { code: '2200', name: 'Non-Current Liabilities', type: 'Liability', description: 'Long-term obligations' },
    { code: '2210', name: 'Long-term Debt', type: 'Liability', description: 'Debt due after one year' },
    { code: '2220', name: 'Deferred Tax Liabilities', type: 'Liability', description: 'Tax obligations deferred to future' },
    { code: '2230', name: 'Pension and Post-Retirement Benefits', type: 'Liability', description: 'Employee benefit obligations' },
    { code: '2240', name: 'Other Non-Current Liabilities', type: 'Liability', description: 'Miscellaneous long-term liabilities' },
    
    { code: '3000', name: 'Equity', type: 'Equity', description: 'Shareholders\' Equity' },
    { code: '3100', name: 'Common Stock', type: 'Equity', description: 'Par value of common shares' },
    { code: '3200', name: 'Additional Paid-in Capital', type: 'Equity', description: 'Amount paid above par value' },
    { code: '3300', name: 'Retained Earnings', type: 'Equity', description: 'Accumulated profits retained' },
    { code: '3400', name: 'Treasury Stock', type: 'Equity', description: 'Shares repurchased by company' },
    { code: '3500', name: 'Accumulated Other Comprehensive Income', type: 'Equity', description: 'OCI accumulated balance' },
    
    { code: '4000', name: 'Revenue', type: 'Revenue', description: 'Total Revenue' },
    { code: '4100', name: 'Sales Revenue', type: 'Revenue', description: 'Revenue from product sales' },
    { code: '4200', name: 'Service Revenue', type: 'Revenue', description: 'Revenue from services' },
    { code: '4300', name: 'Interest Income', type: 'Revenue', description: 'Interest earned' },
    { code: '4400', name: 'Other Revenue', type: 'Revenue', description: 'Miscellaneous revenue' },
    { code: '4900', name: 'Sales Returns and Allowances', type: 'Revenue', description: 'Contra revenue account' },
    
    { code: '5000', name: 'Cost of Goods Sold', type: 'Expense', description: 'Direct costs of production' },
    { code: '5100', name: 'Raw Materials', type: 'Expense', description: 'Cost of raw materials used' },
    { code: '5200', name: 'Direct Labor', type: 'Expense', description: 'Direct labor costs' },
    { code: '5300', name: 'Manufacturing Overhead', type: 'Expense', description: 'Indirect production costs' },
    
    { code: '6000', name: 'Operating Expenses', type: 'Expense', description: 'Total operating expenses' },
    { code: '6100', name: 'Salaries and Wages', type: 'Expense', description: 'Employee compensation' },
    { code: '6200', name: 'Rent Expense', type: 'Expense', description: 'Office and facility rent' },
    { code: '6300', name: 'Utilities', type: 'Expense', description: 'Electricity, water, gas' },
    { code: '6400', name: 'Depreciation Expense', type: 'Expense', description: 'Depreciation of fixed assets' },
    { code: '6500', name: 'Amortization Expense', type: 'Expense', description: 'Amortization of intangibles' },
    { code: '6600', name: 'Marketing and Advertising', type: 'Expense', description: 'Marketing costs' },
    { code: '6700', name: 'Professional Fees', type: 'Expense', description: 'Legal, accounting, consulting' },
    { code: '6800', name: 'Insurance', type: 'Expense', description: 'Insurance premiums' },
    { code: '6900', name: 'Office Supplies', type: 'Expense', description: 'Office supplies and materials' },
    
    { code: '7000', name: 'Other Expenses', type: 'Expense', description: 'Non-operating expenses' },
    { code: '7100', name: 'Interest Expense', type: 'Expense', description: 'Interest on debt' },
    { code: '7200', name: 'Loss on Asset Disposal', type: 'Expense', description: 'Losses from asset sales' },
    { code: '7300', name: 'Income Tax Expense', type: 'Expense', description: 'Current and deferred taxes' }
  ],
  
  IFRS: [
    { code: '1000', name: 'Assets', type: 'Asset', description: 'Total Assets' },
    { code: '1100', name: 'Non-Current Assets', type: 'Asset', description: 'Long-term assets (IFRS presents non-current first)' },
    { code: '1110', name: 'Property, Plant and Equipment', type: 'Asset', description: 'Tangible fixed assets' },
    { code: '1115', name: 'Accumulated Depreciation - PPE', type: 'Asset', description: 'Contra asset for PPE depreciation' },
    { code: '1120', name: 'Investment Property', type: 'Asset', description: 'Property held for rental/capital appreciation' },
    { code: '1130', name: 'Intangible Assets', type: 'Asset', description: 'Non-physical assets' },
    { code: '1135', name: 'Accumulated Amortisation', type: 'Asset', description: 'Contra asset for intangible amortisation' },
    { code: '1140', name: 'Goodwill', type: 'Asset', description: 'Goodwill from business combinations' },
    { code: '1150', name: 'Financial Assets at Fair Value', type: 'Asset', description: 'FVTPL and FVOCI financial assets' },
    { code: '1160', name: 'Investments in Associates', type: 'Asset', description: 'Equity method investments' },
    { code: '1170', name: 'Deferred Tax Assets', type: 'Asset', description: 'Future tax benefits' },
    { code: '1180', name: 'Other Non-Current Assets', type: 'Asset', description: 'Miscellaneous long-term assets' },
    
    { code: '1200', name: 'Current Assets', type: 'Asset', description: 'Assets expected to be realised within one year' },
    { code: '1210', name: 'Inventories', type: 'Asset', description: 'Goods held for sale' },
    { code: '1220', name: 'Trade and Other Receivables', type: 'Asset', description: 'Amounts receivable from customers' },
    { code: '1225', name: 'Loss Allowance on Receivables', type: 'Asset', description: 'Expected credit losses (ECL)' },
    { code: '1230', name: 'Contract Assets', type: 'Asset', description: 'IFRS 15 contract assets' },
    { code: '1240', name: 'Prepayments', type: 'Asset', description: 'Amounts paid in advance' },
    { code: '1250', name: 'Current Tax Assets', type: 'Asset', description: 'Tax refunds receivable' },
    { code: '1260', name: 'Cash and Cash Equivalents', type: 'Asset', description: 'Cash on hand and in banks' },
    { code: '1270', name: 'Other Current Assets', type: 'Asset', description: 'Miscellaneous current assets' },
    
    { code: '2000', name: 'Equity and Liabilities', type: 'Liability', description: 'Total Equity and Liabilities' },
    { code: '3000', name: 'Equity', type: 'Equity', description: 'Shareholders\' Equity' },
    { code: '3100', name: 'Share Capital', type: 'Equity', description: 'Issued and paid-up capital' },
    { code: '3200', name: 'Share Premium', type: 'Equity', description: 'Premium on share issuance' },
    { code: '3300', name: 'Retained Earnings', type: 'Equity', description: 'Accumulated profits' },
    { code: '3400', name: 'Other Reserves', type: 'Equity', description: 'Revaluation and other reserves' },
    { code: '3500', name: 'Non-Controlling Interest', type: 'Equity', description: 'NCI in subsidiaries' },
    
    { code: '2100', name: 'Non-Current Liabilities', type: 'Liability', description: 'Long-term liabilities' },
    { code: '2110', name: 'Borrowings', type: 'Liability', description: 'Long-term loans and bonds' },
    { code: '2120', name: 'Deferred Tax Liabilities', type: 'Liability', description: 'Future tax obligations' },
    { code: '2130', name: 'Provisions', type: 'Liability', description: 'Long-term provisions (IAS 37)' },
    { code: '2140', name: 'Employee Benefit Obligations', type: 'Liability', description: 'Pension and post-employment benefits' },
    { code: '2150', name: 'Lease Liabilities', type: 'Liability', description: 'IFRS 16 lease obligations' },
    { code: '2160', name: 'Other Non-Current Liabilities', type: 'Liability', description: 'Miscellaneous long-term liabilities' },
    
    { code: '2200', name: 'Current Liabilities', type: 'Liability', description: 'Liabilities due within one year' },
    { code: '2210', name: 'Trade and Other Payables', type: 'Liability', description: 'Amounts payable to suppliers' },
    { code: '2220', name: 'Contract Liabilities', type: 'Liability', description: 'IFRS 15 deferred revenue' },
    { code: '2230', name: 'Current Borrowings', type: 'Liability', description: 'Short-term loans' },
    { code: '2240', name: 'Current Lease Liabilities', type: 'Liability', description: 'IFRS 16 current portion' },
    { code: '2250', name: 'Current Tax Liabilities', type: 'Liability', description: 'Tax payable' },
    { code: '2260', name: 'Provisions', type: 'Liability', description: 'Short-term provisions' },
    { code: '2270', name: 'Other Current Liabilities', type: 'Liability', description: 'Miscellaneous current liabilities' },
    
    { code: '4000', name: 'Revenue', type: 'Revenue', description: 'Revenue from contracts with customers (IFRS 15)' },
    { code: '4100', name: 'Revenue from Sale of Goods', type: 'Revenue', description: 'Goods revenue' },
    { code: '4200', name: 'Revenue from Services', type: 'Revenue', description: 'Service revenue' },
    { code: '4300', name: 'Other Operating Income', type: 'Revenue', description: 'Other income from operations' },
    { code: '4400', name: 'Finance Income', type: 'Revenue', description: 'Interest and investment income' },
    { code: '4500', name: 'Gain on Financial Assets', type: 'Revenue', description: 'Fair value gains' },
    
    { code: '5000', name: 'Expenses', type: 'Expense', description: 'Total Expenses' },
    { code: '5100', name: 'Cost of Sales', type: 'Expense', description: 'Direct costs of revenue' },
    { code: '5200', name: 'Distribution Costs', type: 'Expense', description: 'Selling and distribution expenses' },
    { code: '5300', name: 'Administrative Expenses', type: 'Expense', description: 'General and administrative costs' },
    { code: '5400', name: 'Employee Benefits Expense', type: 'Expense', description: 'Salaries, wages, benefits' },
    { code: '5500', name: 'Depreciation and Amortisation', type: 'Expense', description: 'Non-cash expenses' },
    { code: '5600', name: 'Impairment Losses', type: 'Expense', description: 'Asset impairment charges' },
    { code: '5700', name: 'Finance Costs', type: 'Expense', description: 'Interest expense' },
    { code: '5800', name: 'Loss on Financial Assets', type: 'Expense', description: 'Fair value losses' },
    { code: '5900', name: 'Income Tax Expense', type: 'Expense', description: 'Current and deferred tax' },
    { code: '5950', name: 'Other Expenses', type: 'Expense', description: 'Miscellaneous expenses' }
  ],
  
  MFRS: [
    { code: '1000', name: 'Assets', type: 'Asset', description: 'Total Assets' },
    { code: '1100', name: 'Non-Current Assets', type: 'Asset', description: 'Long-term assets' },
    { code: '1110', name: 'Property, Plant and Equipment', type: 'Asset', description: 'Fixed assets' },
    { code: '1115', name: 'Accumulated Depreciation - PPE', type: 'Asset', description: 'Contra asset for PPE' },
    { code: '1120', name: 'Investment Property', type: 'Asset', description: 'Property held for investment' },
    { code: '1130', name: 'Intangible Assets', type: 'Asset', description: 'Non-physical assets' },
    { code: '1135', name: 'Accumulated Amortisation', type: 'Asset', description: 'Contra asset for intangibles' },
    { code: '1140', name: 'Goodwill', type: 'Asset', description: 'Goodwill from acquisitions' },
    { code: '1150', name: 'Right-of-Use Assets', type: 'Asset', description: 'MFRS 16 lease assets' },
    { code: '1160', name: 'Financial Assets at FVTPL', type: 'Asset', description: 'Fair value through P&L' },
    { code: '1165', name: 'Financial Assets at FVOCI', type: 'Asset', description: 'Fair value through OCI' },
    { code: '1170', name: 'Investments in Associates', type: 'Asset', description: 'Equity-accounted investees' },
    { code: '1180', name: 'Deferred Tax Assets', type: 'Asset', description: 'Future tax benefits' },
    { code: '1190', name: 'Other Non-Current Assets', type: 'Asset', description: 'Miscellaneous non-current assets' },
    
    { code: '1200', name: 'Current Assets', type: 'Asset', description: 'Current assets' },
    { code: '1210', name: 'Inventories', type: 'Asset', description: 'Stock for sale' },
    { code: '1220', name: 'Trade Receivables', type: 'Asset', description: 'Customer receivables' },
    { code: '1225', name: 'Loss Allowance - Trade Receivables', type: 'Asset', description: 'ECL on receivables (MFRS 9)' },
    { code: '1230', name: 'Other Receivables', type: 'Asset', description: 'Non-trade receivables' },
    { code: '1240', name: 'Contract Assets', type: 'Asset', description: 'MFRS 15 contract assets' },
    { code: '1250', name: 'Prepayments and Deposits', type: 'Asset', description: 'Amounts paid in advance' },
    { code: '1260', name: 'Tax Recoverable', type: 'Asset', description: 'Tax refunds receivable' },
    { code: '1270', name: 'Fixed Deposits', type: 'Asset', description: 'Fixed deposits with banks' },
    { code: '1280', name: 'Cash and Bank Balances', type: 'Asset', description: 'Cash on hand and at bank' },
    { code: '1290', name: 'Other Current Assets', type: 'Asset', description: 'Miscellaneous current assets' },
    
    { code: '3000', name: 'Equity', type: 'Equity', description: 'Shareholders\' Equity' },
    { code: '3100', name: 'Share Capital', type: 'Equity', description: 'Issued and paid-up share capital' },
    { code: '3200', name: 'Share Premium', type: 'Equity', description: 'Premium on share issuance' },
    { code: '3300', name: 'Retained Earnings', type: 'Equity', description: 'Accumulated retained profits' },
    { code: '3400', name: 'Revaluation Reserve', type: 'Equity', description: 'Asset revaluation surplus' },
    { code: '3500', name: 'Foreign Exchange Reserve', type: 'Equity', description: 'Forex translation differences' },
    { code: '3600', name: 'Other Reserves', type: 'Equity', description: 'Miscellaneous reserves' },
    { code: '3700', name: 'Non-Controlling Interest', type: 'Equity', description: 'NCI in subsidiaries' },
    
    { code: '2000', name: 'Liabilities', type: 'Liability', description: 'Total Liabilities' },
    { code: '2100', name: 'Non-Current Liabilities', type: 'Liability', description: 'Long-term liabilities' },
    { code: '2110', name: 'Term Loans', type: 'Liability', description: 'Long-term borrowings' },
    { code: '2120', name: 'Lease Liabilities', type: 'Liability', description: 'MFRS 16 lease obligations' },
    { code: '2130', name: 'Deferred Tax Liabilities', type: 'Liability', description: 'Future tax obligations' },
    { code: '2140', name: 'Provisions', type: 'Liability', description: 'Long-term provisions' },
    { code: '2150', name: 'Retirement Benefit Obligations', type: 'Liability', description: 'Employee benefit liabilities' },
    { code: '2160', name: 'Other Non-Current Liabilities', type: 'Liability', description: 'Miscellaneous non-current liabilities' },
    
    { code: '2200', name: 'Current Liabilities', type: 'Liability', description: 'Current liabilities' },
    { code: '2210', name: 'Trade Payables', type: 'Liability', description: 'Supplier payables' },
    { code: '2220', name: 'Other Payables and Accruals', type: 'Liability', description: 'Non-trade payables' },
    { code: '2230', name: 'Contract Liabilities', type: 'Liability', description: 'MFRS 15 deferred revenue' },
    { code: '2240', name: 'Short-Term Borrowings', type: 'Liability', description: 'Bank overdrafts and loans' },
    { code: '2250', name: 'Current Portion of Lease Liabilities', type: 'Liability', description: 'MFRS 16 current portion' },
    { code: '2260', name: 'Current Portion of Term Loans', type: 'Liability', description: 'Current debt portion' },
    { code: '2270', name: 'Tax Payable', type: 'Liability', description: 'Income tax payable' },
    { code: '2280', name: 'Provisions', type: 'Liability', description: 'Short-term provisions' },
    { code: '2290', name: 'Other Current Liabilities', type: 'Liability', description: 'Miscellaneous current liabilities' },
    
    { code: '4000', name: 'Revenue', type: 'Revenue', description: 'Revenue from contracts (MFRS 15)' },
    { code: '4100', name: 'Revenue from Sale of Goods', type: 'Revenue', description: 'Product sales' },
    { code: '4200', name: 'Revenue from Services', type: 'Revenue', description: 'Service income' },
    { code: '4300', name: 'Rental Income', type: 'Revenue', description: 'Property rental income' },
    { code: '4400', name: 'Interest Income', type: 'Revenue', description: 'Interest earned' },
    { code: '4500', name: 'Dividend Income', type: 'Revenue', description: 'Dividends received' },
    { code: '4600', name: 'Other Operating Income', type: 'Revenue', description: 'Miscellaneous operating income' },
    { code: '4700', name: 'Gain on Disposal of Assets', type: 'Revenue', description: 'Gains from asset sales' },
    
    { code: '5000', name: 'Expenses', type: 'Expense', description: 'Total Expenses' },
    { code: '5100', name: 'Cost of Sales', type: 'Expense', description: 'Direct costs of revenue' },
    { code: '5110', name: 'Purchases', type: 'Expense', description: 'Inventory purchases' },
    { code: '5120', name: 'Direct Labour', type: 'Expense', description: 'Direct production labour' },
    { code: '5130', name: 'Direct Overheads', type: 'Expense', description: 'Direct overhead costs' },
    
    { code: '5200', name: 'Administrative Expenses', type: 'Expense', description: 'Admin and general expenses' },
    { code: '5210', name: 'Staff Costs', type: 'Expense', description: 'Salaries, EPF, SOCSO' },
    { code: '5220', name: 'Rental Expenses', type: 'Expense', description: 'Office rent' },
    { code: '5230', name: 'Depreciation Expense', type: 'Expense', description: 'Asset depreciation' },
    { code: '5240', name: 'Amortisation Expense', type: 'Expense', description: 'Intangible amortisation' },
    { code: '5250', name: 'Professional Fees', type: 'Expense', description: 'Legal, audit, tax advisory' },
    { code: '5260', name: 'Insurance', type: 'Expense', description: 'Insurance premiums' },
    
    { code: '5300', name: 'Selling and Distribution Expenses', type: 'Expense', description: 'Sales-related costs' },
    { code: '5310', name: 'Marketing and Advertising', type: 'Expense', description: 'Marketing expenses' },
    { code: '5320', name: 'Delivery and Transportation', type: 'Expense', description: 'Logistics costs' },
    { code: '5330', name: 'Commission Expenses', type: 'Expense', description: 'Sales commissions' },
    
    { code: '5400', name: 'Finance Costs', type: 'Expense', description: 'Interest and finance charges' },
    { code: '5500', name: 'Impairment Losses', type: 'Expense', description: 'Asset impairment (MFRS 136)' },
    { code: '5600', name: 'Loss on Disposal of Assets', type: 'Expense', description: 'Losses from asset sales' },
    { code: '5700', name: 'Income Tax Expense', type: 'Expense', description: 'Current and deferred tax' },
    { code: '5800', name: 'Other Expenses', type: 'Expense', description: 'Miscellaneous expenses' }
  ]
}

export function generateKPMGAccountSet(standard: AccountingStandard): Account[] {
  const template = kpmgChartTemplates[standard]
  
  return template.map(item => ({
    id: generateId(),
    code: item.code,
    name: item.name,
    type: item.type,
    standard: standard,
    description: item.description,
    isActive: true
  }))
}
