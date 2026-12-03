import type { LearnerSummary } from '../types'

type LearnerSelectProps = {
  learners: LearnerSummary[]
  selectedId: number | null
  onChange: (learnerId: number) => void
  disabled?: boolean
}

export function LearnerSelect({
  learners,
  selectedId,
  onChange,
  disabled = false,
}: LearnerSelectProps) {
  return (
    <label className="flex items-center gap-2 rounded-full border border-track bg-surface py-1 pr-3 pl-3 text-sm">
      <span className="text-muted">Select learner</span>
      <select
        className="max-w-40 bg-transparent font-medium text-text outline-none disabled:text-muted"
        value={selectedId ?? ''}
        disabled={disabled || learners.length === 0}
        onChange={(event) => onChange(Number(event.target.value))}
      >
        {learners.length === 0 ? <option value="">No learners</option> : null}
        {learners.map((learner) => (
          <option key={learner.id} value={learner.id}>
            {learner.name}
          </option>
        ))}
      </select>
    </label>
  )
}
