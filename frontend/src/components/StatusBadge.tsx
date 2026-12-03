import { statusLabel } from '../format'
import type { ProgressStatus } from '../types'

const tone: Record<ProgressStatus, string> = {
  'not-started': 'border-track text-muted',
  'in-progress': 'border-accent text-accent',
  completed: 'border-success text-success',
}

const dot: Record<ProgressStatus, string> = {
  'not-started': 'bg-muted',
  'in-progress': 'bg-accent',
  completed: 'bg-success',
}

export function StatusBadge({ status }: { status: ProgressStatus }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-2 rounded-card border whitespace-nowrap px-3 py-1 font-mono text-xs font-medium ${tone[status]}`}
    >
      <span className={`h-2 w-2 rounded-card ${dot[status]}`} aria-hidden="true" />
      {statusLabel(status)}
    </span>
  )
}
