interface HeaderProps {
  status: string
  modeLabel: string
}

const PenguinIcon = () => (
  <svg viewBox="0 0 64 64" className="h-10 w-10" role="img" aria-label="Penguin icon">
    <defs>
      <linearGradient id="penguinGlow" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#7dd3fc" />
        <stop offset="100%" stopColor="#60a5fa" />
      </linearGradient>
    </defs>
    <ellipse cx="32" cy="34" rx="20" ry="24" fill="#0b1220" stroke="url(#penguinGlow)" strokeWidth="2" />
    <ellipse cx="32" cy="38" rx="11" ry="14" fill="#e2e8f0" />
    <circle cx="25" cy="26" r="2.1" fill="#0f172a" />
    <circle cx="39" cy="26" r="2.1" fill="#0f172a" />
    <path d="M27 33h10l-5 5z" fill="#f59e0b" />
  </svg>
)

export const Header = ({ status, modeLabel }: HeaderProps) => (
  <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
    <div className="flex items-center gap-3">
      <div className="text-sky-100/90 drop-shadow-[0_0_18px_rgba(56,189,248,0.16)]" aria-hidden="true">
        <PenguinIcon />
      </div>
      <div className="leading-tight">
        <h1 className="text-lg font-semibold tracking-tight text-slate-100 sm:text-xl">Penguin Pomodoro</h1>
        <p className="mt-0.5 text-xs text-slate-400">Calm focus, one session at a time.</p>
      </div>
    </div>

    <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-slate-300">
      <span className="h-1.5 w-1.5 rounded-full bg-sky-300/90 shadow-[0_0_10px_rgba(125,211,252,0.65)]" aria-hidden="true" />
      <span className="text-slate-200">{status}</span>
      <span className="text-slate-600/80" aria-hidden="true">
        /
      </span>
      <span className="text-slate-300">{modeLabel}</span>
    </div>
  </header>
)
