import {
  formatLastActivity,
  formatWeekLabel,
  initials,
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
    <section className="rounded-card border border-track bg-bg p-4 md:p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent-soft text-sm font-semibold text-accent"
          >
            {initials(progress.learner.name)}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-lg font-semibold">{progress.learner.name}</h2>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                  status === 'completed'
                    ? 'bg-success-soft text-success'
                    : status === 'in-progress'
                      ? 'bg-accent-soft text-accent'
                      : 'bg-surface text-muted'
                }`}
              >
                {statusLabel(status)}
              </span>
            </div>
            <p className="mt-0.5 text-sm text-muted">{progress.program.name}</p>
          </div>
        </div>
        <p className="text-sm text-muted">
          Last activity {formatLastActivity(progress.last_activity_at)}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
        <div className="flex flex-wrap items-end gap-8">
          <p>
            <span className="text-4xl font-semibold tracking-tight">
              {progress.progress_percent}%
            </span>
            <span className="mt-1 block text-xs text-muted">Overall progress</span>
          </p>
          <p className="pb-1 text-sm text-muted">
            <span className="font-medium text-text">
              {progress.modules_completed} / {progress.modules_total}
            </span>{' '}
            modules completed
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-6 text-sm">
          <div>
            <dt className="text-xs text-muted">Modules</dt>
            <dd className="font-medium">
              {progress.modules_completed}/{progress.modules_total}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted">
              Lessons ({weekCount}w)
            </dt>
            <dd className="font-medium">{lessons}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Peak week</dt>
            <dd className="font-medium text-accent">
              {peak ? formatWeekLabel(peak.week_start) : '—'}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-4">
        <ProgressBar
          value={progress.progress_percent}
          label="Overall lesson progress"
        />
      </div>

      {status === 'not-started' ? (
        <p className="mt-4 text-sm text-muted">
          This learner is enrolled but has not started yet.
        </p>
      ) : null}
    </section>
  )
}
