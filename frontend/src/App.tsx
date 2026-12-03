import { useEffect, useState, type ReactNode } from 'react'
import { fetchLearnerProgress, fetchLearners } from './api'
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

  return (
    <div className="min-h-screen bg-bg text-text">
      <a
        href="#learner-progress"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:rounded-card focus:bg-surface focus:px-3 focus:py-2"
      >
        Skip to learner progress
      </a>

      <div className="mx-auto max-w-5xl px-4 py-8 md:px-8 md:py-12">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] text-muted uppercase">
              Skillio
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">
              Learner progress
            </h1>
          </div>
          <ThemeToggle theme={theme} onChange={setTheme} />
        </header>

        <div className="mt-8">
          <LearnerSearch
            learners={learners}
            selectedId={selectedId}
            disabled={loadingList || listError !== null}
            onChange={setSelectedId}
          />
        </div>

        <main id="learner-progress" className="mt-8">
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
            <LoadingSkeleton
              label={loadingList ? 'Loading learners…' : 'Loading progress…'}
            />
          ) : null}
          {progress && !progressError && !loadingProgress ? (
            <article className="rounded-card bg-surface px-5 py-6 md:px-8 md:py-8">
              <ProgressSummary progress={progress} />
              <div className="mt-10 grid gap-10 border-t border-track pt-8 xl:grid-cols-2 xl:gap-12">
                <WeeklyChart weeks={progress.weekly_activity} />
                <ModuleList modules={progress.modules} />
              </div>
            </article>
          ) : null}
        </main>
      </div>
    </div>
  )
}

function StatusMessage({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="border-l-2 border-accent pl-4 text-sm text-muted">
      {children}
    </p>
  )
}
