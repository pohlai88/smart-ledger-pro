/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly DEV?: boolean
  readonly PROD?: boolean
  readonly MODE?: string
  readonly VITE_USE_BACKEND_STORAGE?: string
  readonly VITE_BACKEND_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare const GITHUB_RUNTIME_PERMANENT_NAME: string
declare const BASE_KV_SERVICE_URL: string

interface SparkLLM {
  llmPrompt(strings: TemplateStringsArray, ...values: any[]): string
  llm(prompt: string, modelName?: string, jsonMode?: boolean): Promise<string>
  user(): Promise<{
    avatarUrl: string
    email: string
    id: string
    isOwner: boolean
    login: string
  }>
  kv: {
    keys(): Promise<string[]>
    get<T>(key: string): Promise<T | undefined>
    set<T>(key: string, value: T): Promise<void>
    delete(key: string): Promise<void>
  }
}

declare global {
  interface Window {
    spark: SparkLLM
  }
  
  const spark: SparkLLM
}