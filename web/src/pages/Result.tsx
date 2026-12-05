import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import type { AttemptResult } from '@shared/types'
import { ArrowLeft, CheckIcon, ClockIcon, XIcon } from '../components/Icons'
import { ErrorBox, ExamBadge, FullSpinner, Table, Td, useApi } from '../components/ui'
import { useAuth } from '../lib/auth'
import { fmtDateTime, formatTime, fullName, gradeTone } from '../lib/format'

export default function Result() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { data: r, error, loading, reload } = useApi<AttemptResult>(`/attempts/${id}`)
  const [filter, setFilter] = useState<'all' | 'wrong'>('all')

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
          {rows.map((x) => (
            <tr key={x.n} className={x.ok ? '' : 'bg-rose-500/[0.04]'}>
              <Td className="w-14 font-semibold text-slate-400">{x.n}</Td>
              <Td className={`font-medium ${x.ok ? 'text-emerald-300' : x.value ? 'text-rose-300' : 'text-slate-600 italic'}`}>
                {x.value || 'javob yo‘q'}
              </Td>
              <Td className="text-slate-200">{x.accepted.join(' / ')}</Td>
              <Td className="w-12">{x.ok ? <CheckIcon className="text-emerald-400" /> : <XIcon className="text-rose-400" />}</Td>
            </tr>
          ))}
        </Table>
      </section>
    </div>
  )
}
