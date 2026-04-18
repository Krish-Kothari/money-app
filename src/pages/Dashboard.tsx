import { useMemo } from 'react'
import { useApp, ANXIETY_CONFIG } from '@/lib/store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AnxietyMeter } from '@/components/AnxietyMeter'
import { RunwayChart } from '@/components/RunwayChart'
import { DECISION_TYPES } from '@/lib/types'
import { ArrowDownRight, ArrowUpRight, Wallet, Activity, TrendingDown, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

function StatCard({ label, value, icon: Icon, trend, trendLabel, accentClass }: {
  label: string
  value: string
  icon: React.ElementType
  trend?: 'up' | 'down'
  trendLabel?: string
  accentClass?: string
}) {
  return (
    <Card className="hover-lift">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</p>
            <p className={cn('text-2xl font-bold text-foreground', accentClass)}>{value}</p>
            {trendLabel && (
              <div className="flex items-center gap-1">
                {trend === 'up' ? (
                  <ArrowUpRight className="h-3 w-3 text-success" />
                ) : (
                  <ArrowDownRight className="h-3 w-3 text-destructive" />
                )}
                <span className={cn(
                  'text-xs font-medium',
                  trend === 'up' ? 'text-success' : 'text-destructive'
                )}>
                  {trendLabel}
                </span>
              </div>
            )}
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <Icon className="h-5 w-5 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function Dashboard() {
  const { state, runwayMonths, anxietyLevel, monthlyIncome, burnRate, fmt } = useApp()
  const config = ANXIETY_CONFIG[anxietyLevel]

  const recentDecisions = state.decisions.slice(0, 3)

  const netFlow = monthlyIncome - burnRate

  const incomeByMonth = useMemo(() => {
    const last6 = []
    const now = new Date()
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthStr = d.toLocaleDateString('en-US', { month: 'short' })
      const monthIncome = state.incomeEntries
        .filter(e => {
          const ed = new Date(e.date)
          return ed.getMonth() === d.getMonth() && ed.getFullYear() === d.getFullYear()
        })
        .reduce((s, e) => s + e.amount, 0)
      last6.push({ month: monthStr, amount: monthIncome })
    }
    return last6
  }, [state.incomeEntries])

  const maxIncome = Math.max(...incomeByMonth.map(m => m.amount), 1)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Your financial pulse at a glance.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Balance"
          value={fmt(state.balance)}
          icon={Wallet}
          trend={netFlow >= 0 ? 'up' : 'down'}
          trendLabel={`${fmt(Math.abs(netFlow))} net/mo`}
        />
        <StatCard
          label="Monthly Burn"
          value={fmt(burnRate)}
          icon={TrendingDown}
        />
        <StatCard
          label="Monthly Income"
          value={fmt(monthlyIncome)}
          icon={ArrowUpRight}
        />
        <StatCard
          label="Runway"
          value={`${runwayMonths.toFixed(1)} mo`}
          icon={Clock}
          accentClass={runwayMonths < 3 ? 'text-destructive' : undefined}
        />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Anxiety Meter */}
        <Card className="lg:col-span-1 hover-lift">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              <CardTitle className="text-sm font-semibold">Anxiety Meter</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <AnxietyMeter />
          </CardContent>
        </Card>

        {/* Runway Projection */}
        <Card className="lg:col-span-2 hover-lift">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Runway Projection</CardTitle>
          </CardHeader>
          <CardContent>
            <RunwayChart />
          </CardContent>
        </Card>
      </div>

      {/* Bottom grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Income History */}
        <Card className="hover-lift">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Income (Last 6 Months)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {incomeByMonth.map((m) => (
                <div key={m.month} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-8 shrink-0">{m.month}</span>
                  <div className="flex-1 h-6 rounded-md bg-secondary overflow-hidden">
                    <div
                      className="h-full rounded-md gradient-primary transition-all duration-500"
                      style={{ width: `${(m.amount / maxIncome) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-foreground w-20 text-right">
                    {fmt(m.amount)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Decisions */}
        <Card className="hover-lift">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Recent Decisions</CardTitle>
          </CardHeader>
          <CardContent>
            {recentDecisions.length === 0 ? (
              <p className="text-sm text-muted-foreground">No decisions logged yet.</p>
            ) : (
              <div className="space-y-3">
                {recentDecisions.map((d) => (
                  <div key={d.id} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                    <div className={cn(
                      'mt-0.5 h-2 w-2 rounded-full shrink-0',
                      d.impact === 'positive' ? 'bg-success' : d.impact === 'negative' ? 'bg-destructive' : 'bg-warning'
                    )} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-foreground truncate">{d.title}</p>
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground shrink-0">
                          {DECISION_TYPES[d.type]}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{fmt(d.amount)} &middot; {d.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Background glow effect */}
      <div
        className="fixed top-0 right-0 w-[600px] h-[600px] pointer-events-none opacity-30 -z-10"
        style={{
          background: `radial-gradient(circle at 80% 20%, ${config.color}22, transparent 70%)`,
        }}
      />
    </div>
  )
}
