import { createRoot } from 'react-dom/client'
import { ErrorBoundary } from "react-error-boundary";
// Conditionally import Spark only if available (for Spark environment)
// This import is optional and won't break if Spark is not available
try {
  if (typeof window !== 'undefined' && (window as unknown as Record<string, unknown>).spark) {
    // Dynamic import - only loads if Spark is available
    // @ts-expect-error - Optional dependency, may not be available in Vercel
    import("@github/spark/spark").catch(() => {
      // Ignore if Spark is not available (expected in Vercel deployment)
    })
  }
} catch {
  // Spark not available - will use Vercel API instead
}

import App from './App.tsx'
import { ErrorFallback } from './ErrorFallback.tsx'

import "./main.css"
import "./styles/theme.css"
import "./index.css"

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary FallbackComponent={ErrorFallback}>
    <App />
  </ErrorBoundary>
)
