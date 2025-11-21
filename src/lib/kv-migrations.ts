import type { Account, JournalEntry, AccountMapping, AIAuditLog } from './types'

export const CURRENT_KV_VERSION = 1

export interface KVPayload<T> {
  version: number
  data: T
  migratedAt?: string
}

export const DEFAULT_STATE = {
  accounts: [] as Account[],
  entries: [] as JournalEntry[],
  mappings: [] as AccountMapping[],
  aiLogs: [] as AIAuditLog[]
}

type MigrationFunction = (data: any) => any

const migrations: Record<number, MigrationFunction> = {
  0: (data: any) => {
    if (data.entries && Array.isArray(data.entries)) {
      data.entries = data.entries.map((e: any) => ({
        ...e,
        status: e.status || 'posted'
      }))
    }
    return data
  }
}

export function migrateKVData<T>(
  payload: any,
  key: keyof typeof DEFAULT_STATE
): T {
  if (!payload || typeof payload !== 'object') {
    return DEFAULT_STATE[key] as T
  }
  
  let version: number
  let data: any
  
  if ('version' in payload && 'data' in payload) {
    version = payload.version || 0
    data = payload.data
  } else {
    version = 0
    data = payload
  }
  
  if (data === null || data === undefined) {
    return DEFAULT_STATE[key] as T
  }
  
  while (version < CURRENT_KV_VERSION) {
    const migrate = migrations[version]
    if (migrate) {
      try {
        data = migrate(data)
      } catch (error) {
        if (import.meta.env.DEV) {
          console.error(`Migration from version ${version} failed:`, error)
        }
        return DEFAULT_STATE[key] as T
      }
    }
    version++
  }
  
  return data as T
}

export function wrapForKV<T>(data: T): KVPayload<T> {
  return {
    version: CURRENT_KV_VERSION,
    data,
    migratedAt: new Date().toISOString()
  }
}

export function ensureValidArray<T>(value: T[] | null | undefined, defaultValue: T[] = []): T[] {
  if (!value || !Array.isArray(value)) {
    return defaultValue
  }
  return value
}
