/**
 * Spark API Adapter
 * 
 * This adapter provides a unified interface for Spark APIs that works both
 * in Spark environment and in regular deployments (Vercel).
 * 
 * In Spark: Uses window.spark APIs directly
 * In Vercel: Uses API routes and localStorage
 */

// Check if we're running in Spark environment
const isSparkEnvironment = (): boolean => {
    return typeof window !== 'undefined' &&
        typeof (window as unknown as Record<string, unknown>).spark !== 'undefined' &&
        typeof ((window as unknown as Record<string, unknown>).spark as { llm?: unknown })?.llm === 'function'
}

/**
 * LLM API Adapter
 * Calls OpenAI API either through Spark or Vercel API route
 */
export async function callLLM(
    prompt: string,
    model: string = 'gpt-4o',
    jsonMode: boolean = true
): Promise<string> {
    if (isSparkEnvironment()) {
        // Use Spark's LLM API
        const spark = (window as unknown as Record<string, unknown>).spark as { llm: (p: string, m: string, j: boolean) => Promise<string> }
        return await spark.llm(prompt, model, jsonMode)
    } else {
        // Use Vercel API route
        const response = await fetch('/api/llm', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                prompt,
                model,
                jsonMode,
            }),
        })

        if (!response.ok) {
            const error = await response.text()
            throw new Error(`LLM API error: ${error}`)
        }

        const data = await response.json()
        return data.response
    }
}

/**
 * KV Storage Adapter
 * Uses Spark KV in Spark environment, localStorage + optional API in Vercel
 */
export class KVStorage {
    private useBackend: boolean = false
    private backendUrl: string = ''

    constructor() {
        // Check if backend storage is configured
        if (typeof window !== 'undefined') {
            this.useBackend = (import.meta.env?.VITE_USE_BACKEND_STORAGE || '') === 'true'
            this.backendUrl = import.meta.env?.VITE_BACKEND_URL || ''
        }
    }

    async get<T>(key: string): Promise<T | undefined> {
        if (isSparkEnvironment()) {
            const spark = (window as unknown as Record<string, unknown>).spark as { kv: { get: <T>(k: string) => Promise<T | undefined> } }
            return await spark.kv.get<T>(key)
        }

        if (this.useBackend && this.backendUrl) {
            try {
                const response = await fetch(`${this.backendUrl}/api/kv/${key}`)
                if (response.ok) {
                    const data = await response.json()
                    return data.value as T
                }
            } catch (error) {
                console.warn('Backend storage failed, falling back to localStorage:', error)
            }
        }

        // Fallback to localStorage
        const item = localStorage.getItem(key)
        if (item === null) return undefined
        try {
            return JSON.parse(item) as T
        } catch {
            return undefined
        }
    }

    async set<T>(key: string, value: T): Promise<void> {
        if (isSparkEnvironment()) {
            const spark = (window as unknown as Record<string, unknown>).spark as { kv: { set: <T>(k: string, v: T) => Promise<void> } }
            return await spark.kv.set(key, value)
        }

        if (this.useBackend && this.backendUrl) {
            try {
                await fetch(`${this.backendUrl}/api/kv/${key}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ value }),
                })
                return
            } catch (error) {
                console.warn('Backend storage failed, falling back to localStorage:', error)
            }
        }

        // Fallback to localStorage
        localStorage.setItem(key, JSON.stringify(value))
    }

    async delete(key: string): Promise<void> {
        if (isSparkEnvironment()) {
            const spark = (window as unknown as Record<string, unknown>).spark as { kv: { delete: (k: string) => Promise<void> } }
            return await spark.kv.delete(key)
        }

        if (this.useBackend && this.backendUrl) {
            try {
                await fetch(`${this.backendUrl}/api/kv/${key}`, {
                    method: 'DELETE',
                })
                return
            } catch (error) {
                console.warn('Backend storage failed, falling back to localStorage:', error)
            }
        }

        // Fallback to localStorage
        localStorage.removeItem(key)
    }

    async keys(): Promise<string[]> {
        if (isSparkEnvironment()) {
            const spark = (window as unknown as Record<string, unknown>).spark as { kv: { keys: () => Promise<string[]> } }
            return await spark.kv.keys()
        }

        if (this.useBackend && this.backendUrl) {
            try {
                const response = await fetch(`${this.backendUrl}/api/kv/keys`)
                if (response.ok) {
                    const data = await response.json()
                    return data.keys as string[]
                }
            } catch (error) {
                console.warn('Backend storage failed, falling back to localStorage:', error)
            }
        }

        // Fallback to localStorage
        const keys: string[] = []
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i)
            if (key) keys.push(key)
        }
        return keys
    }
}

// Export singleton instance
export const kvStorage = new KVStorage()

/**
 * User API Adapter
 * Gets user information from Spark or returns mock data
 */
export async function getUser(): Promise<{
    avatarUrl: string
    email: string
    id: string
    isOwner: boolean
    login: string
}> {
    if (isSparkEnvironment()) {
        const spark = (window as unknown as Record<string, unknown>).spark as { user: () => Promise<{ avatarUrl: string; email: string; id: string; isOwner: boolean; login: string }> }
        return await spark.user()
    }

    // Return mock user data for non-Spark environments
    // In production, you might want to implement real authentication
    return {
        login: 'user',
        email: 'user@example.com',
        avatarUrl: '',
        id: 'user-id',
        isOwner: true,
    }
}

