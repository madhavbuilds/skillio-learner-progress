import {
  formatLastActivity,
  formatWeekLabel,
  lessonsInWindow,
  peakWeek,
  progressStatus,
  statusLabel,
} from '../format'
import type { LearnerProgress } from '../types'
import { ProgressBar } from './ProgressBar'

type ProgressSummaryProps = {
  progress: LearnerProgress
}

export function ProgressSummary({ progress }: ProgressSummaryProps) {
  const status = progressStatus(progress.progress_percent, progress.lessons_completed)
  const lessons = lessonsInWindow(progress.weekly_activity)
  const peak = peakWeek(progress.weekly_activity)
  const weekCount = progress.weekly_activity.length

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs tracking-[0.08em] text-muted uppercase">
            {progress.program.name}
          </p>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
              {progress.learner.name}
            </h2>
            <span
              className={`text-sm font-medium ${
                status === 'completed'
                  ? 'text-success'
                  : status === 'in-progress'
                    ? 'text-accent'
                    : 'text-muted'
              }`}
            >
              {statusLabel(status)}
            </span>
          </div>
        </div>
        <p className="text-sm text-muted">
          Last activity{' '}
          <span className="text-text">{formatLastActivity(progress.last_activity_at)}</span>
        </p>
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:items-end">
        <div>
          <p className="flex items-baseline gap-2">
            <span className="text-5xl font-semibold tracking-tight tabular-nums">
              {progress.progress_percent}%
            </span>
            <span className="text-sm text-muted">overall</span>
          </p>
          <div className="mt-4">
            <ProgressBar
              value={progress.progress_percent}
              label="Overall lesson progress"
            />
          </div>
          <p className="mt-3 text-sm text-muted">
            <span className="font-medium text-text">
              {progress.lessons_completed}/{progress.lessons_total}
            </span>{' '}
            lessons ·{' '}
            <span className="font-medium text-text">
              {progress.modules_completed}/{progress.modules_total}
            </span>{' '}
            modules
          </p>
          {status === 'not-started' ? (
            <p className="mt-3 text-sm text-muted">
              Enrolled, but has not started yet.
            </p>
          ) : null}
        </div>

        <dl className="grid grid-cols-3 gap-4 border-t border-track pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-8">
          <div>
            <dt className="text-xs text-muted">Modules done</dt>
            <dd className="mt-1 text-lg font-semibold tabular-nums">
              {progress.modules_completed}
              <span className="text-sm font-normal text-muted">
                /{progress.modules_total}
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted">
              Lessons{weekCount > 0 ? ` · ${weekCount}w` : ''}
            </dt>
            <dd className="mt-1 text-lg font-semibold tabular-nums">{lessons}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Peak week</dt>
            <dd className="mt-1 text-lg font-semibold">
              {peak ? formatWeekLabel(peak.week_start) : '—'}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  )
}
