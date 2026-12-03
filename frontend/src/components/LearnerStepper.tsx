import type { ReactNode } from 'react'
import { padNumber } from '../format'
import { ChevronLeftIcon, ChevronRightIcon } from './icons'

type LearnerStepperProps = {
  /** Zero-based position of the selected learner, or -1 when none is selected. */
  index: number
  total: number
  disabled: boolean
  onStep: (offset: -1 | 1) => void
}

export function LearnerStepper({ index, total, disabled, onStep }: LearnerStepperProps) {
  const hasSelection = index >= 0

  return (
    <div className="flex shrink-0 items-center gap-1">
      <StepButton
        label="Previous learner"
        disabled={disabled || !hasSelection || index === 0}
        onClick={() => onStep(-1)}
      >
        <ChevronLeftIcon />
      </StepButton>

      <p aria-live="polite" className="w-16 text-center font-mono text-xs text-muted">
        {hasSelection ? (
          <>
            <span className="sr-only">
              Learner {index + 1} of {total}
            </span>
            <span aria-hidden="true">
              <span className="text-text">{padNumber(index + 1)}</span> / {padNumber(total)}
            </span>
          </>
        ) : (
          <span aria-hidden="true">– / –</span>
        )}
      </p>

      <StepButton
        label="Next learner"
        disabled={disabled || !hasSelection || index === total - 1}
        onClick={() => onStep(1)}
      >
        <ChevronRightIcon />
      </StepButton>
    </div>
  )
}

type StepButtonProps = {
  label: string
  disabled: boolean
  onClick: () => void
  children: ReactNode
}

function StepButton({ label, disabled, onClick, children }: StepButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="grid h-11 w-11 place-items-center rounded-card border border-track bg-surface text-text transition-colors hover:border-muted disabled:text-muted disabled:opacity-60 disabled:hover:border-track"
    >
      {children}
    </button>
  )
}
