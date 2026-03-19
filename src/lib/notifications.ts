import { MODE_LABELS } from './constants'
import type { SessionMode } from '../types'

let sharedAudioContext: AudioContext | null = null

const getAudioContext = (): AudioContext | null => {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctx) return null
  if (!sharedAudioContext) {
    sharedAudioContext = new Ctx()
  }
  return sharedAudioContext
}

const playSoftTone = (): void => {
  const ctx = getAudioContext()
  if (!ctx) return

  const oscillator = ctx.createOscillator()
  const gainNode = ctx.createGain()

  oscillator.frequency.value = 528
  oscillator.type = 'sine'
  gainNode.gain.value = 0.0001

  oscillator.connect(gainNode)
  gainNode.connect(ctx.destination)

  const now = ctx.currentTime
  gainNode.gain.linearRampToValueAtTime(0.08, now + 0.06)
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 1.2)

  oscillator.start(now)
  oscillator.stop(now + 1.25)
}

export const notifySessionCompleted = async (
  completedMode: SessionMode,
  nextMode: SessionMode,
): Promise<void> => {
  const title = `${MODE_LABELS[completedMode]} complete`
  const body = `Next: ${MODE_LABELS[nextMode]}. Stay steady.`

  if (typeof window !== 'undefined' && 'Notification' in window) {
    if (Notification.permission === 'granted') {
      new Notification(title, { body })
      return
    }

    if (Notification.permission === 'default') {
      try {
        const permission = await Notification.requestPermission()
        if (permission === 'granted') {
          new Notification(title, { body })
          return
        }
      } catch {
        // Continue to sound fallback.
      }
    }
  }

  playSoftTone()
}

