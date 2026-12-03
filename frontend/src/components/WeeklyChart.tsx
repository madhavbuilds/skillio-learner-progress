import { formatWeekLabel, peakWeek } from '../format'
import { SectionHeading } from './SectionHeading'
import type { WeeklyActivity } from '../types'

type WeeklyChartProps = {
  weeks: WeeklyActivity[]
}

const MAX_AXIS_LABELS = 8

export function WeeklyChart({ weeks }: WeeklyChartProps) {
  const total = weeks.reduce((sum, week) => sum + week.lessons_completed, 0)
  const peak = peakWeek(weeks)
  const scale = Math.max(1, peak?.lessons_completed ?? 0)
  const labelEvery = Math.ceil(weeks.length / MAX_AXIS_LABELS)
  const summary = weeks
    .map((week) => `${formatWeekLabel(week.week_start)}: ${week.lessons_completed}`)
    .join(', ')

  return (
    <section aria-labelledby="weekly-heading" className="flex flex-col lg:min-h-56 lg:flex-1">
      <SectionHeading
        id="weekly-heading"
        title="Weekly activity"
        detail={
          weeks.length === 0
            ? 'Lessons completed per week'
            : `${total} lessons over ${weeks.length} ${weeks.length === 1 ? 'week' : 'weeks'}`
        }
      />

      {weeks.length === 0 ? (
        <div className="flex h-48 flex-col items-center justify-center gap-2 border-b border-dashed border-track text-center lg:h-auto lg:flex-1">
          <p className="font-display text-2xl text-muted italic">Nothing yet</p>
          <p className="text-sm text-muted">This learner has not completed any lessons yet.</p>
        </div>
      ) : (
        <figure className="m-0 flex flex-col lg:min-h-0 lg:flex-1">
          <div
            role="img"
            aria-label={`Lessons completed per week. ${summary}.`}
            className="flex h-48 gap-1 border-b border-track sm:gap-2 lg:h-auto lg:min-h-32 lg:flex-1"
          >
            {weeks.map((week, index) => {
              const isPeak = peak?.week_start === week.week_start && week.lessons_completed > 0
              const ratio = week.lessons_completed / scale
              return (
                <div
                  key={week.week_start}
                  aria-hidden="true"
                  className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1"
                >
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isPeak ? 'font-semibold text-text' : 'text-muted'
                    }`}
                  >
                    {week.lessons_completed}
                  </span>
                  {week.lessons_completed > 0 ? (
                    <div
                      className="bar-rise w-full max-w-12 bg-accent"
                      style={{
                        height: `max(4px, calc((100% - 24px) * ${ratio}))`,
                        animationDelay: `${index * 40}ms`,
                      }}
                    />
                  ) : (
                    <div className="h-1 w-full max-w-12 bg-track" />
                  )}
                </div>
              )
            })}
          </div>
          <div aria-hidden="true" className="mt-2 flex gap-1 sm:gap-2">
            {weeks.map((week, index) => (
              <span
                key={week.week_start}
                className="min-w-0 flex-1 truncate text-center font-mono text-xs text-muted"
              >
                {index % labelEvery === 0 || index === weeks.length - 1
                  ? formatWeekLabel(week.week_start)
                  : ''}
              </span>
            ))}
          </div>
          <figcaption className="mt-3 font-mono text-xs text-muted">
            Weeks start Monday · quiet weeks show as a flat line
          </figcaption>
        </figure>
      )}
    </section>
  )
}
