import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import type { LearnerSummary } from '../types'

type LearnerSearchProps = {
  learners: LearnerSummary[]
  selectedId: number | null
  onChange: (learnerId: number) => void
  disabled?: boolean
}

export function LearnerSearch({
  learners,
  selectedId,
  onChange,
  disabled = false,
}: LearnerSearchProps) {
  const listId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const selected = learners.find((learner) => learner.id === selectedId) ?? null
  const [query, setQuery] = useState(selected?.name ?? '')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    if (!open) {
      setQuery(selected?.name ?? '')
    }
  }, [selected, open])

  const matches = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return learners
    return learners.filter((learner) =>
      learner.name.toLowerCase().includes(normalized),
    )
  }, [learners, query])

  useEffect(() => {
    setActiveIndex(0)
  }, [query, open])

  function selectLearner(learner: LearnerSummary) {
    onChange(learner.id)
    setQuery(learner.name)
    setOpen(false)
    inputRef.current?.blur()
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!open && (event.key === 'ArrowDown' || event.key === 'Enter')) {
      setOpen(true)
      return
    }
    if (!open) return

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((index) => Math.min(index + 1, Math.max(matches.length - 1, 0)))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((index) => Math.max(index - 1, 0))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const learner = matches[activeIndex]
      if (learner) selectLearner(learner)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      setOpen(false)
      setQuery(selected?.name ?? '')
    }
  }

  return (
    <div className="relative w-full max-w-lg">
      <label htmlFor={listId + '-input'} className="sr-only">
        Search learners
      </label>
      <div
        className={`flex items-center gap-3 border-b pb-2 transition-colors ${
          open ? 'border-accent' : 'border-track'
        } ${disabled ? 'opacity-60' : ''}`}
      >
        <SearchIcon />
        <input
          ref={inputRef}
          id={listId + '-input'}
          type="search"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            open && matches[activeIndex]
              ? `${listId}-option-${matches[activeIndex].id}`
              : undefined
          }
          autoComplete="off"
          placeholder="Search learners by name"
          disabled={disabled || learners.length === 0}
          value={query}
          className="min-w-0 flex-1 bg-transparent text-base text-text outline-none placeholder:text-muted disabled:cursor-not-allowed"
          onChange={(event) => {
            setQuery(event.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            window.setTimeout(() => setOpen(false), 120)
          }}
          onKeyDown={onKeyDown}
        />
        {query ? (
          <button
            type="button"
            className="cursor-pointer text-xs text-muted hover:text-text"
            aria-label="Clear search"
            disabled={disabled}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              setQuery('')
              setOpen(true)
              inputRef.current?.focus()
            }}
          >
            Clear
          </button>
        ) : null}
      </div>

      {open && !disabled ? (
        <ul
          id={listId}
          role="listbox"
          aria-label="Learners"
          className="absolute z-20 mt-2 max-h-64 w-full overflow-auto rounded-card bg-surface py-1 shadow-[0_12px_40px_-16px_rgba(0,0,0,0.35)] ring-1 ring-track"
        >
          {matches.length === 0 ? (
            <li className="px-3 py-2.5 text-sm text-muted">
              No learners match “{query.trim()}”.
            </li>
          ) : (
            matches.map((learner, index) => {
              const active = index === activeIndex
              const selectedLearner = learner.id === selectedId
              return (
                <li key={learner.id} role="presentation">
                  <button
                    type="button"
                    id={`${listId}-option-${learner.id}`}
                    role="option"
                    aria-selected={selectedLearner}
                    className={`flex w-full cursor-pointer items-center justify-between px-3 py-2.5 text-left text-sm ${
                      active ? 'bg-bg text-accent' : 'text-text hover:bg-bg'
                    }`}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => selectLearner(learner)}
                  >
                    <span className="font-medium">{learner.name}</span>
                    {selectedLearner ? (
                      <span className="text-xs text-muted">Selected</span>
                    ) : null}
                  </button>
                </li>
              )
            })
          )}
        </ul>
      ) : null}
    </div>
  )
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="h-4 w-4 shrink-0 text-muted"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="7" cy="7" r="4.25" stroke="currentColor" />
      <path d="m10.2 10.2 3 3" stroke="currentColor" strokeLinecap="round" />
    </svg>
  )
}
