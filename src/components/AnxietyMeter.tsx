import { useApp, ANXIETY_CONFIG } from '@/lib/store'
import { cn } from '@/lib/utils'

export function AnxietyMeter() {
  const { runwayMonths, anxietyLevel } = useApp()
  const config = ANXIETY_CONFIG[anxietyLevel]

  const levels: Array<{ key: string; threshold: number }> = [
    { key: 'critical', threshold: 1 },
    { key: 'nervous', threshold: 3 },
    { key: 'cautious', threshold: 6 },
    { key: 'comfortable', threshold: 12 },
    { key: 'zen', threshold: 99 },
  ]

  const activeIndex = levels.findIndex(l => l.key === anxietyLevel)

  return (
    <div className="space-y-4">
      {/* Status header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div
              className="h-2.5 w-2.5 rounded-full animate-pulse-soft"
              style={{ backgroundColor: config.color }}
            />
            <span className="text-sm font-semibold text-foreground">{config.label}</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1 max-w-[280px]">{config.message}</p>
        </div>
        <div className="text-right">
          <span className="text-2xl font-bold text-foreground">{runwayMonths.toFixed(1)}</span>
          <span className="text-xs text-muted-foreground ml-1">months</span>
        </div>
      </div>

      {/* Visual meter */}
      <div className="flex gap-1.5">
        {levels.map((level, i) => (
          <div
            key={level.key}
            className={cn(
              'h-2 flex-1 rounded-full transition-all duration-500',
              i <= activeIndex ? 'opacity-100' : 'opacity-20'
            )}
            style={{
              backgroundColor: i <= activeIndex
                ? config.color
                : 'hsl(var(--muted-foreground))',
            }}
          />
        ))}
      </div>

      {/* Labels */}
      <div className="flex justify-between text-[10px] text-muted-foreground uppercase tracking-wider">
        <span>Critical</span>
        <span>Zen</span>
      </div>
    </div>
  )
}
