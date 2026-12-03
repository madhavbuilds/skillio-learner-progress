export type LearnerSummary = {
  id: number
  name: string
}

export type ProgramSummary = {
  id: number
  name: string
}

export type WeeklyActivity = {
  week_start: string
  lessons_completed: number
}

export type ModuleProgress = {
  id: number
  title: string
  position: number
  lessons_completed: number
  lessons_total: number
  progress_percent: number
  completed: boolean
}

export type LearnerProgress = {
  learner: LearnerSummary
  program: ProgramSummary
  lessons_completed: number
  lessons_total: number
  progress_percent: number
  modules_completed: number
  modules_total: number
  last_activity_at: string | null
  weekly_activity: WeeklyActivity[]
  modules: ModuleProgress[]
}

export type ProgressStatus = 'not-started' | 'in-progress' | 'completed'

export type Theme = 'light' | 'dark'
