import type { Account, AccountMapping } from './types'

export interface MappingValidationResult {
  valid: boolean
  errors: MappingValidationError[]
  warnings: MappingValidationWarning[]
}

export interface MappingValidationError {
  mappingId: string
  field: string
  message: string
  severity: 'error'
}

export interface MappingValidationWarning {
  mappingId: string
  field: string
  message: string
  severity: 'warning' | 'info'
}

export interface MappingValidationRule {
  id: string
  name: string
  check: (
    mapping: AccountMapping,
    allMappings: AccountMapping[],
    oldAccounts: Array<{ code: string; name: string; type?: string }>,
    newAccounts: Account[]
  ) => { valid: boolean; message?: string; severity?: 'error' | 'warning' | 'info' }
}

export const MAPPING_VALIDATION_RULES: MappingValidationRule[] = [
  {
    id: 'type-mismatch',
    name: 'Account Type Mismatch',
    check: (mapping, _allMappings, oldAccounts, newAccounts) => {
      const oldAcc = oldAccounts.find(a => a.code === mapping.oldAccountCode)
      const newAcc = newAccounts.find(a => a.id === mapping.newAccountId)
      
      if (!oldAcc?.type || !newAcc?.type) {
        return { valid: true }
      }
      
      const oldType = oldAcc.type.toLowerCase()
      const newType = newAcc.type.toLowerCase()
      
      if (!oldType.includes(newType) && !newType.includes(oldType)) {
        return {
          valid: false,
          message: `Account type mismatch: mapping ${oldAcc.type} account to ${newAcc.type} account. This violates accounting principles.`,
          severity: 'error'
        }
      }
      
      return { valid: true }
    }
  },
  {
    id: 'duplicate-source',
    name: 'Duplicate Source Account',
    check: (mapping, allMappings) => {
      const duplicates = allMappings.filter(
        m => m.oldAccountCode === mapping.oldAccountCode && m.id !== mapping.id
      )
      
      if (duplicates.length > 0) {
        return {
          valid: false,
          message: `Source account ${mapping.oldAccountCode} is mapped multiple times. Each old account should map to only one new account.`,
          severity: 'warning'
        }
      }
      
      return { valid: true }
    }
  },
  {
    id: 'low-confidence',
    name: 'Low Confidence Match',
    check: (mapping) => {
      if (mapping.confidence < 50) {
        return {
          valid: true,
          message: `Low confidence mapping (${mapping.confidence}%). Please review this mapping carefully and verify it's correct.`,
          severity: 'warning'
        }
      }
      return { valid: true }
    }
  },
  {
    id: 'very-low-confidence',
    name: 'Very Low Confidence Match',
    check: (mapping) => {
      if (mapping.confidence < 30) {
        return {
          valid: false,
          message: `Very low confidence (${mapping.confidence}%). This mapping is likely incorrect and should be reviewed or rejected.`,
          severity: 'error'
        }
      }
      return { valid: true }
    }
  },
  {
    id: 'multiple-targets',
    name: 'Multiple Old Accounts to Same New Account',
    check: (mapping, allMappings) => {
      const sameMappings = allMappings.filter(
        m => m.newAccountId === mapping.newAccountId && m.id !== mapping.id
      )
      
      if (sameMappings.length > 2) {
        return {
          valid: true,
          message: `${sameMappings.length + 1} old accounts are mapped to the same new account (${mapping.newAccountCode}). This may indicate a consolidation, please verify.`,
          severity: 'info'
        }
      }
      
      return { valid: true }
    }
  },
  {
    id: 'rejected-mapping',
    name: 'Rejected Mapping Status',
    check: (mapping) => {
      if (mapping.status === 'rejected') {
        return {
          valid: true,
          message: 'This mapping has been rejected and will not be applied.',
          severity: 'info'
        }
      }
      return { valid: true }
    }
  }
]

export function validateMappings(
  mappings: AccountMapping[],
  oldAccounts: Array<{ code: string; name: string; type?: string }>,
  newAccounts: Account[]
): MappingValidationResult {
  const errors: MappingValidationError[] = []
  const warnings: MappingValidationWarning[] = []
  
  for (const mapping of mappings) {
    for (const rule of MAPPING_VALIDATION_RULES) {
      const result = rule.check(mapping, mappings, oldAccounts, newAccounts)
      
      if (!result.valid && result.message) {
        if (result.severity === 'error') {
          errors.push({
            mappingId: mapping.id,
            field: rule.id,
            message: result.message,
            severity: 'error'
          })
        } else if (result.severity === 'warning' || result.severity === 'info') {
          warnings.push({
            mappingId: mapping.id,
            field: rule.id,
            message: result.message,
            severity: result.severity
          })
        }
      } else if (result.message && result.severity) {
        if (result.severity === 'warning' || result.severity === 'info') {
          warnings.push({
            mappingId: mapping.id,
            field: rule.id,
            message: result.message,
            severity: result.severity
          })
        }
      }
    }
  }
  
  return {
    valid: errors.length === 0,
    errors,
    warnings
  }
}

export function validateSingleMapping(
  mapping: AccountMapping,
  allMappings: AccountMapping[],
  oldAccounts: Array<{ code: string; name: string; type?: string }>,
  newAccounts: Account[]
): { errors: MappingValidationError[], warnings: MappingValidationWarning[] } {
  const errors: MappingValidationError[] = []
  const warnings: MappingValidationWarning[] = []
  
  for (const rule of MAPPING_VALIDATION_RULES) {
    const result = rule.check(mapping, allMappings, oldAccounts, newAccounts)
    
    if (!result.valid && result.message) {
      if (result.severity === 'error') {
        errors.push({
          mappingId: mapping.id,
          field: rule.id,
          message: result.message,
          severity: 'error'
        })
      } else if (result.severity === 'warning' || result.severity === 'info') {
        warnings.push({
          mappingId: mapping.id,
          field: rule.id,
          message: result.message,
          severity: result.severity
        })
      }
    } else if (result.message && result.severity) {
      if (result.severity === 'warning' || result.severity === 'info') {
        warnings.push({
          mappingId: mapping.id,
          field: rule.id,
          message: result.message,
          severity: result.severity
        })
      }
    }
  }
  
  return { errors, warnings }
}

export function getMappingStatistics(mappings: AccountMapping[]): {
  total: number
  approved: number
  suggested: number
  rejected: number
  highConfidence: number
  mediumConfidence: number
  lowConfidence: number
  averageConfidence: number
} {
  const total = mappings.length
  const approved = mappings.filter(m => m.status === 'approved').length
  const suggested = mappings.filter(m => m.status === 'suggested').length
  const rejected = mappings.filter(m => m.status === 'rejected').length
  const highConfidence = mappings.filter(m => m.confidence >= 80).length
  const mediumConfidence = mappings.filter(m => m.confidence >= 50 && m.confidence < 80).length
  const lowConfidence = mappings.filter(m => m.confidence < 50).length
  const averageConfidence = total > 0
    ? Math.round(mappings.reduce((sum, m) => sum + m.confidence, 0) / total)
    : 0
  
  return {
    total,
    approved,
    suggested,
    rejected,
    highConfidence,
    mediumConfidence,
    lowConfidence,
    averageConfidence
  }
}
