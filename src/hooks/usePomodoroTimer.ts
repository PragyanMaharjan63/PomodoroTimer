import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { DEFAULT_DURATIONS, createInitialTimerState } from '../lib/constants'
import { notifySessionCompleted } from '../lib/notifications'
import { readAppState, writeAppState } from '../lib/storage'
import { calculateStreak, getDateKey } from '../lib/time'
import { advanceTimerState, sanitizeDurations, sanitizeTimerState } from '../lib/timerEngine'
import type { ComputedStats, SessionMode, TimerDurations, TimerState } from '../types'

interface HydratedState {
  timer: TimerState
  durations: TimerDurations
}

const hydrateState = (): HydratedState => {
  const persisted = readAppState()
  const durations = sanitizeDurations(persisted?.durations)

  if (!persisted?.timer) {
    return {
      timer: createInitialTimerState(durations),
      durations,
    }
  }

  const baseTimer = sanitizeTimerState(persisted.timer, durations)

  if (!baseTimer.isRunning || !baseTimer.lastUpdatedAt) {
    return {
      timer: baseTimer,
      durations,
    }
  }

  const elapsed = Math.floor((Date.now() - baseTimer.lastUpdatedAt) / 1000)
  if (elapsed <= 0) {
    return {
      timer: baseTimer,
      durations,
    }
  }

  const result = advanceTimerState(baseTimer, elapsed, durations, Date.now())
  return {
    timer: result.nextState,
    durations,
  }
}

const flushElapsed = (
  base: TimerState,
  durations: TimerDurations,
  sendNotifications: boolean,
): TimerState => {
  if (!base.isRunning) return base

  const now = Date.now()
  if (!base.lastUpdatedAt) {
    return {
      ...base,
      lastUpdatedAt: now,
    }
  }

  const elapsed = Math.floor((now - base.lastUpdatedAt) / 1000)
  if (elapsed <= 0) return base

  const result = advanceTimerState(base, elapsed, durations, now)
  if (sendNotifications && result.events.length > 0) {
    result.events.forEach((event) => {
      void notifySessionCompleted(event.completedMode, event.nextMode)
    })
  }

  return result.nextState
}

export const usePomodoroTimer = () => {
  const initialRef = useRef<HydratedState>(hydrateState())
  const [durations, setDurations] = useState<TimerDurations>(initialRef.current.durations)
  const [state, setState] = useState<TimerState>(initialRef.current.timer)
  const stateRef = useRef<TimerState>(initialRef.current.timer)

  useEffect(() => {
    stateRef.current = state
  }, [state])

  useEffect(() => {
    writeAppState({
      timer: state,
      durations,
    })
  }, [state, durations])

  useEffect(() => {
    if (!state.isRunning) return

    const interval = window.setInterval(() => {
      const current = stateRef.current
      const synced = flushElapsed(current, durations, true)
      if (synced !== current) {
        setState(synced)
      }
    }, 300)

    return () => window.clearInterval(interval)
  }, [state.isRunning, durations])

  const start = useCallback(() => {
    setState((current) => {
      const synced = flushElapsed(current, durations, true)
      if (synced.isRunning) return synced
      return {
        ...synced,
        isRunning: true,
        lastUpdatedAt: Date.now(),
      }
    })
  }, [durations])

  const pause = useCallback(() => {
    setState((current) => {
      const synced = flushElapsed(current, durations, true)
      if (!synced.isRunning) return synced
      return {
        ...synced,
        isRunning: false,
        lastUpdatedAt: null,
      }
    })
  }, [durations])

  const resume = useCallback(() => {
    setState((current) => {
      const synced = flushElapsed(current, durations, true)
      if (synced.isRunning) return synced
      return {
        ...synced,
        isRunning: true,
        lastUpdatedAt: Date.now(),
      }
    })
  }, [durations])

  const resetCurrentSession = useCallback(() => {
    setState((current) => {
      const synced = flushElapsed(current, durations, true)
      return {
        ...synced,
        remainingSeconds: durations[synced.mode],
        isRunning: false,
        lastUpdatedAt: null,
      }
    })
  }, [durations])

  const skipSession = useCallback(() => {
    setState((current) => {
      const synced = flushElapsed(current, durations, true)
      const nextMode: SessionMode = synced.mode === 'focus' ? 'shortBreak' : 'focus'
      return {
        ...synced,
        mode: nextMode,
        remainingSeconds: durations[nextMode],
        isRunning: false,
        lastUpdatedAt: null,
      }
    })
  }, [durations])

  const selectMode = useCallback(
    (mode: SessionMode) => {
      setState((current) => {
        if (current.isRunning) return current
        return {
          ...current,
          mode,
          remainingSeconds: durations[mode],
        }
      })
    },
    [durations],
  )

  const updateDuration = useCallback((mode: SessionMode, minutes: number) => {
    const nextSeconds = Math.max(60, Math.min(60 * 180, Math.round(minutes * 60)))

    setDurations((current) => {
      const nextDurations = {
        ...current,
        [mode]: nextSeconds,
      }

      setState((timer) => {
        if (timer.isRunning) return timer
        if (timer.mode !== mode) return timer
        return {
          ...timer,
          remainingSeconds: nextSeconds,
        }
      })

      return nextDurations
    })
  }, [])

  const resetAllData = useCallback(() => {
    setDurations(DEFAULT_DURATIONS)
    setState(createInitialTimerState(DEFAULT_DURATIONS))
  }, [])

  const stats: ComputedStats = useMemo(() => {
    const todayKey = getDateKey()
    return {
      todayStudySeconds: state.dailyStudySeconds[todayKey] ?? 0,
      totalStudySeconds: state.totalStudySeconds,
      completedFocusSessions: state.completedFocusSessions,
      streakDays: calculateStreak(state.dailyStudySeconds),
    }
  }, [state.dailyStudySeconds, state.totalStudySeconds, state.completedFocusSessions])

  const progress = useMemo(() => {
    const total = durations[state.mode]
    if (total <= 0) return 0
    return (total - state.remainingSeconds) / total
  }, [durations, state.mode, state.remainingSeconds])

  const status = useMemo(() => {
    if (state.isRunning) return 'Running'
    if (state.remainingSeconds !== durations[state.mode]) return 'Paused'
    return 'Idle'
  }, [state.isRunning, state.remainingSeconds, state.mode, durations])

  return {
    state,
    durations,
    stats,
    progress,
    status,
    isIdle: !state.isRunning,
    start,
    pause,
    resume,
    resetCurrentSession,
    resetAllData,
    skipSession,
    selectMode,
    updateDuration,
  }
}

