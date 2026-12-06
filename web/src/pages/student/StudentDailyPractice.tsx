import { useState } from 'react'
import type { Answers, DailyPractice, DailyPracticeStatus } from '@shared/types'
import PassageView from '../../components/PassageView'
import QuestionGroupView from '../../components/QuestionGroupView'
import { Badge, Button, Card, ErrorBox, ExamBadge, FullSpinner, PageHeader, Toggle, errText, useApi, useToast } from '../../components/ui'
import { api } from '../../lib/api'

export default function StudentDailyPractice() {
  const { data, error, loading, reload, setData } = useApi<DailyPractice>('/me/daily-practice')
  const { data: status, reload: reloadStatus, setData: setStatus } = useApi<DailyPracticeStatus>('/me/daily-practice/status')
  const toast = useToast()
  const [answers, setAnswers] = useState<Answers>({})
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<{ correct: number; total: number; xpEarned: number } | null>(null)

  if (loading) return <FullSpinner />
  if (error) return <ErrorBox error={error} onRetry={reload} />
  if (!data) return null

  const current = { ...data, answers: { ...data.answers, ...answers } }
  const alreadyDone = data.completed

  const submit = async () => {
    setSubmitting(true)
    try {
      const r = await api<{ correct: number; total: number; xpEarned: number; streak: { current: number; longest: number } }>(
        '/me/daily-practice/submit',
        'POST',
        { answers: current.answers },
      )
      setResult(r)
      setData({ ...data, completed: true, correct: r.correct, total: r.total, xpEarned: r.xpEarned })
      void reloadStatus()
      toast(r.xpEarned > 0 ? `+${r.xpEarned} XP! 🔥` : 'Natija saqlandi')
    } catch (e) {
      toast(errText(e), 'err')
    } finally {
      setSubmitting(false)
    }
  }

  const toggleReminders = async (v: boolean) => {
    if (status) setStatus({ ...status, dailyPracticeReminders: v })
    try {
      await api('/me/settings', 'PATCH', { dailyPracticeReminders: v })
    } catch (e) {
      toast(errText(e), 'err')
    }
  }

  return (
    <div>
      <PageHeader title="Kunlik mashq" subtitle="Har kuni 5-10 ta savol — ko'nikmangizni saqlang" />

      {status && (
        <div className="mb-6 grid gap-4 sm:grid-cols-4">
          <Card className="p-4 text-center">
            <div className="text-2xl font-black text-amber-300">🔥 {status.streakCurrent}</div>
            <div className="text-xs text-slate-500">Joriy seriya</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-2xl font-black text-white">{status.streakLongest}</div>
            <div className="text-xs text-slate-500">Eng uzun seriya</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-2xl font-black text-cyan-300">{status.xp} XP</div>
            <div className="text-xs text-slate-500">Jami ball</div>
          </Card>
          <Card className="flex items-center justify-center p-4">
            <Toggle checked={status.dailyPracticeReminders} onChange={toggleReminders} label="Telegram orqali eslatma" />
          </Card>
        </div>
      )}

      {status && status.history.length > 0 && (
        <div className="mb-6 flex gap-1.5">
          {status.history.map((h) => (
            <div
              key={h.date}
              title={h.date}
              className={`h-6 w-6 rounded-md ${h.completed ? 'bg-emerald-400' : 'bg-ink-700'}`}
            />
          ))}
        </div>
      )}

      <Card className="p-6">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <ExamBadge exam={current.exam} />
          <span className="font-semibold text-white">{current.testTitle}</span>
          <span className="text-sm text-slate-500">— {current.partTitle}</span>
          {alreadyDone && <Badge tone="emerald">Bugun bajarildi</Badge>}
        </div>

        {current.passage && <PassageView passage={current.passage} testId={current.testId} />}

        <div className={current.passage ? 'mt-6' : ''}>
          {current.groups.map((g) => (
            <QuestionGroupView
              key={g.heading}
              group={g}
              answers={current.answers}
              flagged={[]}
              onFlag={() => {}}
              onAnswer={(n, v) => !alreadyDone && setAnswers((a) => ({ ...a, [n]: v }))}
            />
          ))}
        </div>

        {!alreadyDone ? (
          <Button onClick={() => void submit()} loading={submitting} className="mt-6">
            Tekshirish
          </Button>
        ) : (
          <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
            {result ? `${result.correct}/${result.total} to'g'ri · +${result.xpEarned} XP` : `${current.correct}/${current.total} to'g'ri bajarilgan`}
            — ertaga yangi mashq tayyor bo'ladi.
          </div>
        )}
      </Card>
    </div>
  )
}
