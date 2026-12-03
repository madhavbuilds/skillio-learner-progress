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

export function formatLastActivity(isoDateTime: string | null): string {
  if (!isoDateTime) return 'No activity yet'
  const date = new Date(isoDateTime)
  if (Number.isNaN(date.getTime())) return 'No activity yet'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function lessonsInWindow(weeks: WeeklyActivity[]): number {
  return weeks.reduce((total, week) => total + week.lessons_completed, 0)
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
