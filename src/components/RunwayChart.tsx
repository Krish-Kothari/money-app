import { useMemo } from 'react'
import { useApp } from '@/lib/store'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

export function RunwayChart() {
  const { state, burnRate, currencySymbol } = useApp()

  const projectionData = useMemo(() => {
    const months = []
    let balance = state.balance
    const monthlyBurn = burnRate > 0 ? burnRate : state.monthlyBurnRate
    const now = new Date()

    for (let i = 0; i <= 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() + i, 1)
      const label = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
      months.push({
        month: label,
        balance: Math.max(0, Math.round(balance)),
      })
      balance -= monthlyBurn
    }
    return months
  }, [state.balance, burnRate, state.monthlyBurnRate])

  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={projectionData} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="runwayGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(160, 84%, 44%)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="hsl(160, 84%, 44%)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: 'hsl(220, 10%, 55%)' }}
            interval={2}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: 'hsl(220, 10%, 55%)' }}
            tickFormatter={(v: number) => `${currencySymbol}${(v / 1000).toFixed(0)}k`}
            width={52}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(228, 18%, 11%)',
              border: '1px solid hsl(228, 14%, 14%)',
              borderRadius: '12px',
              fontSize: '13px',
              color: 'hsl(210, 20%, 95%)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
            }}
            formatter={(value: number) => [`${currencySymbol}${value.toLocaleString()}`, 'Balance']}
            labelStyle={{ color: 'hsl(220, 10%, 55%)' }}
          />
          <Area
            type="monotone"
            dataKey="balance"
            stroke="hsl(160, 84%, 44%)"
            strokeWidth={2.5}
            fill="url(#runwayGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
