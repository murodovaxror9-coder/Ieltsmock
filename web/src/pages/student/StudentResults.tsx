import { Link } from 'react-router-dom'
import type { AttemptSummary } from '@shared/types'
import { ChartIcon } from '../../components/Icons'
import { Card, Empty, ErrorBox, ExamBadge, FullSpinner, PageHeader, Stat, Table, Td, useApi } from '../../components/ui'
import { fmtDateTime, formatTime, gradeTone } from '../../lib/format'

const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString('uz-UZ', { timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit' })

const pct = (a: AttemptSummary) => (a.total ? Math.round((a.correct / a.total) * 100) : 0)

const TIERS = {
  high: { label: 'Yuqori · 80%+', dot: 'bg-emerald-400', front: 'from-emerald-400 to-emerald-500', top: 'bg-emerald-200', side: 'bg-emerald-700' },
  mid: { label: "O'rta · 60–79%", dot: 'bg-cyan-400', front: 'from-cyan-400 to-cyan-500', top: 'bg-cyan-200', side: 'bg-cyan-700' },
  low: { label: 'Past · <60%', dot: 'bg-amber-400', front: 'from-amber-400 to-amber-500', top: 'bg-amber-200', side: 'bg-amber-700' },
} as const

const tierOf = (p: number) => (p >= 80 ? TIERS.high : p >= 60 ? TIERS.mid : TIERS.low)

const CHART_H = 160
const LABEL_H = 26

function ScoreBar({ a }: { a: AttemptSummary }) {
  const p = pct(a)
  const t = tierOf(p)
  const h = Math.max(8, Math.round((p / 100) * CHART_H))
  return (
    <Link to={`/app/result/${a.id}`} className="group relative flex w-8 shrink-0 flex-col items-center">
      <div className="relative flex items-end" style={{ height: CHART_H }}>
        {/* tooltip */}
        <div className="pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-20 w-44 -translate-x-1/2 rounded-xl border border-ink-600 bg-ink-850 p-3 text-xs opacity-0 shadow-xl shadow-black/40 transition group-hover:opacity-100">
          <div className="flex items-center gap-1.5">
            <ExamBadge exam={a.exam} />
            <span className={`font-black ${gradeTone(a.exam, a.grade)}`}>{a.grade}</span>
          </div>
          <div className="mt-1 truncate font-semibold text-white">{a.testTitle}</div>
          <div className="mt-1 text-slate-400">
            {a.correct}/{a.total} to‘g‘ri · {p}%
          </div>
          <div className="text-slate-500">{shortDate(a.finishedAt)}</div>
        </div>

        {/* 3D bar */}
        <div className="relative w-[18px] transition group-hover:brightness-110" style={{ height: h }}>
          <div className={`absolute inset-0 rounded-t-[3px] bg-gradient-to-b ${t.front}`} />
          <div className={`absolute top-[-7px] left-0 h-[7px] w-[18px] origin-bottom-left skew-x-[-45deg] rounded-t-[2px] ${t.top}`} />
          <div className={`absolute top-0 left-[18px] h-full w-[7px] origin-top-left skew-y-[-45deg] rounded-r-[2px] ${t.side}`} />
        </div>
      </div>
      <div className="mt-2 text-[10px] whitespace-nowrap text-slate-600 group-hover:text-slate-300">{shortDate(a.finishedAt)}</div>
    </Link>
  )
}

function ScoreChart({ data }: { data: AttemptSummary[] }) {
  const items = [...data].slice(0, 14).reverse()
  return (
    <Card className="p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-bold text-white">
          <ChartIcon width={16} height={16} className="text-cyan-300" /> So‘nggi natijalar
        </h2>
        <div className="flex flex-wrap gap-4 text-[11px] text-slate-500">
          {Object.values(TIERS).map((t) => (
            <span key={t.label} className="flex items-center gap-1.5">
              <i className={`inline-block h-1.5 w-1.5 rounded-full ${t.dot}`} /> {t.label}
            </span>
          ))}
        </div>
      </div>
      <div className="scroll-thin overflow-x-auto">
        <div className="relative flex min-w-max items-end gap-4 pr-4 pl-10" style={{ height: CHART_H + LABEL_H }}>
          {[0, 50, 100].map((v) => (
            <div
              key={v}
              className="pointer-events-none absolute right-0 left-10 border-t border-ink-700/60"
              style={{ bottom: LABEL_H + (v / 100) * CHART_H }}
            >
              <span className="absolute top-[-7px] left-[-38px] w-8 text-right text-[10px] text-slate-600">{v}%</span>
            </div>
          ))}
          {items.map((a) => (
            <ScoreBar key={a.id} a={a} />
          ))}
        </div>
      </div>
    </Card>
  )
}

export default function StudentResults() {
  const { data, error, loading, reload } = useApi<AttemptSummary[]>('/me/attempts')
  const list = data ?? []

  const avgPct = list.length ? Math.round(list.reduce((s, a) => s + pct(a), 0) / list.length) : null
  const bestIelts = list.filter((a) => a.exam === 'IELTS').reduce<number | null>((m, a) => Math.max(m ?? 0, Number(a.grade)), null)
  const bestCefr = list
    .filter((a) => a.exam === 'CEFR')
    .reduce<AttemptSummary | null>((m, a) => (!m || (a.scaled ?? 0) > (m.scaled ?? 0) ? a : m), null)

  return (
    <div>
      <PageHeader title="Natijalarim" subtitle="Barcha topshirilgan testlar va progress" />
      <ErrorBox error={error} onRetry={reload} />
      {loading ? (
        <FullSpinner />
      ) : !list.length ? (
        <Empty
          title="Hali natija yo‘q"
          text="Birinchi testingizni ishlang — natija shu yerda va Telegram botda paydo bo‘ladi."
          action={
            <Link to="/app" className="rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-ink-950">
              Testlarga o‘tish
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-4">
            <Stat label="Jami urinishlar" value={list.length} />
            <Stat label="O‘rtacha ball" value={avgPct !== null ? `${avgPct}%` : '—'} />
            <Stat label="Eng yaxshi IELTS" value={bestIelts !== null ? bestIelts.toFixed(1) : '—'} />
            <Stat label="Eng yaxshi CEFR" value={bestCefr ? bestCefr.grade : '—'} hint={bestCefr ? `${bestCefr.scaled}/75 ball` : undefined} />
          </div>

          <div className="mt-6">
            <ScoreChart data={list} />
          </div>

          <h2 className="mt-8 mb-3 text-sm font-bold text-white">Barcha natijalar</h2>
          <Table head={['Test', 'Natija', 'To‘g‘ri', 'Vaqt', 'Sana', '']}>
            {list.map((a) => (
              <tr key={a.id} className="hover:bg-ink-850">
                <Td>
                  <div className="flex items-center gap-2">
                    <ExamBadge exam={a.exam} />
                    <span className="font-medium text-white">{a.testTitle}</span>
                  </div>
                </Td>
                <Td className={`text-lg font-black ${gradeTone(a.exam, a.grade)}`}>{a.grade}</Td>
                <Td className="text-slate-300 tabular-nums">
                  {a.correct}/{a.total}
                </Td>
                <Td className="text-slate-400 tabular-nums">{formatTime(a.timeSpentSec)}</Td>
                <Td className="whitespace-nowrap text-slate-400">{fmtDateTime(a.finishedAt)}</Td>
                <Td>
                  <Link to={`/app/result/${a.id}`} className="text-sm font-semibold text-cyan-300 hover:underline">
                    Tahlil →
                  </Link>
                </Td>
              </tr>
            ))}
          </Table>
        </>
      )}
    </div>
  )
}
