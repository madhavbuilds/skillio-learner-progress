import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import type { LearnerSummary } from '../types'
import { ChevronDownIcon } from './icons'
import { LearnerAvatar } from './LearnerAvatar'
import { LearnerOption } from './LearnerOption'

type LearnerSelectProps = {
  learners: LearnerSummary[]
  selectedId: number | null
  onChange: (learnerId: number) => void
  disabled?: boolean
}

export function LearnerSelect({
  learners,
  selectedId,
  onChange,
  disabled = false,
}: LearnerSelectProps) {
  const id = useId()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const selected = learners.find((learner) => learner.id === selectedId) ?? null
  const inactive = disabled || learners.length === 0

  useEffect(() => {
    if (open) listRef.current?.focus()
  }, [open])

  function openList() {
    setActiveIndex(Math.max(0, learners.findIndex((learner) => learner.id === selectedId)))
    setOpen(true)
  }

  function closeList(returnFocus: boolean) {
    setOpen(false)
    if (returnFocus) buttonRef.current?.focus()
  }

  function choose(learner: LearnerSummary) {
    onChange(learner.id)
    closeList(true)
  }

  function onButtonKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      openList()
    }
  }

  function onListKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    const last = learners.length - 1
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((index) => Math.min(index + 1, last))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((index) => Math.max(index - 1, 0))
    } else if (event.key === 'Home') {
      event.preventDefault()
      setActiveIndex(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      setActiveIndex(last)
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      const learner = learners[activeIndex]
      if (learner) choose(learner)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      closeList(true)
    } else if (event.key === 'Tab') {
      closeList(false)
    }
  }

  const activeLearner = open ? learners[activeIndex] : undefined

  return (
    <div className="relative min-w-0 flex-1 sm:w-56 sm:flex-none">
      <span id={`${id}-label`} className="sr-only">
        Employee
      </span>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label ${id}-value`}
        disabled={inactive}
        onMouseDown={(event) => {
          // Keep focus in the open list so its blur does not close and reopen it.
          if (open) event.preventDefault()
        }}
        onClick={() => (open ? closeList(true) : openList())}
        onKeyDown={onButtonKeyDown}
        className={`flex h-11 w-full items-center gap-3 rounded-card border bg-surface px-2 text-left transition-colors disabled:opacity-60 ${
          open ? 'border-accent' : 'border-track hover:border-muted'
        }`}
      >
        {selected ? <LearnerAvatar name={selected.name} highlighted /> : null}
        <span id={`${id}-value`} className="min-w-0 flex-1 truncate text-sm font-medium">
          {selected?.name ?? 'Select an employee'}
        </span>
        <ChevronDownIcon
          className={`h-4 w-4 shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open ? (
        <div className="absolute right-0 z-20 mt-2 w-full min-w-64 rounded-card border border-track bg-surface p-1 shadow-lg shadow-text/10">
          <p className="px-2 pt-2 pb-1 font-mono text-xs text-muted">
            {learners.length} employees
          </p>
          <ul
            ref={listRef}
            id={`${id}-list`}
            role="listbox"
            aria-label="Employees"
            tabIndex={-1}
            aria-activedescendant={
              activeLearner ? `${id}-option-${activeLearner.id}` : undefined
            }
            onKeyDown={onListKeyDown}
            onBlur={() => closeList(false)}
            className="max-h-72 overflow-auto"
          >
            {learners.map((learner, index) => (
              <LearnerOption
                key={learner.id}
                id={`${id}-option-${learner.id}`}
                learner={learner}
                active={index === activeIndex}
                selected={learner.id === selectedId}
                onHover={() => setActiveIndex(index)}
                onSelect={() => choose(learner)}
              />
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
