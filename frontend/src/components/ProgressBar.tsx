type ProgressBarProps = {
  value: number
  label: string
}

export function ProgressBar({ value, label }: ProgressBarProps) {
  const percent = Math.min(100, Math.max(0, value))

  return (
    <div
      className="h-1.5 overflow-hidden rounded-full bg-track"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <div
        className="progress-fill h-full rounded-full bg-accent"
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}
