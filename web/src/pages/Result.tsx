import { Fragment, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import type { AttemptResult } from '@shared/types'
import { ArrowLeft, CheckIcon, ClockIcon, XIcon } from '../components/Icons'
import { Badge, ErrorBox, ExamBadge, FullSpinner, Table, Td, useApi } from '../components/ui'
import { useAuth } from '../lib/auth'
import { fmtDateTime, formatTime, fullName, gradeTone } from '../lib/format'

const TYPE_LABEL: Record<string, string> = {
  tfng: 'True / False / Not Given',
  ynng: 'Yes / No / Not Given',
  mcq: "Ko'p tanlovli",
  gap: "Bo'sh joy to'ldirish",
  matching: 'Moslashtirish',
  unknown: 'Boshqa',
}

const DIFF_TONE: Record<string, 'emerald' | 'amber' | 'rose'> = { easy: 'emerald', medium: 'amber', hard: 'rose' }

export default function Result() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { data: r, error, loading, reload } = useApi<AttemptResult>(`/attempts/${id}`)
  const [filter, setFilter] = useState<'all' | 'wrong'>('all')
  const [expanded, setExpanded] = useState<number | null>(null)

  if (loading) return <FullSpinner />
  if (error || !r) return <ErrorBox error={error ?? { message: 'Natija topilmadi' }} onRetry={reload} />

  const own = user?.id === r.user.id
  const pct = Math.round((r.correct / r.total) * 100)
  const rows = r.review.filter((x) => filter === 'all' || !x.ok)

  return (
    <div>
      <button onClick={() => navigate(-1)} className="mb-5 flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
        <ArrowLeft width={15} height={15} /> Orqaga
      </button>

      <div className="fade-up overflow-hidden rounded-2xl border border-ink-700 bg-ink-900">
        <div className="grid gap-6 p-6 sm:grid-cols-[auto_1fr] sm:p-8">
          <div className="grid h-36 w-36 place-items-center rounded-2xl border border-ink-600 bg-ink-850 text-center">
            <div>
              <div className="text-xs font-semibold tracking-wider text-slate-500 uppercase">{r.exam === 'IELTS' ? 'Band' : 'Daraja'}</div>
              <div className={`text-5xl font-black ${gradeTone(r.exam, r.grade)}`}>{r.grade}</div>
              {r.scaled !== null && <div className="text-xs text-slate-500">{r.scaled}/75 ball</div>}
            </div>
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <ExamBadge exam={r.exam} />
              {fmtDateTime(r.finishedAt)}
              {!own && <span>· {fullName(r.user)}</span>}
            </div>
            <h1 className="mt-2 text-2xl font-bold text-white">{r.testTitle}</h1>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-400">
              <span>
                To‘g‘ri: <b className="text-white">{r.correct}</b> / {r.total}
              </span>
              <span>{pct}%</span>
              <span className="flex items-center gap-1">
                <ClockIcon width={14} height={14} /> {formatTime(r.timeSpentSec)}
              </span>
            </div>
            <div className="mt-5 space-y-2.5">
              {r.byPart.map((p) => (
                <div key={p.title} className="flex items-center gap-3 text-sm">
                  <span className="w-20 shrink-0 whitespace-nowrap text-slate-400">{p.title}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink-700">
                    <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-indigo-400" style={{ width: `${(p.correct / p.total) * 100}%` }} />
                  </div>
                  <span className="w-12 shrink-0 text-right font-medium text-slate-300">
                    {p.correct}/{p.total}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
        {own && (
          <div className="flex flex-wrap gap-2.5 border-t border-ink-700 bg-ink-850 px-6 py-4 sm:px-8">
            <Link to={`/app/test/${r.testId}`} className="rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-ink-950 hover:bg-cyan-300">
              Qayta ishlash
            </Link>
            <Link to="/app" className="rounded-xl border border-ink-600 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-ink-800">
              Boshqa testlar
            </Link>
          </div>
        )}
      </div>

      <p className="mt-3 text-xs text-slate-500">
        * Natija taxminiy.{' '}
        {r.exam === 'IELTS' ? 'IELTS Academic Reading band jadvali asosida.' : 'Javoblar 75 ballik shkalaga o‘tkazilgan: 38+ B1, 51+ B2, 65+ C1.'}
      </p>

      {r.byType.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-4 text-lg font-bold text-white">Savol turlari bo‘yicha natija</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {[...r.byType]
              .sort((a, b) => a.correct / a.total - b.correct / b.total)
              .map((t, i, arr) => {
                const pctT = Math.round((t.correct / t.total) * 100)
                const tone = t.total < 2 ? 'slate' : i === 0 && pctT < 70 ? 'amber' : i === arr.length - 1 && pctT >= 70 ? 'emerald' : 'slate'
                return (
                  <div key={t.type} className="rounded-xl border border-ink-700 bg-ink-900 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-slate-300">{TYPE_LABEL[t.type] ?? t.type}</span>
                      {tone === 'amber' && <Badge tone="amber">Zaif tomon</Badge>}
                      {tone === 'emerald' && <Badge tone="emerald">Kuchli tomon</Badge>}
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink-700">
                        <div
                          className={`h-full rounded-full ${pctT >= 70 ? 'bg-emerald-400' : pctT >= 40 ? 'bg-cyan-400' : 'bg-amber-400'}`}
                          style={{ width: `${pctT}%` }}
                        />
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-slate-300 tabular-nums">
                        {t.correct}/{t.total}
                      </span>
                    </div>
                  </div>
                )
              })}
          </div>
        </section>
      )}

      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Javoblar tahlili</h2>
          <div className="flex rounded-lg bg-ink-800 p-0.5 text-xs font-medium">
            {(['all', 'wrong'] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={`rounded-md px-3 py-1.5 ${filter === f ? 'bg-ink-600 text-white' : 'text-slate-400'}`}>
                {f === 'all' ? 'Hammasi' : `Xatolar (${r.review.filter((x) => !x.ok).length})`}
              </button>
            ))}
          </div>
        </div>
        <Table head={['№', 'Javob', 'To‘g‘ri javob', '']} empty={rows.length === 0}>
          {rows.map((x) => {
            const expl = r.explanations[x.n]
            const hasExpl = expl && (expl.explanation || expl.evidence)
            const isOpen = expanded === x.n
            return (
              <Fragment key={x.n}>
                <tr
                  className={`${x.ok ? '' : 'bg-rose-500/[0.04]'} ${hasExpl ? 'cursor-pointer' : ''}`}
                  onClick={() => hasExpl && setExpanded(isOpen ? null : x.n)}
                >
                  <Td className="w-14 font-semibold text-slate-400">{x.n}</Td>
                  <Td className={`font-medium ${x.ok ? 'text-emerald-300' : x.value ? 'text-rose-300' : 'text-slate-600 italic'}`}>
                    {x.value || 'javob yo‘q'}
                  </Td>
                  <Td className="text-slate-200">{x.accepted.join(' / ')}</Td>
                  <Td className="w-12">
                    <div className="flex items-center gap-2">
                      {x.ok ? <CheckIcon className="text-emerald-400" /> : <XIcon className="text-rose-400" />}
                      {hasExpl && <span className="text-xs text-cyan-400 underline">{isOpen ? 'Yopish' : 'Izoh'}</span>}
                    </div>
                  </Td>
                </tr>
                {isOpen && hasExpl && (
                  <tr className="bg-ink-850">
                    <td colSpan={4} className="space-y-2 px-4 py-3 text-sm">
                      {expl.difficulty && (
                        <Badge tone={DIFF_TONE[expl.difficulty] ?? 'slate'}>
                          {expl.difficulty === 'easy' ? 'Oson' : expl.difficulty === 'hard' ? 'Qiyin' : "O'rtacha"}
                        </Badge>
                      )}
                      {expl.explanation && <p className="text-slate-300">{expl.explanation}</p>}
                      {expl.evidence && (
                        <p className="rounded-lg border border-ink-600 bg-ink-950 p-3 text-slate-400 italic">“{expl.evidence}”</p>
                      )}
                      {expl.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {expl.tags.map((t) => (
                            <Badge key={t} tone="indigo">
                              {t}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                )}
              </Fragment>
            )
          })}
        </Table>
      </section>
    </div>
  )
}
