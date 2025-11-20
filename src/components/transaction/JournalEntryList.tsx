import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Checkbox } from '@/components/ui/checkbox'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Trash, CheckCircle, Warning, Selection, TrashSimple } from '@phosphor-icons/react'
import type { Account, JournalEntry } from '@/lib/types'
import { formatCurrency, formatDate } from '@/lib/accounting'

interface JournalEntryListProps {
  entries: JournalEntry[]
  accounts: Account[]
  onDeleteEntry: (id: string) => void
  onBulkDelete: (ids: string[]) => void
  onClearAll: () => void
}

export function JournalEntryList({ entries, accounts, onDeleteEntry, onBulkDelete, onClearAll }: JournalEntryListProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [showClearAllConfirm, setShowClearAllConfirm] = useState(false)

  const toggleSelection = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }

  const toggleSelectAll = () => {
    setSelectedIds(prev => 
      prev.length === entries.length ? [] : entries.map(e => e.id)
    )
  }

  const handleBulkDelete = () => {
    onBulkDelete(selectedIds)
    setSelectedIds([])
    setShowDeleteConfirm(false)
  }

  const handleClearAll = () => {
    onClearAll()
    setSelectedIds([])
    setShowClearAllConfirm(false)
  }

  if (entries.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Journal Entries</CardTitle>
          <CardDescription>Your posted transactions will appear here</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            No journal entries yet. Create your first transaction above.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card data-tour="journal-list">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Journal Entries</CardTitle>
            <CardDescription>Your saved transactions - entries are auto-saved when balanced</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {selectedIds.length > 0 && (
              <>
                <Badge variant="secondary" className="px-3">
                  <Selection className="w-3 h-3 mr-1" />
                  {selectedIds.length} selected
                </Badge>
                <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm">
                      <Trash className="w-4 h-4 mr-2" />
                      Delete Selected
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete {selectedIds.length} Entries?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete {selectedIds.length} journal {selectedIds.length === 1 ? 'entry' : 'entries'}. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleBulkDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </>
            )}
            <AlertDialog open={showClearAllConfirm} onOpenChange={setShowClearAllConfirm}>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <TrashSimple className="w-4 h-4 mr-2" />
                  Clear All
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Clear All Journal Entries?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete all {entries.length} journal {entries.length === 1 ? 'entry' : 'entries'}. This action cannot be undone. Consider exporting your data first.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleClearAll} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Clear All Data
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2 pb-2">
          <Checkbox
            id="select-all"
            checked={selectedIds.length === entries.length}
            onCheckedChange={toggleSelectAll}
          />
          <label htmlFor="select-all" className="text-sm font-medium cursor-pointer">
            Select All ({entries.length})
          </label>
        </div>
        
        {entries.map(entry => (
          <Card key={entry.id} className={`p-4 transition-colors ${selectedIds.includes(entry.id) ? 'border-primary bg-primary/5' : ''}`}>
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1">
                  <Checkbox
                    id={`select-${entry.id}`}
                    checked={selectedIds.includes(entry.id)}
                    onCheckedChange={() => toggleSelection(entry.id)}
                    className="mt-1"
                  />
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{entry.description}</h4>
                      {entry.status === 'posted' ? (
                        <Badge variant="default" className="bg-secondary">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Complete
                        </Badge>
                      ) : entry.status === 'draft' ? (
                        <Badge variant="outline" className="border-muted-foreground">
                          <Warning className="w-3 h-3 mr-1" />
                          Draft
                        </Badge>
                      ) : (
                        <Badge variant="destructive">
                          <Warning className="w-3 h-3 mr-1" />
                          Invalid
                        </Badge>
                      )}
                    </div>
                    <div className="flex gap-4 text-sm text-muted-foreground">
                      <span>{formatDate(entry.date)}</span>
                      {entry.reference && <span>Ref: {entry.reference}</span>}
                    </div>
                  </div>
                </div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <Trash className="w-4 h-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Entry?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete this journal entry. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => onDeleteEntry(entry.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>

              <Separator />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h5 className="text-sm font-medium text-muted-foreground">Debits</h5>
                  {entry.lines.filter(line => line.debit > 0).map(line => (
                    <div key={line.id} className="flex justify-between text-sm gap-2">
                      <span className="font-mono text-xs text-muted-foreground">{line.accountCode}</span>
                      <span className="flex-1">{line.accountName}</span>
                      <span className="font-mono font-medium">{formatCurrency(line.debit)}</span>
                    </div>
                  ))}
                  {entry.lines.filter(line => line.debit > 0).length === 0 && (
                    <p className="text-xs text-muted-foreground">No debits</p>
                  )}
                </div>
                <div className="space-y-2">
                  <h5 className="text-sm font-medium text-muted-foreground">Credits</h5>
                  {entry.lines.filter(line => line.credit > 0).map(line => (
                    <div key={line.id} className="flex justify-between text-sm gap-2">
                      <span className="font-mono text-xs text-muted-foreground">{line.accountCode}</span>
                      <span className="flex-1">{line.accountName}</span>
                      <span className="font-mono font-medium">{formatCurrency(line.credit)}</span>
                    </div>
                  ))}
                  {entry.lines.filter(line => line.credit > 0).length === 0 && (
                    <p className="text-xs text-muted-foreground">No credits</p>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </CardContent>
    </Card>
  )
}
