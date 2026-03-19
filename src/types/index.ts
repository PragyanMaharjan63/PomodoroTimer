export type SessionMode = 'focus' | 'shortBreak' | 'longBreak'

export type TimerDurations = Record<SessionMode, number>

export interface StudyStats {
  totalStudySeconds: number
  completedFocusSessions: number
  dailyStudySeconds: Record<string, number>
}

export interface TimerState extends StudyStats {
  mode: SessionMode
  remainingSeconds: number
  isRunning: boolean
  cycleFocusCount: number
  lastUpdatedAt: number | null
}

export interface PersistedAppState {
  timer: TimerState
  durations: TimerDurations
}

export interface TodoItem {
  id: string
  text: string
  subject: string
  completed: boolean
  createdAt: number
}

export interface ComputedStats {
  todayStudySeconds: number
  totalStudySeconds: number
  completedFocusSessions: number
  streakDays: number
}

