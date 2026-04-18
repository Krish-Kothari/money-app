import { useState, useMemo } from 'react'
import { useApp } from '@/lib/store'
import { EXPENSE_CATEGORIES, type ExpenseEntry } from '@/lib/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Modal, FormField, Input, Select, FormWrapper, Toast, useToast } from '@/components/ui/modal'
import { Plus, Trash2, TrendingDown, RotateCcw } from 'lucide-react'

export function Expenses() {
  const { state, dispatch, burnRate, today, currencySymbol, fmt } = useApp()
  const [showAdd, setShowAdd] = useState(false)
  const { toast, showToast } = useToast()

  const [form, setForm] = useState({
    amount: '',
    description: '',
    date: today,
    category: 'essential' as ExpenseEntry['category'],
    recurring: false,
  })

  function handleAdd() {
    const amount = parseFloat(form.amount)
    if (!amount || amount <= 0 || !form.description.trim()) {
      showToast('Please fill in amount and description.', 'error')
      return
    }
    dispatch({
      type: 'ADD_EXPENSE',
      payload: {
        amount,
        description: form.description.trim(),
        date: form.date || today,
        category: form.category,
        recurring: form.recurring,
      },
    })
    setForm({ amount: '', description: '', date: today, category: 'essential', recurring: false })
    setShowAdd(false)
    showToast(`Added ${fmt(amount)} expense`)
  }

  function handleDelete(id: string) {
    dispatch({ type: 'DELETE_EXPENSE', payload: id })
    showToast('Expense removed')
  }

  // Category breakdown
  const categoryBreakdown = useMemo(() => {
    const breakdown: Record<string, number> = {}
    state.expenseEntries.forEach(e => {
      breakdown[e.category] = (breakdown[e.category] || 0) + e.amount
    })
    return Object.entries(breakdown)
      .map(([cat, amount]) => ({
        category: cat as ExpenseEntry['category'],
        amount,
        label: EXPENSE_CATEGORIES[cat as ExpenseEntry['category']],
      }))
      .sort((a, b) => b.amount - a.amount)
  }, [state.expenseEntries])

  const maxCategory = Math.max(...categoryBreakdown.map(c => c.amount), 1)

  const recurringTotal = state.expenseEntries.filter(e => e.recurring).reduce((s, e) => s + e.amount, 0)

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Expenses</h1>
          <p className="text-sm text-muted-foreground mt-1">Know where every penny goes.</p>
        </div>
        <Button onClick={() => setShowAdd(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Expense
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="hover-lift">
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Monthly Burn</p>
            <p className="text-2xl font-bold text-foreground mt-1">{fmt(burnRate)}</p>
          </CardContent>
        </Card>
        <Card className="hover-lift">
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Recurring</p>
            <p className="text-2xl font-bold text-foreground mt-1">{fmt(recurringTotal)}</p>
          </CardContent>
        </Card>
        <Card className="hover-lift">
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Entries</p>
            <p className="text-2xl font-bold text-foreground mt-1">{state.expenseEntries.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Category breakdown */}
      {categoryBreakdown.length > 0 && (
        <Card className="hover-lift">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Spending by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {categoryBreakdown.map((cat) => (
                <div key={cat.category} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-24 shrink-0 truncate">{cat.label}</span>
                  <div className="flex-1 h-6 rounded-md bg-secondary overflow-hidden">
                    <div
                      className="h-full rounded-md bg-foreground/20 transition-all duration-500"
                      style={{ width: `${(cat.amount / maxCategory) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-foreground w-20 text-right">
                    {fmt(cat.amount)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Expense entries */}
      <div className="space-y-2">
        {state.expenseEntries.map((entry) => (
          <Card key={entry.id} className="group hover-lift">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10 shrink-0">
                  <TrendingDown className="h-5 w-5 text-destructive" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-foreground truncate">{entry.description}</p>
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground bg-secondary px-2 py-0.5 rounded-full shrink-0">
                      {EXPENSE_CATEGORIES[entry.category]}
                    </span>
                    {entry.recurring && (
                      <RotateCcw className="h-3 w-3 text-muted-foreground shrink-0" />
                    )}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold text-destructive">-{fmt(entry.amount)}</p>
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

      {state.expenseEntries.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <TrendingDown className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">No expenses recorded yet. Add your first expense.</p>
          </CardContent>
        </Card>
      )}

      {/* Add Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Expense">
        <FormWrapper onSubmit={handleAdd} submitLabel="Add Expense">
          <FormField label={`Amount (${currencySymbol})`}>
            <Input
              type="number"
              placeholder="100"
              value={form.amount}
              onChange={(e) => setForm(f => ({ ...f, amount: e.target.value }))}
            />
          </FormField>
          <FormField label="Description">
            <Input
              placeholder="What did you spend on?"
              value={form.description}
              onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
            />
          </FormField>
          <FormField label="Category">
            <Select
              value={form.category}
              onChange={(e) => setForm(f => ({ ...f, category: e.target.value as ExpenseEntry['category'] }))}
            >
              {Object.entries(EXPENSE_CATEGORIES).map(([key, label]) => (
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
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="recurring"
              checked={form.recurring}
              onChange={(e) => setForm(f => ({ ...f, recurring: e.target.checked }))}
              className="h-4 w-4 rounded border accent-primary"
            />
            <label htmlFor="recurring" className="text-sm text-foreground">Recurring expense</label>
          </div>
        </FormWrapper>
      </Modal>

      <Toast toast={toast} />
    </div>
  )
}
