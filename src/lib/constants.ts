import type { SessionMode, TimerDurations, TimerState } from '../types'

export const STORAGE_KEYS = {
  appState: 'penguin-pomodoro-state',
  todos: 'penguin-pomodoro-todos',
} as const

export const FOCUSES_BEFORE_LONG_BREAK = 4

export const DEFAULT_DURATIONS: TimerDurations = {
  focus: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
}

export const MODE_LABELS: Record<SessionMode, string> = {
  focus: 'Focus',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
}

export const MODE_ACCENT_CLASSES: Record<SessionMode, string> = {
  focus: 'text-sky-300',
  shortBreak: 'text-cyan-300',
  longBreak: 'text-blue-300',
}

export const createInitialTimerState = (durations: TimerDurations): TimerState => ({
  mode: 'focus',
  remainingSeconds: durations.focus,
  isRunning: false,
  cycleFocusCount: 0,
  totalStudySeconds: 0,
  completedFocusSessions: 0,
  dailyStudySeconds: {},
  lastUpdatedAt: null,
})

