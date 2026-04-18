import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { LayoutDashboard, TrendingUp, TrendingDown, BookOpen, Wallet } from 'lucide-react'
import { CurrencyToggle } from '@/components/CurrencyToggle'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/income', label: 'Income', icon: TrendingUp },
  { to: '/expenses', label: 'Expenses', icon: TrendingDown },
  { to: '/decisions', label: 'Decisions', icon: BookOpen },
]

export function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 bottom-0 z-40 flex w-[240px] flex-col border-r bg-card">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-primary shadow-glow-sm">
          <Wallet className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-base font-bold tracking-tight text-foreground">money</h1>
          <p className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">for founders</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-smooth',
                isActive
                  ? 'bg-primary/10 text-primary shadow-glow-sm'
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground'
              )
            }
          >
            <Icon className="h-[18px] w-[18px]" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom section */}
      <div className="px-4 pb-4 space-y-3">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-2 px-1">Currency</p>
          <CurrencyToggle />
        </div>
        <div className="rounded-xl border bg-surface-elevated p-4">
          <p className="text-xs font-medium text-muted-foreground mb-1">Built for people who</p>
          <p className="text-xs text-foreground font-medium leading-relaxed">
            don't have a salary.
          </p>
        </div>
      </div>
    </aside>
  )
}
