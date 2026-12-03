import {
  formatActivityDate,
  formatActivityTime,
  initials,
  padNumber,
  progressStatus,
} from '../format'
import { useCountUp } from '../hooks/useCountUp'
import type { LearnerProgress } from '../types'
import { ProgressBar } from './ProgressBar'
import { StatusBadge } from './StatusBadge'

type ProgressSummaryProps = {
  progress: LearnerProgress
}

export function ProgressSummary({ progress }: ProgressSummaryProps) {
  const status = progressStatus(progress.lessons_completed, progress.lessons_total)
  const activityTime = formatActivityTime(progress.last_activity_at)
  const displayedPercent = useCountUp(progress.progress_percent)

  return (
    <section
      aria-labelledby="learner-name"
      className="m-4 flex flex-col gap-10 rounded-card border border-track bg-surface p-6 md:m-6 md:p-8 lg:m-4 lg:mr-0 lg:min-h-0 lg:justify-between lg:gap-4 lg:overflow-y-auto lg:p-8 xl:p-12"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-card bg-accent font-mono text-xs font-medium text-bg"
            >
              {initials(progress.learner.name)}
            </span>
            <p className="truncate font-mono text-xs tracking-wider text-muted uppercase">
              {progress.program.name}
            </p>
          </div>
          <StatusBadge status={status} />
        </div>
        <h2
          id="learner-name"
          className="mt-6 font-display text-5xl leading-none tracking-tight text-balance xl:text-6xl"
        >
          {progress.learner.name}
        </h2>
      </div>

      <div>
        <p className="sr-only">{progress.progress_percent}% complete</p>
        <p
          aria-hidden="true"
          className="font-display text-[clamp(7rem,min(15vw,30dvh),14rem)] leading-[0.8] tracking-tighter tabular-nums"
        >
          {displayedPercent}
          <span className="text-muted italic">%</span>
        </p>
        <p className="mt-4 max-w-xs text-sm text-muted">
          {status === 'not-started'
            ? 'Enrolled, but has not started yet.'
            : status === 'completed'
              ? 'Program finished. Every lesson is complete.'
              : `of ${progress.program.name} complete`}
        </p>
      </div>

      <div>
        <ProgressBar
          value={progress.progress_percent}
          label="Overall lesson progress"
          segments={progress.modules.map((module) => ({
            id: module.id,
            weight: module.lessons_total,
            value: module.progress_percent,
            complete: module.completed,
          }))}
        />
        <div aria-hidden="true" className="mt-2 flex gap-1">
          {progress.modules.map((module) => (
            <span
              key={module.id}
              className="min-w-2 truncate font-mono text-xs text-muted"
              style={{ flexGrow: Math.max(module.lessons_total, 1), flexBasis: 0 }}
            >
              {padNumber(module.position)}
            </span>
          ))}
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-4 border-t min-[400px]:grid-cols-3 border-track pt-6">
          <Stat label="Lessons" value={progress.lessons_completed} total={progress.lessons_total} />
          <Stat label="Modules" value={progress.modules_completed} total={progress.modules_total} />
          <div className="col-span-2 min-w-0 min-[400px]:col-span-1">
            <dt className="font-mono text-xs text-muted">Last active</dt>
            <dd className="mt-1">
              <span className="block text-lg leading-tight font-medium">
                {formatActivityDate(progress.last_activity_at)}
              </span>
              {activityTime ? (
                <span className="block font-mono text-xs text-muted">{activityTime}</span>
              ) : null}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  )
}

function Stat({ label, value, total }: { label: string; value: number; total: number }) {
  return (
    <div>
      <dt className="font-mono text-xs text-muted">{label}</dt>
      <dd className="mt-1 text-lg font-medium tabular-nums">
        {value}
        <span className="text-muted"> / {total}</span>
      </dd>
    </div>
  )
}
