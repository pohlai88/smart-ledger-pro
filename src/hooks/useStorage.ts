/**
 * useStorage Hook
 * 
 * Replacement for Spark's useKV hook that works in both Spark and Vercel.
 * Uses localStorage by default, with optional backend support.
 */

import { useState, useEffect, useCallback } from 'react'
import { kvStorage } from '@/lib/spark-adapter'

export function useStorage<T>(key: string, defaultValue: T): [T, (value: T | ((prev: T) => T)) => Promise<void>] {
    const [value, setValue] = useState<T>(defaultValue)
    const [isLoading, setIsLoading] = useState(true)

    // Load initial value
    useEffect(() => {
        let isMounted = true

        kvStorage.get<T>(key).then((loadedValue) => {
            if (isMounted) {
                setValue(loadedValue !== undefined ? loadedValue : defaultValue)
                setIsLoading(false)
            }
        }).catch(() => {
            if (isMounted) {
                setValue(defaultValue)
                setIsLoading(false)
            }
        })

        return () => {
            isMounted = false
        }
    }, [key, defaultValue])

    // Save function
    const setStorageValue = useCallback(async (newValue: T | ((prev: T) => T)) => {
        setValue((prev) => {
            const valueToStore = typeof newValue === 'function'
                ? (newValue as (prev: T) => T)(prev)
                : newValue

            // Save asynchronously
            kvStorage.set(key, valueToStore).catch((error) => {
                console.error(`Failed to save ${key}:`, error)
            })

            return valueToStore
        })
    }, [key])

    // Return loading state as third value if needed
    return [value, setStorageValue]
}

// Alias for compatibility with Spark's useKV
export const useKV = useStorage

