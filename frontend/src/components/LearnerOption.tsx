import type { LearnerSummary } from '../types'
import { LearnerAvatar } from './LearnerAvatar'

type LearnerOptionProps = {
  id: string
  learner: LearnerSummary
  active: boolean
  selected: boolean
  onHover: () => void
  onSelect: () => void
}

// Focus stays on the input or list that owns this option (aria-activedescendant),
// so mousedown is cancelled to stop the click from stealing it.
export function LearnerOption({
  id,
  learner,
  active,
  selected,
  onHover,
  onSelect,
}: LearnerOptionProps) {
  return (
    <li
      id={id}
      role="option"
      aria-selected={selected}
      className={`flex items-center gap-3 rounded-card px-2 py-2 text-sm text-text ${
        active ? 'ring-2 ring-inset ring-accent' : ''
      }`}
      onMouseDown={(event) => event.preventDefault()}
      onMouseEnter={onHover}
      onClick={onSelect}
    >
      <LearnerAvatar name={learner.name} highlighted={selected} />
      <span className="flex-1 font-medium">{learner.name}</span>
      {selected ? <span className="font-mono text-xs text-muted">Viewing</span> : null}
    </li>
  )
}
