export function LoadingSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="rounded-card bg-surface px-5 py-6 md:px-8 md:py-8"
    >
      <span className="sr-only">{label}</span>
      <div className="space-y-3">
        <div className="skeleton h-3 w-48 rounded-full" />
        <div className="skeleton h-8 w-64 rounded-full" />
      </div>
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <div className="space-y-4">
          <div className="skeleton h-12 w-28 rounded-card" />
          <div className="skeleton h-1.5 w-full rounded-full" />
          <div className="skeleton h-3 w-40 rounded-full" />
        </div>
        <div className="grid grid-cols-3 gap-4 border-t border-track pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-8">
          <div className="skeleton h-12 rounded-card" />
          <div className="skeleton h-12 rounded-card" />
          <div className="skeleton h-12 rounded-card" />
        </div>
      </div>
      <div className="mt-10 grid gap-10 border-t border-track pt-8 xl:grid-cols-2">
        <div>
          <div className="skeleton mb-5 h-3 w-32 rounded-full" />
          <div className="flex h-40 items-end gap-2">
            {Array.from({ length: 7 }, (_, index) => (
              <div
                key={index}
                className="skeleton w-full rounded-t-sm"
                style={{ height: `${28 + ((index * 19) % 55)}%` }}
              />
            ))}
          </div>
        </div>
        <div>
          <div className="skeleton mb-5 h-3 w-24 rounded-full" />
          <div className="space-y-5">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="space-y-2">
                <div className="skeleton h-3 w-2/3 rounded-full" />
                <div className="skeleton h-1.5 w-full rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
