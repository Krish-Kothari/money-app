export interface IncomeEntry {
  id: string
  amount: number
  source: string
  date: string
  note: string
  category: 'freelance' | 'contract' | 'investment' | 'side-project' | 'other'
}

export interface ExpenseEntry {
  id: string
  amount: number
  description: string
  date: string
  category: 'essential' | 'tools' | 'team' | 'marketing' | 'lifestyle' | 'other'
  recurring: boolean
}

export interface Decision {
  id: string
  title: string
  amount: number
  type: 'spend' | 'invest' | 'save' | 'cut'
  date: string
  note: string
  impact: 'positive' | 'negative' | 'neutral'
}

export type Currency = 'USD' | 'INR'

export interface AppState {
  balance: number
  monthlyBurnRate: number
  currency: Currency
  incomeEntries: IncomeEntry[]
  expenseEntries: ExpenseEntry[]
  decisions: Decision[]
}

export type AnxietyLevel = 'zen' | 'comfortable' | 'cautious' | 'nervous' | 'critical'

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  USD: '$',
  INR: '₹',
}

export const INCOME_CATEGORIES: Record<IncomeEntry['category'], string> = {
  'freelance': 'Freelance',
  'contract': 'Contract',
  'investment': 'Investment',
  'side-project': 'Side Project',
  'other': 'Other',
}

export const EXPENSE_CATEGORIES: Record<ExpenseEntry['category'], string> = {
  'essential': 'Essential',
  'tools': 'Tools & Software',
  'team': 'Team',
  'marketing': 'Marketing',
  'lifestyle': 'Lifestyle',
  'other': 'Other',
}

export const DECISION_TYPES: Record<Decision['type'], string> = {
  'spend': 'Spend',
  'invest': 'Invest',
  'save': 'Save',
  'cut': 'Cut',
}
