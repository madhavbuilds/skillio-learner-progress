export type ProgressSegment = {
  id: number
  /** Relative width of the segment, e.g. the module's lesson count. */
  weight: number
  /** Fill of this segment, 0–100, as returned by the API. */
  value: number
  complete: boolean
}

type ProgressBarProps = {
  value: number
  label: string
  /** Optional per-module segments; the overall value is still what is announced. */
  segments?: ProgressSegment[]
}

function clamp(value: number): number {
  return Math.min(100, Math.max(0, value))
}

export function ProgressBar({ value, label, segments }: ProgressBarProps) {
  const percent = clamp(value)
  const parts: ProgressSegment[] =
    segments && segments.length > 0
      ? segments
      : [{ id: 0, weight: 1, value: percent, complete: percent >= 100 }]

  return (
    <div
      className="flex h-2 gap-1"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={`${percent}%`}
    >
      {parts.map((part, index) => (
        <div
          key={part.id}
          className="h-full min-w-2 overflow-hidden rounded-card bg-track"
          style={{ flexGrow: Math.max(part.weight, 1), flexBasis: 0 }}
        >
          <div
            className={`progress-fill h-full ${
              part.complete ? 'bg-success' : 'bg-accent'
            }`}
            style={{
              width: `${clamp(part.value)}%`,
              animationDelay: `${index * 90}ms`,
            }}
          />
        </div>
      ))}
    </div>
  )
}
