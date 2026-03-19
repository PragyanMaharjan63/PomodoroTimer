import { MODE_ACCENT_CLASSES, MODE_LABELS } from '../lib/constants'
import { formatTime } from '../lib/time'
import type { SessionMode } from '../types'

interface ProgressRingProps {
  mode: SessionMode
  progress: number
  remainingSeconds: number
  reducedMotion: boolean
  isRunning: boolean
}

export const ProgressRing = ({ mode, progress, remainingSeconds, reducedMotion, isRunning }: ProgressRingProps) => {
  const clamped = Math.min(1, Math.max(0, progress))
  const radius = 132
  const stroke = 12
  const size = radius * 2 + stroke * 2
  const circumference = 2 * Math.PI * radius
  const dash = circumference * clamped

  return (
    <div
      className={`relative mx-auto w-full max-w-[360px] sm:max-w-[400px] ${
        reducedMotion ? '' : 'transition-transform duration-500 ease-out'
      } ${isRunning ? 'scale-[1.05]' : 'scale-100'}`}
    >
      <div className="absolute inset-8 rounded-full bg-slate-900/80 shadow-[inset_0_0_55px_rgba(14,165,233,0.13)]" aria-hidden="true" />

      <svg
        viewBox={`0 0 ${size} ${size}`}
        className={`relative h-auto w-full ${
          reducedMotion ? '' : 'transition-[filter] duration-500 ease-out'
        } ${isRunning ? 'drop-shadow-[0_0_42px_rgba(80,158,255,0.28)]' : 'drop-shadow-[0_0_30px_rgba(80,158,255,0.18)]'}`}
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(148, 163, 184, 0.14)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#ringGradient)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference - dash}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className={reducedMotion ? '' : 'transition-[stroke-dasharray] duration-500 ease-out'}
        />
        <defs>
          <linearGradient id="ringGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#60a5fa" />
          </linearGradient>
        </defs>
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center" aria-live="polite">
        <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-slate-400">{MODE_LABELS[mode]}</span>
        <span className={`mt-3 text-6xl font-semibold tabular-nums leading-none text-slate-100 sm:text-7xl ${MODE_ACCENT_CLASSES[mode]}`}>
          {formatTime(remainingSeconds)}
        </span>
      </div>
    </div>
  )
}
