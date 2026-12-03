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
    <section>
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold tracking-tight">Modules</h3>
          <p className="mt-1 text-xs text-muted">
            {modules.filter((module) => module.completed).length} of {modules.length}{' '}
            complete
          </p>
        </div>
        <div role="tablist" aria-label="Filter modules" className="flex gap-4 text-xs">
          <FilterTab
            label="All"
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
        <ul className="divide-y divide-track">
          {visible.map((module) => (
            <li key={module.id} className="py-4 first:pt-0 last:pb-0">
              <div className="mb-2 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    <span className="text-muted">{module.position}.</span> {module.title}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    {module.lessons_completed}/{module.lessons_total} lessons
                    {module.completed ? ' · Done' : ''}
                  </p>
                </div>
                <p
                  className={`shrink-0 text-sm font-medium tabular-nums ${
                    module.completed ? 'text-success' : 'text-muted'
                  }`}
                >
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
      className={`cursor-pointer border-b-2 pb-1 transition-colors ${
        selected
          ? 'border-accent font-medium text-text'
          : 'border-transparent text-muted hover:text-text'
      }`}
      onClick={onSelect}
    >
      {label}
    </button>
  )
}
