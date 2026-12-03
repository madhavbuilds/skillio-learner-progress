import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import type { LearnerSummary } from '../types'
import { SearchIcon } from './icons'
import { LearnerOption } from './LearnerOption'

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
  const inputId = `${listId}-input`
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const inactive = disabled || learners.length === 0
  const trimmed = query.trim()
  const open = focused && trimmed.length > 0

  const matches = useMemo(() => {
    const normalized = trimmed.toLowerCase()
    return learners.filter((learner) => learner.name.toLowerCase().includes(normalized))
  }, [learners, trimmed])

  function selectLearner(learner: LearnerSummary) {
    onChange(learner.id)
    setQuery('')
    inputRef.current?.blur()
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      setQuery('')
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
    }
  }

  const activeOption = open ? matches[activeIndex] : undefined

  return (
    <div className="relative min-w-0 sm:flex-1 xl:w-56 xl:flex-none">
      <label htmlFor={inputId} className="sr-only">
        Search learners
      </label>
      <div
        className={`flex h-11 items-center gap-2 rounded-card border bg-surface px-3 transition-colors ${
          focused ? 'border-accent' : 'border-muted'
        } ${inactive ? 'text-muted' : ''}`}
      >
        <SearchIcon className="h-4 w-4 shrink-0 text-muted" />
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            activeOption ? `${listId}-option-${activeOption.id}` : undefined
          }
          autoComplete="off"
          placeholder="Search learners"
          disabled={inactive}
          value={query}
          className="min-w-0 flex-1 bg-transparent text-base text-text pointer-fine:text-sm outline-none placeholder:text-muted disabled:cursor-not-allowed"
          onChange={(event) => {
            setQuery(event.target.value)
            setActiveIndex(0)
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            window.setTimeout(() => setFocused(false), 120)
          }}
          onKeyDown={onKeyDown}
        />
        {query ? (
          <button
            type="button"
            aria-label="Clear search"
            className="rounded-card px-1 font-mono text-xs text-muted hover:text-text pointer-coarse:px-2 pointer-coarse:py-2"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              setQuery('')
              inputRef.current?.focus()
            }}
          >
            Clear
          </button>
        ) : null}
      </div>

      {open ? (
        <ul
          id={listId}
          role="listbox"
          aria-label="Learners"
          className="absolute z-20 mt-2 max-h-72 w-full min-w-64 overflow-auto rounded-card border border-muted bg-surface p-1"
        >
          {matches.length === 0 ? (
            <li className="px-2 py-2 text-sm text-muted">No learners match “{trimmed}”.</li>
          ) : (
            matches.map((learner, index) => (
              <LearnerOption
                key={learner.id}
                id={`${listId}-option-${learner.id}`}
                learner={learner}
                active={index === activeIndex}
                selected={learner.id === selectedId}
                onHover={() => setActiveIndex(index)}
                onSelect={() => selectLearner(learner)}
              />
            ))
          )}
        </ul>
      ) : null}
    </div>
  )
}
