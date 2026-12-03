import type { LearnerProgress, LearnerSummary } from './types'

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(path)
  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`)
  }
  return (await response.json()) as T
}

export function fetchLearners(): Promise<LearnerSummary[]> {
  return getJson<LearnerSummary[]>('/api/learners')
}

export function fetchLearnerProgress(learnerId: number): Promise<LearnerProgress> {
  return getJson<LearnerProgress>(`/api/learners/${learnerId}/progress`)
}
