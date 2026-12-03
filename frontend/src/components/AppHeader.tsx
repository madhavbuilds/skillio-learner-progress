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
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 md:px-8 lg:px-12">
        <div className="flex items-center gap-3">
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

        <div className="order-last flex w-full flex-wrap items-center gap-2 sm:flex-nowrap md:order-none md:ml-auto md:w-auto">
          <LearnerSearch
            learners={learners}
            selectedId={selectedId}
            disabled={pickerDisabled}
            onChange={onSelect}
          />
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

        <div className="ml-auto md:ml-0">
          <ThemeToggle theme={theme} onChange={onThemeChange} />
        </div>
      </div>
    </header>
  )
}
