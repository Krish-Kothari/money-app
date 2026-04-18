import { useState } from 'react'
import { useApp } from '@/lib/store'
import { DECISION_TYPES, type Decision } from '@/lib/types'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Modal, FormField, Input, Select, Textarea, FormWrapper, Toast, useToast } from '@/components/ui/modal'
import { Plus, Trash2, BookOpen, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'

const IMPACT_OPTIONS = [
  { value: 'positive', label: 'Positive' },
  { value: 'negative', label: 'Negative' },
  { value: 'neutral', label: 'Neutral' },
] as const

const TYPE_COLORS: Record<Decision['type'], string> = {
  spend: 'bg-destructive/10 text-destructive',
  invest: 'bg-primary/10 text-primary',
  save: 'bg-success/10 text-success',
  cut: 'bg-warning/10 text-warning',
}

export function Decisions() {
  const { state, dispatch, today, currencySymbol, fmt } = useApp()
  const [showAdd, setShowAdd] = useState(false)
  const { toast, showToast } = useToast()

  const [form, setForm] = useState({
    title: '',
    amount: '',
    type: 'spend' as Decision['type'],
    date: today,
    note: '',
    impact: 'neutral' as Decision['impact'],
  })

  function handleAdd() {
    const amount = parseFloat(form.amount)
    if (!amount || amount <= 0 || !form.title.trim()) {
      showToast('Please fill in title and amount.', 'error')
      return
    }
    dispatch({
      type: 'ADD_DECISION',
      payload: {
        title: form.title.trim(),
        amount,
        type: form.type,
        date: form.date || today,
        note: form.note.trim(),
        impact: form.impact,
      },
    })
    setForm({ title: '', amount: '', type: 'spend', date: today, note: '', impact: 'neutral' })
    setShowAdd(false)
    showToast('Decision logged')
  }

  function handleDelete(id: string) {
    dispatch({ type: 'DELETE_DECISION', payload: id })
    showToast('Decision removed')
  }

  const positiveCount = state.decisions.filter(d => d.impact === 'positive').length
  const totalAmount = state.decisions.reduce((s, d) => s + d.amount, 0)

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Decision Log</h1>
          <p className="text-sm text-muted-foreground mt-1">Document the choices that shape your runway.</p>
        </div>
        <Button onClick={() => setShowAdd(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Log Decision
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="hover-lift">
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Decisions</p>
            <p className="text-2xl font-bold text-foreground mt-1">{state.decisions.length}</p>
          </CardContent>
        </Card>
        <Card className="hover-lift">
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Positive Impact</p>
            <p className="text-2xl font-bold text-foreground mt-1">{positiveCount}</p>
          </CardContent>
        </Card>
        <Card className="hover-lift">
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Value</p>
            <p className="text-2xl font-bold text-foreground mt-1">{fmt(totalAmount)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Decision entries */}
      <div className="space-y-3">
        {state.decisions.map((decision) => (
          <Card key={decision.id} className="group hover-lift">
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                {/* Impact indicator */}
                <div className={cn(
                  'mt-1 flex h-10 w-10 items-center justify-center rounded-xl shrink-0',
                  decision.impact === 'positive' ? 'bg-success/10' :
                  decision.impact === 'negative' ? 'bg-destructive/10' : 'bg-warning/10'
                )}>
                  {decision.impact === 'positive' ? (
                    <ArrowUpRight className="h-5 w-5 text-success" />
                  ) : decision.impact === 'negative' ? (
                    <ArrowDownRight className="h-5 w-5 text-destructive" />
                  ) : (
                    <Minus className="h-5 w-5 text-warning" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-foreground">{decision.title}</p>
                    <span className={cn(
                      'text-[10px] uppercase tracking-wider font-medium px-2 py-0.5 rounded-full',
                      TYPE_COLORS[decision.type]
                    )}>
                      {DECISION_TYPES[decision.type]}
                    </span>
                  </div>
                  {decision.note && (
                    <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{decision.note}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-2">{decision.date}</p>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-foreground">{fmt(decision.amount)}</p>
                </div>

                <button
                  onClick={() => handleDelete(decision.id)}
                  className="opacity-0 group-hover:opacity-100 flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-smooth shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {state.decisions.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <BookOpen className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">No decisions logged yet. Start documenting your financial choices.</p>
          </CardContent>
        </Card>
      )}

      {/* Add Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Log Decision">
        <FormWrapper onSubmit={handleAdd} submitLabel="Log Decision">
          <FormField label="What did you decide?">
            <Input
              placeholder="e.g. Hired a part-time designer"
              value={form.title}
              onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
            />
          </FormField>
          <FormField label={`Amount (${currencySymbol})`}>
            <Input
              type="number"
              placeholder="500"
              value={form.amount}
              onChange={(e) => setForm(f => ({ ...f, amount: e.target.value }))}
            />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Type">
              <Select
                value={form.type}
                onChange={(e) => setForm(f => ({ ...f, type: e.target.value as Decision['type'] }))}
              >
                {Object.entries(DECISION_TYPES).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Impact">
              <Select
                value={form.impact}
                onChange={(e) => setForm(f => ({ ...f, impact: e.target.value as Decision['impact'] }))}
              >
                {IMPACT_OPTIONS.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </Select>
            </FormField>
          </div>
          <FormField label="Date">
            <Input
              type="date"
              value={form.date}
              onChange={(e) => setForm(f => ({ ...f, date: e.target.value }))}
            />
          </FormField>
          <FormField label="Context (optional)">
            <Textarea
              placeholder="Why did you make this decision? What were you thinking?"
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
