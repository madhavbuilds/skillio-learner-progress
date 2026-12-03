type ErrorStateProps = {
  title: string
  message: string
  onRetry: () => void
}

export function ErrorState({ title, message, onRetry }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="m-4 flex flex-1 flex-col items-center justify-center gap-4 rounded-card border border-dashed border-track p-8 text-center md:m-6"
    >
      <p className="font-display text-4xl italic">{title}</p>
      <p className="max-w-sm text-sm text-muted">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-2 rounded-card bg-text px-4 py-2 text-sm font-medium text-bg transition-colors hover:bg-accent"
      >
        Try again
      </button>
    </div>
  )
}
