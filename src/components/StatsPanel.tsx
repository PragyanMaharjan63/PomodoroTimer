import { formatHoursMinutes } from '../lib/time'
import type { ComputedStats } from '../types'

interface StatsPanelProps {
  stats: ComputedStats
}

export const StatsPanel = ({ stats }: StatsPanelProps) => (
  <section aria-label="Study statistics" className="mt-7">
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-4">
      <div className="space-y-1">
        <dt className="text-[11px] font-medium uppercase tracking-[0.2em] text-slate-500">Today</dt>
        <dd className="text-xl font-semibold tracking-tight text-slate-100">{formatHoursMinutes(stats.todayStudySeconds)}</dd>
      </div>
      <div className="space-y-1">
        <dt className="text-[11px] font-medium uppercase tracking-[0.2em] text-slate-500">Lifetime</dt>
        <dd className="text-xl font-semibold tracking-tight text-slate-100">{formatHoursMinutes(stats.totalStudySeconds)}</dd>
      </div>
      <div className="space-y-1">
        <dt className="text-[11px] font-medium uppercase tracking-[0.2em] text-slate-500">Focus Sessions</dt>
        <dd className="text-xl font-semibold tracking-tight text-slate-100 tabular-nums">{stats.completedFocusSessions}</dd>
      </div>
      <div className="space-y-1">
        <dt className="text-[11px] font-medium uppercase tracking-[0.2em] text-slate-500">Streak</dt>
        <dd className="text-xl font-semibold tracking-tight text-slate-100 tabular-nums">
          {stats.streakDays} day{stats.streakDays === 1 ? '' : 's'}
        </dd>
      </div>
    </dl>
  </section>
)
