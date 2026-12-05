import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { AttemptSummary, TestMeta } from '@shared/types'
import { BookIcon, ClockIcon, LockIcon, UsersIcon } from '../../components/Icons'
import { Badge, Card, ErrorBox, ExamBadge, FullSpinner, Stat, useApi } from '../../components/ui'
import { useAuth } from '../../lib/auth'
import { fmtDateTime, gradeTone } from '../../lib/format'

export interface MyAssignment {
  id: number
  testId: string
  testTitle: string
  exam: string
  durationMin: number
  questionCount: number
  groupName: string
  dueAt: string | null
  overdue: boolean
  createdAt: string
  doneAttemptId: string | null
  doneGrade: string | null
}

export default function StudentHome() {
  const { user } = useAuth()
  const tests = useApi<TestMeta[]>('/tests')
  const assignments = useApi<MyAssignment[]>('/me/assignments')
  const attempts = useApi<AttemptSummary[]>('/me/attempts')
  const [filter, setFilter] = useState<'ALL' | 'IELTS' | 'CEFR'>('ALL')

  const list = attempts.data ?? []
  const bestIelts = list.filter((a) => a.exam === 'IELTS').reduce<number | null>((m, a) => Math.max(m ?? 0, Number(a.grade)), null)
  const bestCefr = list
    .filter((a) => a.exam === 'CEFR')
    .reduce<AttemptSummary | null>((m, a) => (!m || (a.scaled ?? 0) > (m.scaled ?? 0) ? a : m), null)

  const pending = (assignments.data ?? []).filter((a) => !a.doneAttemptId)
  const shown = (tests.data ?? []).filter((t) => filter === 'ALL' || t.exam === filter)

  return (
    <div>
      <h1 className="text-2xl font-bold text-white">Salom, {user?.firstName}! 👋</h1>
      <p className="mt-1 text-sm text-slate-400">Bugun qaysi testni ishlaymiz?</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Ishlangan testlar" value={list.length} />
        <Stat label="Eng yaxshi IELTS band" value={bestIelts !== null ? bestIelts.toFixed(1) : '—'} />
        <Stat label="Eng yaxshi CEFR" value={bestCefr ? bestCefr.grade : '—'} hint={bestCefr ? `${bestCefr.scaled}/75 ball` : undefined} />
      </div>

      {/* ── Topshiriqlar ── */}
      {(assignments.data?.length ?? 0) > 0 && (
        <section className="mt-10">
          <div className="mb-4 flex items-center gap-2">
            <h2 className="text-lg font-bold text-white">Topshiriqlar</h2>
            {pending.length > 0 && <Badge tone="amber">{pending.length} ta bajarilmagan</Badge>}
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {assignments.data!.slice(0, 6).map((a) => (
              <Card key={a.id} className="flex items-center gap-4 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <ExamBadge exam={a.exam} />
                    <span className="truncate text-xs text-slate-500">{a.groupName}</span>
                  </div>
                  <div className="mt-1 truncate font-semibold text-white">{a.testTitle}</div>
                  <div className={`mt-0.5 text-xs ${a.overdue ? 'text-rose-300' : 'text-slate-500'}`}>
                    {a.dueAt ? `Muddat: ${fmtDateTime(a.dueAt)}` : 'Muddatsiz'}
                    {a.overdue && ' · muddati o‘tgan'}
                  </div>
                </div>
                {a.doneAttemptId ? (
                  <Link to={`/app/result/${a.doneAttemptId}`} className="shrink-0 text-center">
                    <div className={`text-xl font-black ${gradeTone(a.exam, a.doneGrade)}`}>{a.doneGrade}</div>
                    <div className="text-[11px] text-emerald-400">Bajarildi</div>
                  </Link>
                ) : (
                  <Link
                    to={`/app/test/${a.testId}?a=${a.id}`}
                    className="shrink-0 rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-ink-950 hover:bg-cyan-300"
                  >
                    Boshlash
                  </Link>
                )}
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* ── Testlar ── */}
      <section className="mt-10">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-lg font-bold text-white">Mock testlar</h2>
          <div className="flex rounded-xl bg-ink-900 p-1 text-sm font-medium">
            {(['ALL', 'IELTS', 'CEFR'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-lg px-4 py-1.5 transition ${filter === f ? 'bg-ink-700 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                {f === 'ALL' ? 'Hammasi' : f}
              </button>
            ))}
          </div>
        </div>

        {!user?.fullAccess && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 px-5 py-4">
            <div className="flex items-center gap-3 text-sm text-indigo-100">
              <UsersIcon className="shrink-0 text-indigo-300" />
              Barcha testlarni ochish uchun o‘quv markazingiz guruhiga qo‘shiling.
            </div>
            <Link to="/app/groups" className="rounded-lg bg-indigo-400/20 px-3 py-1.5 text-sm font-semibold text-indigo-100 hover:bg-indigo-400/30">
              Guruh kodini kiritish
            </Link>
          </div>
        )}

        <ErrorBox error={tests.error} onRetry={tests.reload} />
        {tests.loading ? (
          <FullSpinner />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {shown.map((t) => (
              <Card key={t.id} className="group flex flex-col p-6 transition hover:border-ink-500">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <ExamBadge exam={t.exam} />
                    {t.isFree ? <Badge tone="cyan">Bepul</Badge> : <Badge tone="indigo">Premium</Badge>}
                  </div>
                  {t.best && (
                    <span className="text-xs text-slate-500">
                      Eng yaxshi: <b className={gradeTone(t.exam, t.best)}>{t.best}</b>
                    </span>
                  )}
                </div>
                <h3 className="mt-4 text-lg font-bold text-white">{t.title}</h3>
                <p className="mt-1.5 flex-1 text-sm text-slate-400">{t.description}</p>
                <div className="mt-5 flex items-center justify-between gap-3">
                  <div className="flex gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <ClockIcon width={14} height={14} /> {t.durationMin} daq
                    </span>
                    <span className="flex items-center gap-1">
                      <BookIcon width={14} height={14} /> {t.questionCount} savol
                    </span>
                    {(t.attemptsCount ?? 0) > 0 && <span>{t.attemptsCount} marta</span>}
                  </div>
                  {t.locked ? (
                    <span className="flex items-center gap-1.5 rounded-xl bg-ink-800 px-4 py-2 text-sm font-medium text-slate-500">
                      <LockIcon width={14} height={14} /> Yopiq
                    </span>
                  ) : (
                    <Link
                      to={`/app/test/${t.id}`}
                      className="rounded-xl bg-ink-700 px-4 py-2 text-sm font-semibold text-white transition group-hover:bg-cyan-400 group-hover:text-ink-950"
                    >
                      Boshlash
                    </Link>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
