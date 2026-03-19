import {
  DEFAULT_DURATIONS,
  FOCUSES_BEFORE_LONG_BREAK,
  createInitialTimerState,
} from './constants'
import { clamp, getDateKey } from './time'
import type { SessionMode, TimerDurations, TimerState } from '../types'

export interface TimerAdvanceResult {
  nextState: TimerState
  events: Array<{ completedMode: SessionMode; nextMode: SessionMode }>
}

const clampDuration = (value: number, fallback: number): number =>
  clamp(Number.isFinite(value) ? Math.round(value) : fallback, 60, 60 * 180)

export const sanitizeDurations = (input?: Partial<TimerDurations>): TimerDurations => ({
  focus: clampDuration(input?.focus ?? DEFAULT_DURATIONS.focus, DEFAULT_DURATIONS.focus),
  shortBreak: clampDuration(
    input?.shortBreak ?? DEFAULT_DURATIONS.shortBreak,
    DEFAULT_DURATIONS.shortBreak,
  ),
  longBreak: clampDuration(
    input?.longBreak ?? DEFAULT_DURATIONS.longBreak,
    DEFAULT_DURATIONS.longBreak,
  ),
})

export const sanitizeTimerState = (
  candidate: Partial<TimerState> | undefined,
  durations: TimerDurations,
): TimerState => {
  const initial = createInitialTimerState(durations)
  if (!candidate) return initial

  const mode: SessionMode =
    candidate.mode === 'focus' || candidate.mode === 'shortBreak' || candidate.mode === 'longBreak'
      ? candidate.mode
      : 'focus'

  const cycleFocusCount = clamp(Math.floor(candidate.cycleFocusCount ?? 0), 0, FOCUSES_BEFORE_LONG_BREAK - 1)

  return {
    mode,
    remainingSeconds: clamp(
      Math.floor(candidate.remainingSeconds ?? durations[mode]),
      0,
      durations[mode],
    ),
    isRunning: Boolean(candidate.isRunning),
    cycleFocusCount,
    totalStudySeconds: Math.max(0, Math.floor(candidate.totalStudySeconds ?? 0)),
    completedFocusSessions: Math.max(0, Math.floor(candidate.completedFocusSessions ?? 0)),
    dailyStudySeconds: candidate.dailyStudySeconds ?? {},
    lastUpdatedAt: typeof candidate.lastUpdatedAt === 'number' ? candidate.lastUpdatedAt : null,
  }
}

const appendStudyTime = (state: TimerState, seconds: number, timestamp: number): TimerState => {
  if (seconds <= 0) return state

  const dayKey = getDateKey(timestamp)
  return {
    ...state,
    totalStudySeconds: state.totalStudySeconds + seconds,
    dailyStudySeconds: {
      ...state.dailyStudySeconds,
      [dayKey]: (state.dailyStudySeconds[dayKey] ?? 0) + seconds,
    },
  }
}

const getNextModeAfterCompletion = (
  mode: SessionMode,
  currentCycle: number,
): { mode: SessionMode; nextCycleCount: number; completedFocus: boolean } => {
  if (mode === 'focus') {
    const nextCycleCount = (currentCycle + 1) % FOCUSES_BEFORE_LONG_BREAK
    const nextMode = nextCycleCount === 0 ? 'longBreak' : 'shortBreak'
    return { mode: nextMode, nextCycleCount, completedFocus: true }
  }

  return { mode: 'focus', nextCycleCount: currentCycle, completedFocus: false }
}

export const advanceTimerState = (
  current: TimerState,
  elapsedSeconds: number,
  durations: TimerDurations,
  now: number,
): TimerAdvanceResult => {
  if (elapsedSeconds <= 0) {
    return { nextState: current, events: [] }
  }

  let state = { ...current }
  let remainingToProcess = elapsedSeconds
  const events: Array<{ completedMode: SessionMode; nextMode: SessionMode }> = []

  while (remainingToProcess > 0) {
    const chunk = Math.min(remainingToProcess, state.remainingSeconds)

    if (state.mode === 'focus') {
      state = appendStudyTime(state, chunk, now)
    }

    state.remainingSeconds -= chunk
    remainingToProcess -= chunk

    if (state.remainingSeconds > 0) {
      continue
    }

    const completedMode = state.mode
    const transition = getNextModeAfterCompletion(state.mode, state.cycleFocusCount)
    state.mode = transition.mode
    state.cycleFocusCount = transition.nextCycleCount
    if (transition.completedFocus) {
      state.completedFocusSessions += 1
    }
    state.remainingSeconds = durations[state.mode]
    events.push({ completedMode, nextMode: state.mode })
  }

  return {
    nextState: {
      ...state,
      lastUpdatedAt: current.lastUpdatedAt ? current.lastUpdatedAt + elapsedSeconds * 1000 : now,
    },
    events,
  }
}

