import { useEffect, useState } from 'react'
import { fetchLearnerProgress, fetchLearners } from '../api'
import type { LearnerProgress, LearnerSummary } from '../types'

type ListStatus = 'loading' | 'ready' | 'error'

export function useLearnerList() {
  const [learners, setLearners] = useState<LearnerSummary[]>([])
  const [status, setStatus] = useState<ListStatus>('loading')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let ignore = false
    fetchLearners()
      .then((data) => {
        if (ignore) return
        setLearners(data)
        setStatus('ready')
      })
      .catch(() => {
        if (!ignore) setStatus('error')
      })
    return () => {
      ignore = true
    }
  }, [attempt])

  function retry() {
    setStatus('loading')
    setAttempt((count) => count + 1)
  }

  return { learners, status, retry }
}

type ProgressResult = {
  learnerId: number
  progress: LearnerProgress | null
  failed: boolean
}

// Loading is derived from whether the stored result belongs to the
// requested learner, so the effect never has to reset state up front.
export function useLearnerProgress(learnerId: number | null) {
  const [result, setResult] = useState<ProgressResult | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (learnerId === null) return
    let ignore = false
    fetchLearnerProgress(learnerId)
      .then((progress) => {
        if (!ignore) setResult({ learnerId, progress, failed: false })
      })
      .catch(() => {
        if (!ignore) setResult({ learnerId, progress: null, failed: true })
      })
    return () => {
      ignore = true
    }
  }, [learnerId, attempt])

  function retry() {
    setResult(null)
    setAttempt((count) => count + 1)
  }

  const current = result?.learnerId === learnerId ? result : null
  return {
    progress: current?.progress ?? null,
    failed: current?.failed ?? false,
    loading: learnerId !== null && current === null,
    retry,
  }
}
