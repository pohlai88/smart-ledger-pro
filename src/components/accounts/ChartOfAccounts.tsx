import { useState, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Plus, UploadSimple, Table as TableIcon, Trash, Lightbulb, CheckCircle, Warning } from '@phosphor-icons/react'
import { toast } from 'sonner'
import type { Account, AccountType, AccountingStandard } from '@/lib/types'
import { generateId, parseCSV } from '@/lib/accounting'
import { kpmgRecommendations, generateKPMGAccountSet } from '@/lib/kpmg-templates'

interface ChartOfAccountsProps {
  accounts: Account[]
  onAddAccount: (account: Account) => void
  onUpdateAccount: (id: string, updated: Partial<Account>) => void
  onDeleteAccount: (id: string) => void
  onImportAccounts: (accounts: Account[]) => void
}

export function ChartOfAccounts({
  accounts,
  onAddAccount,
  onDeleteAccount,
  onImportAccounts
}: ChartOfAccountsProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false)
  const [isKPMGDialogOpen, setIsKPMGDialogOpen] = useState(false)
  const [selectedStandard, setSelectedStandard] = useState<AccountingStandard>('GAAP')
  const [newAccount, setNewAccount] = useState<Partial<Account>>({
    code: '',
    name: '',
    type: 'Asset',
    standard: 'GAAP',
    isActive: true
  })
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleAddAccount = () => {
    if (!newAccount.code || !newAccount.name || !newAccount.type) {
      toast.error('Please fill in all required fields')
      return
    }

    const codeExists = accounts.some(a => a.code === newAccount.code)
    if (codeExists) {
      toast.error('Account code already exists')
      return
    }

    const account: Account = {
      id: generateId(),
      code: newAccount.code,
      name: newAccount.name,
      type: newAccount.type as AccountType,
      standard: newAccount.standard as AccountingStandard || 'GAAP',
      description: newAccount.description,
      isActive: true
    }

    onAddAccount(account)
    setNewAccount({
      code: '',
      name: '',
      type: 'Asset',
      standard: 'GAAP',
      isActive: true
    })
    setIsAddDialogOpen(false)
    toast.success('Account added successfully')
  }

  const handleImportCSV = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string
        const rows = parseCSV(content)
        
        if (rows.length < 2) {
          toast.error('CSV file is empty or invalid')
          return
        }

        const headers = rows[0].map(h => h.toLowerCase().trim())
        const codeIndex = headers.indexOf('code')
        const nameIndex = headers.indexOf('name')
        const typeIndex = headers.indexOf('type')
        
        if (codeIndex === -1 || nameIndex === -1 || typeIndex === -1) {
          toast.error('CSV must have columns: code, name, type')
          return
        }

        const imported: Account[] = []
        const existingCodes = new Set(accounts.map(a => a.code))
        
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i]
          const code = row[codeIndex]?.trim()
          const name = row[nameIndex]?.trim()
          const type = row[typeIndex]?.trim()

          if (!code || !name || !type) continue
          if (existingCodes.has(code)) continue

          const validTypes: AccountType[] = ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense']
          const matchedType = validTypes.find(t => t.toLowerCase() === type.toLowerCase())
          
          if (!matchedType) continue

          imported.push({
            id: generateId(),
            code,
            name,
            type: matchedType,
            standard: 'GAAP',
            isActive: true
          })
        }

        if (imported.length === 0) {
          toast.error('No valid accounts found in CSV')
          return
        }

        onImportAccounts(imported)
        setIsImportDialogOpen(false)
        toast.success(`Imported ${imported.length} accounts`)
      } catch (error) {
        toast.error('Failed to parse CSV file')
      }
    }

    reader.readAsText(file)
  }

  const handleImportKPMGTemplate = () => {
    const template = generateKPMGAccountSet(selectedStandard)
    const existingCodes = new Set(accounts.map(a => a.code))
    const newAccounts = template.filter(account => !existingCodes.has(account.code))
    
    if (newAccounts.length === 0) {
      toast.error('All accounts from this template already exist')
      return
    }
    
    onImportAccounts(newAccounts)
    setIsKPMGDialogOpen(false)
    toast.success(`Imported ${newAccounts.length} KPMG-recommended accounts (${selectedStandard})`)
  }

  const accountsByType = accounts.reduce((acc, account) => {
    if (!acc[account.type]) {
      acc[account.type] = []
    }
    acc[account.type].push(account)
    return acc
  }, {} as Record<string, Account[]>)

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Chart of Accounts</CardTitle>
              <CardDescription>Manage your general ledger accounts</CardDescription>
            </div>
            <div className="flex gap-2">
              <Dialog open={isKPMGDialogOpen} onOpenChange={setIsKPMGDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Lightbulb className="w-4 h-4 mr-2" />
                    KPMG Recommended
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-3xl max-h-[90vh]">
                  <DialogHeader>
                    <DialogTitle>KPMG Recommended Chart of Accounts</DialogTitle>
                    <DialogDescription>
                      Select an accounting framework to import KPMG-recommended account structure
                    </DialogDescription>
                  </DialogHeader>
                  
                  <Tabs value={selectedStandard} onValueChange={(v) => setSelectedStandard(v as AccountingStandard)} className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="GAAP">US GAAP</TabsTrigger>
                      <TabsTrigger value="IFRS">IFRS</TabsTrigger>
                      <TabsTrigger value="MFRS">MFRS</TabsTrigger>
                    </TabsList>
                    
                    {(['GAAP', 'IFRS', 'MFRS'] as AccountingStandard[]).map(standard => {
                      const rec = kpmgRecommendations[standard]
                      return (
                        <TabsContent key={standard} value={standard} className="space-y-4">
                          <ScrollArea className="h-[500px] pr-4">
                            <div className="space-y-4">
                              <div>
                                <h3 className="text-lg font-semibold mb-2">{rec.title}</h3>
                                <p className="text-sm text-muted-foreground">{rec.description}</p>
                              </div>
                              
                              <div className="space-y-3">
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2">
                                    <CheckCircle className="w-5 h-5 text-secondary" />
                                    <h4 className="font-medium">Advantages</h4>
                                  </div>
                                  <ul className="space-y-1 ml-7">
                                    {rec.advantages.map((advantage, i) => (
                                      <li key={i} className="text-sm text-muted-foreground">• {advantage}</li>
                                    ))}
                                  </ul>
                                </div>
                                
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2">
                                    <Warning className="w-5 h-5 text-accent" />
                                    <h4 className="font-medium">Considerations</h4>
                                  </div>
                                  <ul className="space-y-1 ml-7">
                                    {rec.considerations.map((consideration, i) => (
                                      <li key={i} className="text-sm text-muted-foreground">• {consideration}</li>
                                    ))}
                                  </ul>
                                </div>
                                
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2">
                                    <Lightbulb className="w-5 h-5 text-primary" />
                                    <h4 className="font-medium">Best Suited For</h4>
                                  </div>
                                  <ul className="space-y-1 ml-7">
                                    {rec.bestFor.map((item, i) => (
                                      <li key={i} className="text-sm text-muted-foreground">• {item}</li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                              
                              <Alert>
                                <Lightbulb className="w-4 h-4" />
                                <AlertTitle>KPMG Professional Guidance</AlertTitle>
                                <AlertDescription>
                                  This template follows KPMG's recommended account structure for {standard}. 
                                  It includes all essential account categories with proper classification and numbering conventions.
                                </AlertDescription>
                              </Alert>
                            </div>
                          </ScrollArea>
                        </TabsContent>
                      )
                    })}
                  </Tabs>
                  
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsKPMGDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleImportKPMGTemplate}>
                      Import {selectedStandard} Template
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <UploadSimple className="w-4 h-4 mr-2" />
                    Import CSV
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Import Chart of Accounts</DialogTitle>
                    <DialogDescription>
                      Upload a CSV file with columns: code, name, type
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Alert>
                      <TableIcon className="w-4 h-4" />
                      <AlertDescription>
                        <strong>CSV Format:</strong> code, name, type
                        <br />
                        Example: 1010, Cash, Asset
                      </AlertDescription>
                    </Alert>
                    <Input
                      ref={fileInputRef}
                      type="file"
                      accept=".csv"
                      onChange={handleImportCSV}
                    />
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Account
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Account</DialogTitle>
                    <DialogDescription>Create a new general ledger account</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="account-code">Account Code *</Label>
                      <Input
                        id="account-code"
                        placeholder="e.g., 1010"
                        value={newAccount.code}
                        onChange={(e) => setNewAccount({ ...newAccount, code: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="account-name">Account Name *</Label>
                      <Input
                        id="account-name"
                        placeholder="e.g., Cash"
                        value={newAccount.name}
                        onChange={(e) => setNewAccount({ ...newAccount, name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="account-type">Account Type *</Label>
                      <Select
                        value={newAccount.type}
                        onValueChange={(value) => setNewAccount({ ...newAccount, type: value as AccountType })}
                      >
                        <SelectTrigger id="account-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Asset">Asset</SelectItem>
                          <SelectItem value="Liability">Liability</SelectItem>
                          <SelectItem value="Equity">Equity</SelectItem>
                          <SelectItem value="Revenue">Revenue</SelectItem>
                          <SelectItem value="Expense">Expense</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="account-standard">Accounting Standard *</Label>
                      <Select
                        value={newAccount.standard}
                        onValueChange={(value) => setNewAccount({ ...newAccount, standard: value as AccountingStandard })}
                      >
                        <SelectTrigger id="account-standard">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="GAAP">US GAAP</SelectItem>
                          <SelectItem value="IFRS">IFRS</SelectItem>
                          <SelectItem value="MFRS">MFRS</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="account-description">Description (Optional)</Label>
                      <Input
                        id="account-description"
                        placeholder="Brief description"
                        value={newAccount.description || ''}
                        onChange={(e) => setNewAccount({ ...newAccount, description: e.target.value })}
                      />
                    </div>
                    <Button onClick={handleAddAccount} className="w-full">
                      Add Account
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {accounts.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No accounts yet. Add accounts manually or import from CSV.
            </p>
          ) : (
            <div className="space-y-6">
              {(['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'] as AccountType[]).map(type => {
                const typeAccounts = accountsByType[type] || []
                if (typeAccounts.length === 0) return null

                return (
                  <div key={type} className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{type}</Badge>
                      <span className="text-sm text-muted-foreground">
                        {typeAccounts.length} account{typeAccounts.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {typeAccounts.sort((a, b) => a.code.localeCompare(b.code)).map(account => (
                        <Card key={account.id} className="p-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 flex-1">
                              <span className="font-mono text-sm text-muted-foreground min-w-[60px]">
                                {account.code}
                              </span>
                              <div className="flex-1">
                                <p className="font-medium">{account.name}</p>
                                {account.description && (
                                  <p className="text-sm text-muted-foreground">{account.description}</p>
                                )}
                              </div>
                              <Badge variant="outline" className="text-xs">
                                {account.standard}
                              </Badge>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onDeleteAccount(account.id)}
                            >
                              <Trash className="w-4 h-4" />
                            </Button>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
