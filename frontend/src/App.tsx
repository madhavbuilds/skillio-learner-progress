import { useState, type ReactNode } from 'react'
import { AppHeader } from './components/AppHeader'
import { ErrorState } from './components/ErrorState'
import { LoadingSkeleton } from './components/LoadingSkeleton'
import { ModuleList } from './components/ModuleList'
import { ProgressSummary } from './components/ProgressSummary'
import { WeeklyChart } from './components/WeeklyChart'
import { useLearnerList, useLearnerProgress } from './hooks/useLearners'
import { useTheme } from './hooks/useTheme'

export default function App() {
  const [theme, setTheme] = useTheme()
  const { learners, status: listStatus, retry: retryList } = useLearnerList()
  const [chosenId, setChosenId] = useState<number | null>(null)

  // Default to the first learner until the admin picks someone.
  const selectedId = chosenId ?? learners[0]?.id ?? null
  const { progress, failed, loading, retry: retryProgress } = useLearnerProgress(selectedId)

  const listLoading = listStatus === 'loading'
  const listFailed = listStatus === 'error'
  const noLearners = listStatus === 'ready' && learners.length === 0

  return (
    <div className="flex min-h-dvh flex-col bg-bg text-text lg:h-dvh">
      <a
        href="#learner-progress"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-30 focus:rounded-card focus:bg-surface focus:px-3 focus:py-2"
      >
        Skip to learner progress
      </a>

      <AppHeader
        learners={learners}
        selectedId={selectedId}
        onSelect={setChosenId}
        pickerDisabled={listLoading || listFailed}
        theme={theme}
        onThemeChange={setTheme}
      />

      <main id="learner-progress" className="flex min-w-0 flex-1 flex-col lg:min-h-0">
        {listFailed ? (
          <ErrorState
            title="Could not reach Skillio"
            message="Could not load learners. Check that the API is running, then try again."
            onRetry={retryList}
          />
        ) : null}
        {noLearners ? <StatusMessage>No learners are available yet.</StatusMessage> : null}
        {failed ? (
          <ErrorState
            title="Progress unavailable"
            message="Could not load this learner’s progress. Other learners may still load."
            onRetry={retryProgress}
          />
        ) : null}

        {listLoading || loading ? (
          <LoadingSkeleton label={listLoading ? 'Loading learners…' : 'Loading progress…'} />
        ) : null}

        {progress ? (
          <article
            key={progress.learner.id}
            className="fade-in grid flex-1 grid-cols-[minmax(0,1fr)] lg:min-h-0 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
          >
            <ProgressSummary progress={progress} />
            <div className="flex flex-col gap-10 p-6 md:p-8 lg:min-h-0 lg:overflow-y-auto xl:p-12">
              <WeeklyChart weeks={progress.weekly_activity} />
              <ModuleList modules={progress.modules} />
            </div>
          </article>
        ) : null}
      </main>
    </div>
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
