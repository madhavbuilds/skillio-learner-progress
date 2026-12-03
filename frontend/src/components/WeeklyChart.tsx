import { formatWeekLabel } from '../format'
import type { WeeklyActivity } from '../types'

type WeeklyChartProps = {
  weeks: WeeklyActivity[]
}

export function WeeklyChart({ weeks }: WeeklyChartProps) {
  const total = weeks.reduce((sum, week) => sum + week.lessons_completed, 0)
  const peak = Math.max(1, ...weeks.map((week) => week.lessons_completed))
  const summary =
    weeks.length === 0
      ? 'No lessons completed yet'
      : weeks
          .map(
            (week) =>
              `${formatWeekLabel(week.week_start)}: ${week.lessons_completed} lessons`,
          )
          .join(', ')

  return (
    <section>
      <div className="mb-5 flex items-baseline justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold tracking-tight">Weekly activity</h3>
          <p className="mt-1 text-xs text-muted">Lessons completed each week</p>
        </div>
        <p className="text-xs tabular-nums text-muted">{total} total</p>
      </div>

      {weeks.length === 0 ? (
        <p className="flex h-44 items-center text-sm text-muted">
          This learner has not completed any lessons yet.
        </p>
      ) : (
        <div className="h-44">
          <svg
            role="img"
            aria-label={`Weekly lessons completed. ${summary}`}
            viewBox="0 0 320 160"
            className="h-full w-full"
          >
            {[0, 0.5, 1].map((step) => {
              const y = 12 + step * 108
              const value = Math.round(peak * (1 - step))
              return (
                <g key={step}>
                  <line
                    x1="28"
                    x2="312"
                    y1={y}
                    y2={y}
                    stroke="var(--color-track)"
                    strokeDasharray={step === 1 ? undefined : '2 4'}
                  />
                  <text x="0" y={y + 3} fill="var(--color-muted)" fontSize="10">
                    {value}
                  </text>
                </g>
              )
            })}
            {weeks.map((week, index) => {
              const slot = 284 / weeks.length
              const barWidth = Math.min(22, slot * 0.5)
              const x = 36 + index * slot + (slot - barWidth) / 2
              const barHeight = (week.lessons_completed / peak) * 108
              const y = 120 - barHeight
              return (
                <g key={week.week_start}>
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={Math.max(barHeight, week.lessons_completed > 0 ? 2 : 0)}
                    rx="3"
                    fill="var(--color-accent)"
                    opacity={0.9}
                  >
                    <title>
                      {formatWeekLabel(week.week_start)}: {week.lessons_completed}{' '}
                      lessons
                    </title>
                  </rect>
                  <text
                    x={x + barWidth / 2}
                    y="148"
                    textAnchor="middle"
                    fill="var(--color-muted)"
                    fontSize="10"
                  >
                    {formatWeekLabel(week.week_start)}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>
      )}
    </section>
  )
}
