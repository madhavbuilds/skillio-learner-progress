import { useState } from 'react'
import { ProgressBar } from './ProgressBar'
import type { ModuleProgress } from '../types'

type Filter = 'all' | 'completed' | 'remaining'

type ModuleListProps = {
  modules: ModuleProgress[]
}

export function ModuleList({ modules }: ModuleListProps) {
  const [filter, setFilter] = useState<Filter>('all')
  const visible = modules.filter((module) => {
    if (filter === 'completed') return module.completed
    if (filter === 'remaining') return !module.completed
    return true
  })

  return (
    <section className="rounded-card border border-track bg-bg p-4 md:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold">Modules progress</h2>
        <div role="tablist" aria-label="Filter modules" className="flex gap-1">
          <FilterTab
            label={`All (${modules.length})`}
            selected={filter === 'all'}
            onSelect={() => setFilter('all')}
          />
          <FilterTab
            label="Completed"
            selected={filter === 'completed'}
            onSelect={() => setFilter('completed')}
          />
          <FilterTab
            label="Remaining"
            selected={filter === 'remaining'}
            onSelect={() => setFilter('remaining')}
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="text-sm text-muted">No modules in this view.</p>
      ) : (
        <ul className="space-y-3">
          {visible.map((module) => (
            <li
              key={module.id}
              className="rounded-card border border-track bg-surface px-3 py-3"
            >
              <div className="mb-3 flex items-center gap-3">
                <span
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-medium ${
                    module.completed
                      ? 'bg-success-soft text-success'
                      : 'bg-track text-muted'
                  }`}
                  aria-hidden="true"
                >
                  {module.completed ? '✓' : module.position}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {module.position}. {module.title}
                  </p>
                  <p className="text-xs text-muted">
                    {module.lessons_completed} / {module.lessons_total} lessons
                  </p>
                </div>
                <p className="text-xs font-medium text-muted">
                  {module.progress_percent}%
                </p>
              </div>
              <ProgressBar
                value={module.progress_percent}
                label={`${module.title} progress`}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function FilterTab({
  label,
  selected,
  onSelect,
}: {
  label: string
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      className={`rounded-full px-3 py-1 text-xs ${
        selected ? 'bg-surface font-medium text-text' : 'text-muted'
      }`}
      onClick={onSelect}
    >
      {label}
    </button>
  )
}
