import { useState } from 'react'
import type { StudentAnalytics } from '@shared/types'
import { Card, Empty, ErrorBox, FullSpinner, PageHeader, Stat, useApi } from '../../components/ui'
import { formatTime } from '../../lib/format'

const TYPE_LABEL: Record<string, string> = {
  tfng: 'True / False / NG',
  ynng: 'Yes / No / NG',
  mcq: "Ko'p tanlovli",
  gap: "Bo'sh joy to'ldirish",
  matching: 'Moslashtirish',
  unknown: 'Boshqa',
}

const RANGES = [
  { label: '7 kun', days: 7 },
  { label: '30 kun', days: 30 },
  { label: '90 kun', days: 90 },
  { label: 'Hammasi', days: 0 },
] as const

function ProgressLine({ title, points, max }: { title: string; points: { date: string; pct: number }[]; max?: string }) {
  if (!points.length) return null
  const w = 100
  const h = 36
  const step = points.length > 1 ? w / (points.length - 1) : 0
  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${i * step} ${h - (p.pct / 100) * h}`).join(' ')
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-white">{title}</h3>
        {max && <span className="text-xs text-slate-500">{max}</span>}
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="mt-3 h-20 w-full overflow-visible">
        <path d={path} fill="none" stroke="#22d3ee" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        {points.map((p, i) => (
          <circle key={i} cx={i * step} cy={h - (p.pct / 100) * h} r="1.6" fill="#22d3ee" />
        ))}
      </svg>
      <div className="mt-1 flex justify-between text-[10px] text-slate-600">
        <span>{points[0].date}</span>
        <span>{points[points.length - 1].date}</span>
      </div>
    </Card>
  )
}

export default function StudentAnalytics() {
  const [range, setRange] = useState<(typeof RANGES)[number]>(RANGES[3])
  const from = range.days ? new Date(Date.now() - range.days * 86400000).toISOString() : undefined
  const { data, error, loading, reload } = useApi<StudentAnalytics>(`/me/analytics${from ? `?from=${from}` : ''}`)

  return (
    <div>
      <PageHeader
        title="Analitika"
        subtitle="Progress, kuchli va zaif tomonlaringiz"
        actions={
          <div className="flex rounded-xl bg-ink-900 p-1 text-sm font-medium">
            {RANGES.map((r) => (
              <button
                key={r.label}
                onClick={() => setRange(r)}
                className={`rounded-lg px-3 py-1.5 transition ${range.label === r.label ? 'bg-ink-700 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                {r.label}
              </button>
            ))}
          </div>
        }
      />
      <ErrorBox error={error} onRetry={reload} />
      {loading ? (
        <FullSpinner />
      ) : !data || data.totalAttempts === 0 ? (
        <Empty title="Hali ma'lumot yo'q" text="Analitika ko'rish uchun kamida bitta test ishlang." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-4">
            <Stat label="Urinishlar" value={data.totalAttempts} />
            <Stat label="Aniqlik" value={`${data.accuracyPct}%`} />
            <Stat label="O'rtacha vaqt" value={formatTime(data.avgTimeSec)} />
            <Stat label="To'g'ri / Xato / Bo'sh" value={`${data.correctTotal}/${data.incorrectTotal}/${data.unansweredTotal}`} />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <ProgressLine title="IELTS band progressi" points={data.ieltsProgress.map((p) => ({ date: p.date, pct: p.pct }))} />
            <ProgressLine title="CEFR progressi" points={data.cefrProgress.map((p) => ({ date: p.date, pct: p.pct }))} />
          </div>

          {data.byType.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-4 text-lg font-bold text-white">Savol turlari bo'yicha natija</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {data.byType.map((t) => {
                  const pct = Math.round((t.correct / t.total) * 100)
                  const weak = data.weakTypes.includes(t.type)
                  const strong = data.strongTypes.includes(t.type)
                  return (
                    <Card key={t.type} className="p-4">
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="font-medium text-slate-300">{TYPE_LABEL[t.type] ?? t.type}</span>
                        {weak && <span className="text-xs font-semibold text-amber-300">Zaif</span>}
                        {strong && <span className="text-xs font-semibold text-emerald-300">Kuchli</span>}
                      </div>
                      <div className="mt-2 flex items-center gap-3">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink-700">
                          <div
                            className={`h-full rounded-full ${pct >= 70 ? 'bg-emerald-400' : pct >= 40 ? 'bg-cyan-400' : 'bg-amber-400'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="shrink-0 text-sm font-semibold text-slate-300 tabular-nums">
                          {t.correct}/{t.total}
                        </span>
                      </div>
                    </Card>
                  )
                })}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
