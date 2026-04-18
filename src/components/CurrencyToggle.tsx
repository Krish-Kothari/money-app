import { useApp } from '@/lib/store'
import type { Currency } from '@/lib/types'
import { cn } from '@/lib/utils'

export function CurrencyToggle() {
  const { state, dispatch } = useApp()

  function toggle(currency: Currency) {
    dispatch({ type: 'SET_CURRENCY', payload: currency })
  }

  return (
    <div className="flex items-center rounded-lg border bg-secondary p-0.5">
      <button
        onClick={() => toggle('USD')}
        className={cn(
          'flex items-center justify-center rounded-md px-3 py-1.5 text-xs font-semibold transition-smooth',
          state.currency === 'USD'
            ? 'bg-primary text-primary-foreground shadow-glow-sm'
            : 'text-muted-foreground hover:text-foreground'
        )}
      >
        $ USD
      </button>
      <button
        onClick={() => toggle('INR')}
        className={cn(
          'flex items-center justify-center rounded-md px-3 py-1.5 text-xs font-semibold transition-smooth',
          state.currency === 'INR'
            ? 'bg-primary text-primary-foreground shadow-glow-sm'
            : 'text-muted-foreground hover:text-foreground'
        )}
      >
        &#8377; INR
      </button>
    </div>
  )
}
