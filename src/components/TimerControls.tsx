interface TimerControlsProps {
  isRunning: boolean
  status: string
  onStart: () => void
  onPause: () => void
  onResume: () => void
  onReset: () => void
  onSkip: () => void
}

const baseButton = 'control-button'

export const TimerControls = ({
  isRunning,
  status,
  onStart,
  onPause,
  onResume,
  onReset,
  onSkip,
}: TimerControlsProps) => (
  <div className="mt-6 flex flex-col items-center">
    <div className="flex flex-wrap items-center justify-center gap-2">
      {status === 'Idle' ? (
        <button
          className={`${baseButton} border-sky-500/45 bg-sky-500/16 text-sky-100 hover:bg-sky-500/24 active:bg-sky-500/30`}
          onClick={onStart}
        >
          Start
        </button>
      ) : isRunning ? (
        <button
          className={`${baseButton} border-sky-500/45 bg-sky-500/16 text-sky-100 hover:bg-sky-500/24 active:bg-sky-500/30`}
          onClick={onPause}
        >
          Pause
        </button>
      ) : (
        <button
          className={`${baseButton} border-sky-500/45 bg-sky-500/16 text-sky-100 hover:bg-sky-500/24 active:bg-sky-500/30`}
          onClick={onResume}
        >
          Resume
        </button>
      )}

      <button className={baseButton} onClick={onReset}>
        Reset
      </button>
      <button className={baseButton} onClick={onSkip}>
        Skip
      </button>
    </div>
    <span className="mt-3 text-center text-[11px] font-medium uppercase tracking-[0.16em] text-slate-500">
      Space play/pause | R reset | S skip
    </span>
  </div>
)
