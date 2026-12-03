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
    <section className="rounded-card border border-track bg-bg p-4 md:p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">Weekly activity</h2>
          <p className="mt-1 text-xs text-muted">Lessons completed per week</p>
        </div>
        <p className="rounded-full bg-surface px-2 py-1 text-xs text-muted">
          {total} total
        </p>
      </div>

      {weeks.length === 0 ? (
        <p className="flex h-48 items-center text-sm text-muted">
          This learner has not completed any lessons yet.
        </p>
      ) : (
        <div className="h-52">
          <svg
            role="img"
            aria-label={`Weekly lessons completed. ${summary}`}
            viewBox="0 0 320 180"
            className="h-full w-full"
          >
            {[0, 0.5, 1].map((step) => {
              const y = 16 + step * 120
              const value = Math.round(peak * (1 - step))
              return (
                <g key={step}>
                  <line
                    x1="28"
                    x2="310"
                    y1={y}
                    y2={y}
                    stroke="var(--color-track)"
                  />
                  <text
                    x="0"
                    y={y + 4}
                    fill="var(--color-muted)"
                    fontSize="10"
                  >
                    {value}
                  </text>
                </g>
              )
            })}
            {weeks.map((week, index) => {
              const slot = 282 / weeks.length
              const barWidth = Math.min(28, slot * 0.55)
              const x = 36 + index * slot + (slot - barWidth) / 2
              const barHeight = (week.lessons_completed / peak) * 120
              const y = 136 - barHeight
              return (
                <g key={week.week_start}>
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={Math.max(barHeight, week.lessons_completed > 0 ? 2 : 0)}
                    rx="4"
                    fill="var(--color-accent)"
                  >
                    <title>
                      {formatWeekLabel(week.week_start)}: {week.lessons_completed}{' '}
                      lessons
                    </title>
                  </rect>
                  <text
                    x={x + barWidth / 2}
                    y="166"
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
