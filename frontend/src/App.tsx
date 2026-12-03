import { useEffect, useState, type ReactNode } from 'react'
import { fetchLearnerProgress, fetchLearners } from './api'
import { LearnerSelect } from './components/LearnerSelect'
import { ModuleList } from './components/ModuleList'
import { ProgressSummary } from './components/ProgressSummary'
import { Sidebar } from './components/Sidebar'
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

  return (
    <div className="min-h-screen bg-bg text-text md:grid md:grid-cols-[240px_minmax(0,1fr)]">
      <a
        href="#learner-progress"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:rounded-card focus:bg-surface focus:px-3 focus:py-2"
      >
        Skip to learner progress
      </a>
      <Sidebar />
      <div className="min-w-0 px-4 py-5 md:px-8 md:py-8">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-wide text-accent uppercase">
              Admin dashboard
            </p>
            <h1 className="mt-1 font-serif text-3xl tracking-tight md:text-4xl">
              Learner Progress
            </h1>
            <p className="mt-1 text-sm text-muted">
              Track learner progress across Skillio programs.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <LearnerSelect
              learners={learners}
              selectedId={selectedId}
              disabled={loadingList || listError !== null}
              onChange={setSelectedId}
            />
            <ThemeToggle theme={theme} onChange={setTheme} />
          </div>
        </header>

        <main id="learner-progress" className="mt-6 space-y-4">
          {loadingList ? <StatusMessage>Loading learners…</StatusMessage> : null}
          {listError ? (
            <StatusMessage>
              {listError} Check that the API is running, then refresh the page.
            </StatusMessage>
          ) : null}
          {!loadingList && !listError && learners.length === 0 ? (
            <StatusMessage>No learners are available yet.</StatusMessage>
          ) : null}
          {loadingProgress && !listError ? (
            <StatusMessage>Loading progress…</StatusMessage>
          ) : null}
          {progressError ? <StatusMessage>{progressError}</StatusMessage> : null}
          {progress && !progressError ? (
            <>
              <ProgressSummary progress={progress} />
              <div className="grid gap-4 xl:grid-cols-2">
                <WeeklyChart weeks={progress.weekly_activity} />
                <ModuleList modules={progress.modules} />
              </div>
            </>
          ) : null}
        </main>
      </div>
    </div>
  )
}

function StatusMessage({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="rounded-card border border-track bg-surface px-4 py-3 text-sm text-muted">
      {children}
    </p>
  )
}
