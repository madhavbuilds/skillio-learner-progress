export function LoadingSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="grid flex-1 grid-cols-[minmax(0,1fr)] lg:min-h-0 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      <span className="sr-only">{label}</span>
      <div className="m-4 flex flex-col gap-10 rounded-card border border-track bg-surface p-6 md:m-6 md:p-8 lg:m-4 lg:mr-0 lg:justify-between lg:p-8 xl:p-12">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="skeleton h-10 w-10 rounded-card" />
            <div className="skeleton h-3 w-48 rounded-card" />
          </div>
          <div className="skeleton h-12 w-64 rounded-card" />
        </div>
        <div className="skeleton h-40 w-56 rounded-card" />
        <div className="space-y-8">
          <div className="skeleton h-2 w-full rounded-card" />
          <div className="grid grid-cols-3 gap-4">
            <div className="skeleton h-12 rounded-card" />
            <div className="skeleton h-12 rounded-card" />
            <div className="skeleton h-12 rounded-card" />
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-10 p-6 md:p-8 xl:p-12">
        <div className="flex flex-col lg:flex-1">
          <div className="skeleton mb-6 h-6 w-40 rounded-card" />
          <div className="flex h-48 items-end gap-2 lg:h-auto lg:flex-1">
            {Array.from({ length: 6 }, (_, index) => (
              <div
                key={index}
                className="skeleton w-full"
                style={{ height: `${28 + ((index * 23) % 60)}%` }}
              />
            ))}
          </div>
        </div>
        <div>
          <div className="skeleton mb-6 h-6 w-32 rounded-card" />
          <div className="grid grid-cols-3 gap-6">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="space-y-3">
                <div className="skeleton h-8 w-12 rounded-card" />
                <div className="skeleton h-4 w-3/4 rounded-card" />
                <div className="skeleton h-1 w-20 rounded-card" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
