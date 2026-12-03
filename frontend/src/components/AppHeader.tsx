import type { LearnerSummary, Theme } from '../types'
import { LearnerSearch } from './LearnerSearch'
import { LearnerSelect } from './LearnerSelect'
import { LearnerStepper } from './LearnerStepper'
import { ThemeToggle } from './ThemeToggle'

type AppHeaderProps = {
  learners: LearnerSummary[]
  selectedId: number | null
  onSelect: (learnerId: number) => void
  pickerDisabled: boolean
  theme: Theme
  onThemeChange: (theme: Theme) => void
}

export function AppHeader({
  learners,
  selectedId,
  onSelect,
  pickerDisabled,
  theme,
  onThemeChange,
}: AppHeaderProps) {
  const selectedIndex = learners.findIndex((learner) => learner.id === selectedId)

  function step(offset: -1 | 1) {
    const next = learners[selectedIndex + offset]
    if (next) onSelect(next.id)
  }

  return (
    <header className="border-b border-track">
      {/*
        Below xl: brand and theme toggle share the top row, and the learner
        controls get a full-width row beneath them. From xl up, all three fit
        on one line.
      */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-3 px-4 py-3 md:px-8 lg:px-12 xl:flex">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="grid h-8 w-8 place-items-center rounded-card bg-text font-display text-xl text-bg"
          >
            S
          </span>
          <span className="font-display text-2xl leading-none">Skillio</span>
          <h1 className="sr-only font-mono text-xs text-muted sm:not-sr-only">
            / learner progress
          </h1>
        </div>

        {/* Phones: search on its own row, then picker + stepper. sm+: one row. */}
        <div className="col-span-2 row-start-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:flex xl:ml-auto">
          <div className="col-span-2 min-w-0 sm:contents">
            <LearnerSearch
              learners={learners}
              selectedId={selectedId}
              disabled={pickerDisabled}
              onChange={onSelect}
            />
          </div>
          <LearnerSelect
            learners={learners}
            selectedId={selectedId}
            disabled={pickerDisabled}
            onChange={onSelect}
          />
          <LearnerStepper
            index={selectedIndex}
            total={learners.length}
            disabled={pickerDisabled}
            onStep={step}
          />
        </div>

        <div className="col-start-2 row-start-1 justify-self-end">
          <ThemeToggle theme={theme} onChange={onThemeChange} />
        </div>
      </div>
    </header>
  )
}
