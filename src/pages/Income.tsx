import { useState } from 'react'
import { useApp } from '@/lib/store'
import { INCOME_CATEGORIES, type IncomeEntry } from '@/lib/types'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Modal, FormField, Input, Select, Textarea, FormWrapper, Toast, useToast } from '@/components/ui/modal'
import { Plus, Trash2, TrendingUp } from 'lucide-react'

export function Income() {
  const { state, dispatch, monthlyIncome, avgMonthlyIncome, today, currencySymbol, fmt } = useApp()
  const [showAdd, setShowAdd] = useState(false)
  const { toast, showToast } = useToast()

  const [form, setForm] = useState({
    amount: '',
    source: '',
    date: today,
    note: '',
    category: 'freelance' as IncomeEntry['category'],
  })

  function handleAdd() {
    const amount = parseFloat(form.amount)
    if (!amount || amount <= 0 || !form.source.trim()) {
      showToast('Please fill in amount and source.', 'error')
      return
    }
    dispatch({
      type: 'ADD_INCOME',
      payload: {
        amount,
        source: form.source.trim(),
        date: form.date || today,
        note: form.note.trim(),
        category: form.category,
      },
    })
    setForm({ amount: '', source: '', date: today, note: '', category: 'freelance' })
    setShowAdd(false)
    showToast(`Added ${fmt(amount)} income`)
  }

  function handleDelete(id: string) {
    dispatch({ type: 'DELETE_INCOME', payload: id })
    showToast('Income entry removed')
  }

  // Group entries by month
  const grouped = state.incomeEntries.reduce<Record<string, IncomeEntry[]>>((acc, entry) => {
    const d = new Date(entry.date)
    const key = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    if (!acc[key]) acc[key] = []
    acc[key].push(entry)
    return acc
  }, {})

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Income</h1>
          <p className="text-sm text-muted-foreground mt-1">Track every payment that comes in.</p>
        </div>
        <Button onClick={() => setShowAdd(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Income
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="hover-lift">
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">This Month</p>
            <p className="text-2xl font-bold text-foreground mt-1">{fmt(monthlyIncome)}</p>
          </CardContent>
        </Card>
        <Card className="hover-lift">
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Average / Month</p>
            <p className="text-2xl font-bold text-foreground mt-1">{fmt(avgMonthlyIncome)}</p>
          </CardContent>
        </Card>
        <Card className="hover-lift">
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Entries</p>
            <p className="text-2xl font-bold text-foreground mt-1">{state.incomeEntries.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Income entries */}
      {Object.entries(grouped).map(([month, entries]) => (
        <div key={month}>
          <div className="flex items-center gap-2 mb-3">
            <h2 className="text-sm font-semibold text-foreground">{month}</h2>
            <span className="text-xs text-muted-foreground">
              {fmt(entries.reduce((s, e) => s + e.amount, 0))}
            </span>
          </div>
          <div className="space-y-2">
            {entries.map((entry) => (
              <Card key={entry.id} className="group hover-lift">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 shrink-0">
                      <TrendingUp className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-foreground truncate">{entry.source}</p>
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground bg-secondary px-2 py-0.5 rounded-full shrink-0">
                          {INCOME_CATEGORIES[entry.category]}
                        </span>
                      </div>
                      {entry.note && (
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">{entry.note}</p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-semibold text-primary">+{fmt(entry.amount)}</p>
                      <p className="text-[11px] text-muted-foreground">{entry.date}</p>
                    </div>
                    <button
                      onClick={() => handleDelete(entry.id)}
                      className="opacity-0 group-hover:opacity-100 flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-smooth shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}

      {state.incomeEntries.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <TrendingUp className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">No income recorded yet. Add your first entry.</p>
          </CardContent>
        </Card>
      )}

      {/* Add Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Income">
        <FormWrapper onSubmit={handleAdd} submitLabel="Add Income">
          <FormField label={`Amount (${currencySymbol})`}>
            <Input
              type="number"
              placeholder="5000"
              value={form.amount}
              onChange={(e) => setForm(f => ({ ...f, amount: e.target.value }))}
            />
          </FormField>
          <FormField label="Source">
            <Input
              placeholder="Client name or project"
              value={form.source}
              onChange={(e) => setForm(f => ({ ...f, source: e.target.value }))}
            />
          </FormField>
          <FormField label="Category">
            <Select
              value={form.category}
              onChange={(e) => setForm(f => ({ ...f, category: e.target.value as IncomeEntry['category'] }))}
            >
              {Object.entries(INCOME_CATEGORIES).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Date">
            <Input
              type="date"
              value={form.date}
              onChange={(e) => setForm(f => ({ ...f, date: e.target.value }))}
            />
          </FormField>
          <FormField label="Note (optional)">
            <Textarea
              placeholder="Any context about this income..."
              value={form.note}
              onChange={(e) => setForm(f => ({ ...f, note: e.target.value }))}
            />
          </FormField>
        </FormWrapper>
      </Modal>

      <Toast toast={toast} />
    </div>
  )
}
