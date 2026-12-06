import { useState } from 'react'
import type { LeaderboardMetric, LeaderboardPeriod, LeaderboardResponse } from '@shared/types'
import { Card, Empty, ErrorBox, FullSpinner, PageHeader, useApi } from '../../components/ui'

const PERIODS: { value: LeaderboardPeriod; label: string }[] = [
  { value: 'weekly', label: 'Haftalik' },
  { value: 'monthly', label: 'Oylik' },
  { value: 'all', label: 'Barcha vaqt' },
]

const METRICS: { value: LeaderboardMetric; label: string }[] = [
  { value: 'xp', label: 'XP' },
  { value: 'avgScore', label: "O'rtacha ball" },
  { value: 'completedTests', label: 'Bajarilgan testlar' },
]

const fmtValue = (m: LeaderboardMetric, v: number) => (m === 'avgScore' ? `${v}%` : String(v))

export default function StudentLeaderboard() {
  const [period, setPeriod] = useState<LeaderboardPeriod>('weekly')
  const [metric, setMetric] = useState<LeaderboardMetric>('xp')
  const { data, error, loading, reload } = useApi<LeaderboardResponse>(`/leaderboard?period=${period}&metric=${metric}`)

  return (
    <div>
      <PageHeader title="Reyting" subtitle="Eng faol va yuqori natijali talabalar" />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-xl bg-ink-900 p-1 text-sm font-medium">
          {PERIODS.map((p) => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={`rounded-lg px-4 py-1.5 transition ${period === p.value ? 'bg-ink-700 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="flex rounded-xl bg-ink-900 p-1 text-sm font-medium">
          {METRICS.map((m) => (
            <button
              key={m.value}
              onClick={() => setMetric(m.value)}
              className={`rounded-lg px-4 py-1.5 transition ${metric === m.value ? 'bg-ink-700 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <ErrorBox error={error} onRetry={reload} />
      {loading ? (
        <FullSpinner />
      ) : !data?.visible ? (
        <Empty title="Reyting o'chirilgan" text="Administrator reytingni hozircha yopgan." />
      ) : !data.entries.length ? (
        <Empty title="Hali ma'lumot yo'q" text="Testlar ishlangandan keyin reyting shu yerda paydo bo'ladi." />
      ) : (
        <Card className="divide-y divide-ink-700/70">
          {data.entries.map((e) => (
            <div
              key={e.userId}
              className={`flex items-center gap-4 px-5 py-3 ${e.isSelf ? 'bg-cyan-400/5' : ''}`}
            >
              <div
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-black ${
                  e.rank === 1 ? 'bg-amber-400 text-ink-950' : e.rank === 2 ? 'bg-slate-300 text-ink-950' : e.rank === 3 ? 'bg-amber-700 text-white' : 'bg-ink-700 text-slate-400'
                }`}
              >
                {e.rank}
              </div>
              <div className="min-w-0 flex-1 truncate font-medium text-white">
                {e.displayName} {e.isSelf && <span className="text-xs text-cyan-400">(Siz)</span>}
              </div>
              <div className="shrink-0 font-bold text-slate-200 tabular-nums">{fmtValue(metric, e.value)}</div>
            </div>
          ))}
          {data.self && data.self.rank > data.entries.length && (
            <div className="flex items-center gap-4 bg-cyan-400/5 px-5 py-3">
              <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink-700 text-sm font-black text-slate-400">{data.self.rank}</div>
              <div className="min-w-0 flex-1 truncate font-medium text-white">
                {data.self.displayName} <span className="text-xs text-cyan-400">(Siz)</span>
              </div>
              <div className="shrink-0 font-bold text-slate-200 tabular-nums">{fmtValue(metric, data.self.value)}</div>
            </div>
          )}
        </Card>
      )}
    </div>
  )
}
