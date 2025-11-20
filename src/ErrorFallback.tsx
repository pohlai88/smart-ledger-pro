import { Alert, AlertTitle, AlertDescription } from "./components/ui/alert";
import { Button } from "./components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./components/ui/card";
import { AlertTriangleIcon, RefreshCwIcon, Lightbulb } from "lucide-react";

export const ErrorFallback = ({ error, resetErrorBoundary }) => {
  if (import.meta.env.DEV) throw error;

  const getErrorGuidance = (errorMessage: string): string[] => {
    const guidance: string[] = []
    
    if (errorMessage.includes('balanced') || errorMessage.includes('debit') || errorMessage.includes('credit')) {
      guidance.push('Check that your journal entry debits equal credits')
      guidance.push('Verify all amounts are entered correctly')
      guidance.push('Make sure each line has an account selected')
    }
    
    if (errorMessage.includes('account') || errorMessage.includes('Account')) {
      guidance.push('Go to Chart of Accounts and verify your accounts are set up')
      guidance.push('Make sure accounts are marked as active')
    }
    
    if (errorMessage.includes('required') || errorMessage.includes('missing')) {
      guidance.push('Fill in all required fields (marked with *)')
      guidance.push('Provide detailed transaction descriptions')
    }
    
    if (guidance.length === 0) {
      guidance.push('Try refreshing the page')
      guidance.push('Clear your recent transaction and start over')
      guidance.push('Check your browser console for more details')
    }
    
    return guidance
  }

  const guidance = getErrorGuidance(error.message)

  return (
    <div className="fixed inset-0 bg-background flex items-center justify-center p-4 z-50">
      <div className="w-full max-w-2xl space-y-6">
        <Alert variant="destructive">
          <AlertTriangleIcon className="h-4 w-4" />
          <AlertTitle>Application Error</AlertTitle>
          <AlertDescription>
            The application encountered an unexpected error. Don't worry - your data is safe and this can usually be fixed quickly.
          </AlertDescription>
        </Alert>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Error Details</CardTitle>
            <CardDescription>Technical information about what went wrong</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="text-xs text-destructive bg-muted/50 p-3 rounded border overflow-auto max-h-40 whitespace-pre-wrap">
              {error.message}
            </pre>
          </CardContent>
        </Card>

        {guidance.length > 0 && (
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Lightbulb className="h-4 w-4" />
                How to Fix This
              </CardTitle>
              <CardDescription>Try these steps to resolve the issue</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {guidance.map((tip, i) => (
                  <li key={i} className="text-sm flex items-start gap-2">
                    <span className="text-primary font-semibold">{i + 1}.</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
        
        <div className="flex gap-3">
          <Button 
            onClick={resetErrorBoundary} 
            className="flex-1"
          >
            <RefreshCwIcon className="h-4 w-4 mr-2" />
            Try Again
          </Button>
          <Button 
            onClick={() => window.location.reload()} 
            variant="outline"
            className="flex-1"
          >
            Reload Page
          </Button>
        </div>

        <p className="text-xs text-center text-muted-foreground">
          If this error persists, try clearing your browser cache or contact support for assistance.
        </p>
      </div>
    </div>
  );
}
