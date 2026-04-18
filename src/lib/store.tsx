import { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react'
import type { AppState, IncomeEntry, ExpenseEntry, Decision, AnxietyLevel, Currency } from './types'
import { CURRENCY_SYMBOLS } from './types'

const STORAGE_KEY = 'money-app-state'

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

function getToday(): string {
  return new Date().toISOString().split('T')[0]
}

const defaultState: AppState = {
  balance: 0,
  monthlyBurnRate: 0,
  currency: 'USD',
  incomeEntries: [],
  expenseEntries: [],
  decisions: [],
}

function loadState(): AppState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as AppState
      // Ensure currency field exists for older saved states
      if (!parsed.currency) parsed.currency = 'USD'
      return parsed
    }
  } catch {
    // ignore parse errors
  }
  return defaultState
}

function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore storage errors
  }
}

// --- Derived calculations ---

export function calculateRunway(balance: number, monthlyBurn: number): number {
  if (monthlyBurn <= 0) return 99
  return Math.max(0, balance / monthlyBurn)
}

export function calculateBurnRate(expenses: ExpenseEntry[]): number {
  const now = new Date()
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
  const recentExpenses = expenses.filter(e => new Date(e.date) >= thirtyDaysAgo)
  return recentExpenses.reduce((sum, e) => sum + e.amount, 0)
}

export function calculateMonthlyIncome(income: IncomeEntry[]): number {
  const now = new Date()
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
  const recentIncome = income.filter(e => new Date(e.date) >= thirtyDaysAgo)
  return recentIncome.reduce((sum, e) => sum + e.amount, 0)
}

export function getAvgMonthlyIncome(income: IncomeEntry[]): number {
  if (income.length === 0) return 0
  const dates = income.map(e => new Date(e.date).getTime())
  const earliest = Math.min(...dates)
  const latest = Math.max(...dates)
  const months = Math.max(1, (latest - earliest) / (30 * 24 * 60 * 60 * 1000))
  const total = income.reduce((sum, e) => sum + e.amount, 0)
  return total / months
}

export function getAnxietyLevel(runwayMonths: number): AnxietyLevel {
  if (runwayMonths >= 12) return 'zen'
  if (runwayMonths >= 6) return 'comfortable'
  if (runwayMonths >= 3) return 'cautious'
  if (runwayMonths >= 1) return 'nervous'
  return 'critical'
}

export const ANXIETY_CONFIG: Record<AnxietyLevel, { label: string; color: string; emoji: string; message: string }> = {
  zen: { label: 'Zen', color: 'hsl(160, 84%, 44%)', emoji: '', message: 'You have plenty of runway. Breathe easy.' },
  comfortable: { label: 'Comfortable', color: 'hsl(142, 71%, 45%)', emoji: '', message: 'Looking good. Keep doing what you\'re doing.' },
  cautious: { label: 'Cautious', color: 'hsl(38, 92%, 50%)', emoji: '', message: 'Time to start thinking about your next income source.' },
  nervous: { label: 'Nervous', color: 'hsl(25, 95%, 53%)', emoji: '', message: 'Runway is getting short. Take action soon.' },
  critical: { label: 'Critical', color: 'hsl(0, 72%, 51%)', emoji: '', message: 'Immediate attention needed. Consider cutting expenses.' },
}

// --- Reducer ---

type Action =
  | { type: 'SET_BALANCE'; payload: number }
  | { type: 'ADD_INCOME'; payload: Omit<IncomeEntry, 'id'> }
  | { type: 'DELETE_INCOME'; payload: string }
  | { type: 'ADD_EXPENSE'; payload: Omit<ExpenseEntry, 'id'> }
  | { type: 'DELETE_EXPENSE'; payload: string }
  | { type: 'ADD_DECISION'; payload: Omit<Decision, 'id'> }
  | { type: 'DELETE_DECISION'; payload: string }
  | { type: 'UPDATE_BURN_RATE'; payload: number }
  | { type: 'SET_CURRENCY'; payload: Currency }

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_BALANCE':
      return { ...state, balance: action.payload }
    case 'ADD_INCOME':
      return {
        ...state,
        balance: state.balance + action.payload.amount,
        incomeEntries: [{ ...action.payload, id: generateId() }, ...state.incomeEntries],
      }
    case 'DELETE_INCOME': {
      const entry = state.incomeEntries.find(e => e.id === action.payload)
      return {
        ...state,
        balance: entry ? state.balance - entry.amount : state.balance,
        incomeEntries: state.incomeEntries.filter(e => e.id !== action.payload),
      }
    }
    case 'ADD_EXPENSE':
      return {
        ...state,
        balance: state.balance - action.payload.amount,
        expenseEntries: [{ ...action.payload, id: generateId() }, ...state.expenseEntries],
      }
    case 'DELETE_EXPENSE': {
      const entry = state.expenseEntries.find(e => e.id === action.payload)
      return {
        ...state,
        balance: entry ? state.balance + entry.amount : state.balance,
        expenseEntries: state.expenseEntries.filter(e => e.id !== action.payload),
      }
    }
    case 'ADD_DECISION':
      return {
        ...state,
        decisions: [{ ...action.payload, id: generateId() }, ...state.decisions],
      }
    case 'DELETE_DECISION':
      return {
        ...state,
        decisions: state.decisions.filter(d => d.id !== action.payload),
      }
    case 'UPDATE_BURN_RATE':
      return { ...state, monthlyBurnRate: action.payload }
    case 'SET_CURRENCY':
      return { ...state, currency: action.payload }
    default:
      return state
  }
}

// --- Context ---

interface AppContextType {
  state: AppState
  dispatch: React.Dispatch<Action>
  runwayMonths: number
  anxietyLevel: AnxietyLevel
  monthlyIncome: number
  burnRate: number
  avgMonthlyIncome: number
  today: string
  currencySymbol: string
  fmt: (amount: number) => string
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, undefined, loadState)

  const burnRate = calculateBurnRate(state.expenseEntries)
  const effectiveBurn = burnRate > 0 ? burnRate : state.monthlyBurnRate
  const runwayMonths = calculateRunway(state.balance, effectiveBurn)
  const anxietyLevel = getAnxietyLevel(runwayMonths)
  const monthlyIncome = calculateMonthlyIncome(state.incomeEntries)
  const avgMonthlyIncome = getAvgMonthlyIncome(state.incomeEntries)
  const today = getToday()
  const currencySymbol = CURRENCY_SYMBOLS[state.currency]

  function fmt(amount: number): string {
    return `${currencySymbol}${amount.toLocaleString()}`
  }

  useEffect(() => {
    saveState(state)
  }, [state])

  return (
    <AppContext.Provider value={{ state, dispatch, runwayMonths, anxietyLevel, monthlyIncome, burnRate, avgMonthlyIncome, today, currencySymbol, fmt }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp(): AppContextType {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
