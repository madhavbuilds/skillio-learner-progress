import { useEffect, useState, type ReactNode } from 'react'
import { fetchLearnerProgress, fetchLearners } from './api'
import { padNumber } from './format'
import { LearnerSearch } from './components/LearnerSearch'
import { LoadingSkeleton } from './components/LoadingSkeleton'
import { ModuleList } from './components/ModuleList'
import { ProgressSummary } from './components/ProgressSummary'
import { ThemeToggle } from './components/ThemeToggle'
import { WeeklyChart } from './components/WeeklyChart'
import type { LearnerProgress, LearnerSummary } from './types'

type Theme = 'light' | 'dark'
const THEME_KEY = 'skillio-theme'

function readTheme(): Theme {
  return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(readTheme)
  const [learners, setLearners] = useState<LearnerSummary[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [progress, setProgress] = useState<LearnerProgress | null>(null)
  const [listError, setListError] = useState<string | null>(null)
  const [progressError, setProgressError] = useState<string | null>(null)
  const [loadingList, setLoadingList] = useState(true)
  const [loadingProgress, setLoadingProgress] = useState(false)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  useEffect(() => {
    let ignore = false
    setLoadingList(true)
    setListError(null)
    fetchLearners()
      .then((data) => {
        if (ignore) return
        setLearners(data)
        setSelectedId((current) => current ?? data[0]?.id ?? null)
      })
      .catch(() => {
        if (!ignore) setListError('Could not load learners.')
      })
      .finally(() => {
        if (!ignore) setLoadingList(false)
      })
    return () => {
      ignore = true
    }
  }, [])

  useEffect(() => {
    if (selectedId === null) return
    let ignore = false
    setLoadingProgress(true)
    setProgressError(null)
    fetchLearnerProgress(selectedId)
      .then((data) => {
        if (!ignore) setProgress(data)
      })
      .catch(() => {
        if (!ignore) {
          setProgress(null)
          setProgressError('Could not load this learner’s progress.')
        }
      })
      .finally(() => {
        if (!ignore) setLoadingProgress(false)
      })
    return () => {
      ignore = true
    }
  }, [selectedId])

  const showSkeleton =
    (loadingList || loadingProgress) && !listError && !progressError
  const selectedIndex = learners.findIndex((learner) => learner.id === selectedId)
  const navDisabled = loadingList || listError !== null || selectedIndex < 0

  function step(offset: number) {
    const next = learners[selectedIndex + offset]
    if (next) setSelectedId(next.id)
  }

  return (
    <div className="flex min-h-dvh flex-col bg-bg text-text lg:h-dvh">
      <a
        href="#learner-progress"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-30 focus:rounded-card focus:bg-surface focus:px-3 focus:py-2"
      >
        Skip to learner progress
      </a>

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
            <h1 className="sr-only font-mono text-xs text-muted sm:not-sr-only">/ learner progress</h1>
          </div>

          <div className="order-last flex w-full items-center gap-2 md:order-none md:ml-auto md:w-auto">
            <LearnerSearch
              learners={learners}
              selectedId={selectedId}
              disabled={loadingList || listError !== null}
              onChange={setSelectedId}
            />
            <div className="flex shrink-0 items-center gap-1">
              <StepButton
                label="Previous learner"
                disabled={navDisabled || selectedIndex === 0}
                onClick={() => step(-1)}
              >
                <path d="M10 3.5 5.5 8l4.5 4.5" />
              </StepButton>
              <p aria-live="polite" className="w-16 text-center font-mono text-xs text-muted">
                {selectedIndex >= 0 ? (
                  <>
                    <span className="sr-only">
                      Learner {selectedIndex + 1} of {learners.length}
                    </span>
                    <span aria-hidden="true">
                      <span className="text-text">{padNumber(selectedIndex + 1)}</span> /{' '}
                      {padNumber(learners.length)}
                    </span>
                  </>
                ) : (
                  <span aria-hidden="true">– / –</span>
                )}
              </p>
              <StepButton
                label="Next learner"
                disabled={navDisabled || selectedIndex === learners.length - 1}
                onClick={() => step(1)}
              >
                <path d="m6 3.5 4.5 4.5L6 12.5" />
              </StepButton>
            </div>
          </div>

          <div className="ml-auto md:ml-0">
            <ThemeToggle theme={theme} onChange={setTheme} />
          </div>
        </div>
      </header>

      <main id="learner-progress" className="flex flex-1 flex-col lg:min-h-0">
        {listError ? (
          <StatusMessage>
            {listError} Check that the API is running, then refresh the page.
          </StatusMessage>
        ) : null}
        {!loadingList && !listError && learners.length === 0 ? (
          <StatusMessage>No learners are available yet.</StatusMessage>
        ) : null}
        {progressError ? <StatusMessage>{progressError}</StatusMessage> : null}
        {showSkeleton ? (
          <LoadingSkeleton label={loadingList ? 'Loading learners…' : 'Loading progress…'} />
        ) : null}
        {progress && !progressError && !loadingProgress ? (
          <article
            key={progress.learner.id}
            className="fade-in grid flex-1 grid-cols-[minmax(0,1fr)] lg:min-h-0 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
          >
            <ProgressSummary progress={progress} />
            <div className="flex flex-col gap-10 p-6 md:p-8 lg:min-h-0 lg:overflow-y-auto lg:p-8 xl:p-12">
              <WeeklyChart weeks={progress.weekly_activity} />
              <ModuleList modules={progress.modules} />
            </div>
          </article>
        ) : null}
      </main>
    </div>
  )
}

function StepButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string
  disabled: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="grid h-11 w-11 place-items-center rounded-card border border-track bg-surface text-text transition-colors hover:border-muted disabled:text-muted disabled:opacity-60 disabled:hover:border-track"
    >
      <svg
        viewBox="0 0 16 16"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {children}
      </svg>
    </button>
  )
}

function StatusMessage({ children }: { children: ReactNode }) {
  return (
    <p
      role="status"
      className="m-6 rounded-card border border-track bg-surface px-6 py-4 text-sm text-muted md:m-8 lg:mx-12"
    >
      {children}
    </p>
  )
}
