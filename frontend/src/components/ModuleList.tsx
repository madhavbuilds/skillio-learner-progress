import { useState } from 'react'
import { padNumber } from '../format'
import type { ModuleProgress } from '../types'
import { SectionHeading } from './SectionHeading'

type Filter = 'all' | 'completed' | 'remaining'

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'completed', label: 'Completed' },
  { value: 'remaining', label: 'Remaining' },
]

type ModuleListProps = {
  modules: ModuleProgress[]
}

export function ModuleList({ modules }: ModuleListProps) {
  const [filter, setFilter] = useState<Filter>('all')
  const completedCount = modules.filter((module) => module.completed).length
  const visible = modules.filter((module) => {
    if (filter === 'completed') return module.completed
    if (filter === 'remaining') return !module.completed
    return true
  })

  return (
    <section aria-labelledby="modules-heading">
      <SectionHeading
        id="modules-heading"
        title="Modules"
        detail={`${completedCount} of ${modules.length} complete`}
      >
        <div
          role="tablist"
          aria-label="Filter modules"
          className="flex gap-1 rounded-card border border-track p-1 text-xs"
        >
          {FILTERS.map((option) => (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={filter === option.value}
              className={`rounded-card px-3 py-1 font-medium transition-colors ${
                filter === option.value
                  ? 'bg-text text-bg'
                  : 'text-muted hover:text-text'
              }`}
              onClick={() => setFilter(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </SectionHeading>

      {visible.length === 0 ? (
        <p className="border-t-2 border-track pt-4 text-sm text-muted">
          No modules in this view.
        </p>
      ) : (
        <ol className="grid grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] gap-x-6 gap-y-6">
          {visible.map((module) => (
            <ModuleRow key={module.id} module={module} />
          ))}
        </ol>
      )}
    </section>
  )
}

function ModuleRow({ module }: { module: ModuleProgress }) {
  const started = module.lessons_completed > 0

  return (
    <li
      className={`border-t-2 pt-4 ${
        module.completed ? 'border-success' : started ? 'border-accent' : 'border-track'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span
          aria-hidden="true"
          className={`font-display text-4xl leading-none ${
            module.completed ? 'text-success' : started ? 'text-accent' : 'text-muted'
          }`}
        >
          {padNumber(module.position)}
        </span>
        {module.completed ? (
          <span className="flex items-center gap-1 font-mono text-xs font-medium text-success">
            <CheckIcon />
            Done
          </span>
        ) : (
          <span className="font-mono text-xs text-muted tabular-nums">
            {module.progress_percent}%
          </span>
        )}
      </div>
      <p className="mt-3 font-medium">
        <span className="sr-only">Module {module.position}: </span>
        {module.title}
      </p>
      <div className="mt-3 flex flex-wrap gap-1" aria-hidden="true">
        {Array.from({ length: module.lessons_total }, (_, index) => (
          <span
            key={index}
            className={`h-1 w-6 rounded-card ${
              index < module.lessons_completed
                ? module.completed
                  ? 'bg-success'
                  : 'bg-accent'
                : 'bg-track'
            }`}
          />
        ))}
      </div>
      <p className="mt-2 font-mono text-xs text-muted">
        {module.lessons_completed} of {module.lessons_total} lessons
      </p>
    </li>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
      <path
        d="m3.5 8.5 3 3 6-7"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
