import { useRef, useState, type KeyboardEvent } from 'react'
import { formatWeekLabel, formatWeekRange, peakWeek } from '../format'
import type { WeeklyActivity } from '../types'
import { SectionHeading } from './SectionHeading'

type WeeklyChartProps = {
  weeks: WeeklyActivity[]
}

const MAX_AXIS_LABELS = 8

export function WeeklyChart({ weeks }: WeeklyChartProps) {
  const total = weeks.reduce((sum, week) => sum + week.lessons_completed, 0)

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
      {weeks.length === 0 ? <EmptyChart /> : <Bars weeks={weeks} />}
    </section>
  )
}

function EmptyChart() {
  return (
    <div className="flex h-48 flex-col items-center justify-center gap-2 border-b border-dashed border-track text-center lg:h-auto lg:flex-1">
      <p className="font-display text-2xl text-muted italic">Nothing yet</p>
      <p className="text-sm text-muted">This learner has not completed any lessons yet.</p>
    </div>
  )
}

function Bars({ weeks }: WeeklyChartProps) {
  const peak = peakWeek(weeks)
  const scale = Math.max(1, peak?.lessons_completed ?? 0)
  const labelEvery = Math.ceil(weeks.length / MAX_AXIS_LABELS)
  const barRefs = useRef<(HTMLButtonElement | null)[]>([])
  // One tab stop for the whole chart (roving tabindex); starts on the latest week.
  const [tabIndex, setTabIndex] = useState(weeks.length - 1)
  const [hovered, setHovered] = useState<number | null>(null)
  const [focused, setFocused] = useState<number | null>(null)
  // Hover wins while the pointer is over the chart; otherwise show the focused week.
  const highlighted = hovered ?? focused

  function focusWeek(index: number) {
    const next = Math.min(Math.max(index, 0), weeks.length - 1)
    setTabIndex(next)
    barRefs.current[next]?.focus()
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const moves: Record<string, number> = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: weeks.length - 1,
    }
    if (event.key in moves) {
      event.preventDefault()
      focusWeek(moves[event.key])
    }
  }

  return (
    <figure className="m-0 flex flex-col lg:min-h-0 lg:flex-1">
      <div
        role="group"
        aria-label="Lessons completed per week. Use the arrow keys to move between weeks."
        className="flex h-48 gap-1 border-b border-track sm:gap-2 lg:h-auto lg:min-h-32 lg:flex-1"
        onMouseLeave={() => setHovered(null)}
      >
        {weeks.map((week, index) => {
          const count = week.lessons_completed
          const isPeak = peak?.week_start === week.week_start && count > 0
          const active = highlighted === index
          const lessons = `${count} ${count === 1 ? 'lesson' : 'lessons'}`
          return (
            <button
              key={week.week_start}
              ref={(element) => {
                barRefs.current[index] = element
              }}
              type="button"
              tabIndex={index === tabIndex ? 0 : -1}
              aria-label={`Week of ${formatWeekRange(week.week_start)}: ${lessons}`}
              className={`relative flex min-w-0 flex-1 cursor-default flex-col items-center justify-end gap-1 rounded-t-card transition-colors ${
                active ? 'bg-track' : ''
              }`}
              onMouseEnter={() => setHovered(index)}
              onFocus={() => {
                setTabIndex(index)
                setFocused(index)
              }}
              onBlur={() => setFocused(null)}
              onKeyDown={(event) => onKeyDown(event, index)}
            >
              <span aria-hidden="true" className="relative h-4">
                {active ? (
                  <Tooltip
                    range={formatWeekRange(week.week_start)}
                    lessons={lessons}
                    align={index === 0 ? 'start' : index === weeks.length - 1 ? 'end' : 'center'}
                  />
                ) : (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isPeak ? 'font-semibold text-text' : 'text-muted'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </span>
              {count > 0 ? (
                <span
                  aria-hidden="true"
                  className="bar-rise block w-full max-w-12 bg-accent"
                  style={{
                    height: `max(4px, calc((100% - 24px) * ${count / scale}))`,
                    animationDelay: `${index * 40}ms`,
                  }}
                />
              ) : (
                <span aria-hidden="true" className="block h-1 w-full max-w-12 bg-track" />
              )}
            </button>
          )
        })}
      </div>
      <div aria-hidden="true" className="mt-2 flex gap-1 sm:gap-2">
        {weeks.map((week, index) => (
          <span
            key={week.week_start}
            className={`min-w-0 flex-1 truncate text-center font-mono text-xs ${
              highlighted === index ? 'text-text' : 'text-muted'
            }`}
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
  )
}

const TOOLTIP_ALIGN = {
  start: 'left-0',
  center: 'left-1/2 -translate-x-1/2',
  end: 'right-0',
} as const

function Tooltip({
  range,
  lessons,
  align,
}: {
  range: string
  lessons: string
  align: keyof typeof TOOLTIP_ALIGN
}) {
  return (
    <span
      className={`absolute bottom-0 z-10 flex flex-col items-start rounded-card bg-text px-3 py-2 text-left whitespace-nowrap text-bg ${TOOLTIP_ALIGN[align]}`}
    >
      <span className="text-sm font-medium">{lessons}</span>
      <span className="font-mono text-xs">{range}</span>
    </span>
  )
}
