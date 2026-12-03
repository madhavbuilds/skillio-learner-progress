import type { ProgressStatus, WeeklyActivity } from './types'

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

export function progressStatus(
  progressPercent: number,
  lessonsCompleted: number,
): ProgressStatus {
  if (lessonsCompleted === 0) return 'not-started'
  if (progressPercent >= 100) return 'completed'
  return 'in-progress'
}

export function statusLabel(status: ProgressStatus): string {
  if (status === 'not-started') return 'Not started'
  if (status === 'completed') return 'Completed'
  return 'In progress'
}

function dateFromIsoDate(value: string): Date {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number)
  return new Date(year, (month ?? 1) - 1, day ?? 1)
}

export function formatWeekLabel(isoDate: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(dateFromIsoDate(isoDate))
}

/** "Sep 15 – 21", or "Sep 29 – Oct 5" when the week crosses a month. */
export function formatWeekRange(isoDate: string): string {
  const start = dateFromIsoDate(isoDate)
  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  const sameMonth = start.getMonth() === end.getMonth()
  const endText = new Intl.DateTimeFormat('en-US', {
    month: sameMonth ? undefined : 'short',
    day: 'numeric',
  }).format(end)
  return `${formatWeekLabel(isoDate)} – ${endText}`
}

function parseDateTime(isoDateTime: string | null): Date | null {
  if (!isoDateTime) return null
  const date = new Date(isoDateTime)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatActivityDate(isoDateTime: string | null): string {
  const date = parseDateTime(isoDateTime)
  if (!date) return 'No activity yet'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

export function formatActivityTime(isoDateTime: string | null): string | null {
  const date = parseDateTime(isoDateTime)
  if (!date) return null
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function padNumber(value: number): string {
  return String(value).padStart(2, '0')
}

export function peakWeek(weeks: WeeklyActivity[]): WeeklyActivity | null {
  if (weeks.length === 0) return null
  return weeks.reduce((best, week) => {
    if (week.lessons_completed > best.lessons_completed) return week
    if (
      week.lessons_completed === best.lessons_completed &&
      week.week_start > best.week_start
    ) {
      return week
    }
    return best
  })
}
