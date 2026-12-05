import { Link } from 'react-router-dom'
import type { AttemptSummary } from '@shared/types'
import { Badge, Card, Empty, ErrorBox, ExamBadge, FullSpinner, PageHeader, Stat, Table, Td, useApi } from '../../components/ui'
import { fmtDate, fmtDateTime, gradeTone } from '../../lib/format'

interface Overview {
  center: { id: number; name: string; plan: string; seats: number; usedSeats: number; expiresAt: string | null; active: boolean }
  stats: { groups: number; students: number; attemptsWeek: number; avgBand: number | null; teachers: number }
  recent: (AttemptSummary & { studentName: string; userId: number })[]
}

export default function CenterOverview() {
  const { data, error, loading, reload } = useApi<Overview>('/center/overview')
  if (loading) return <FullSpinner />
  if (error || !data) return <ErrorBox error={error} onRetry={reload} />
  const { center: c, stats: s } = data
  const seatPct = Math.min(100, Math.round((c.usedSeats / c.seats) * 100))

  return (
    <div>
      <PageHeader
        title={c.name}
        subtitle={
          <span className="flex flex-wrap items-center gap-2">
            <Badge tone="indigo">{c.plan}</Badge>
            {c.active ? <Badge tone="emerald">Faol</Badge> : <Badge tone="rose">Obuna faol emas</Badge>}
            {c.expiresAt && <span>Obuna: {fmtDate(c.expiresAt)} gacha</span>}
          </span>
        }
        actions={
          <Link to="/center/groups" className="rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-ink-950 hover:bg-cyan-300">
            Guruhlar
          </Link>
        }
      />

      {!c.active && (
        <div className="mb-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-5 py-4 text-sm text-rose-100">
          Markaz obunasi faol emas — talabalar pullik testlarni ocha olmaydi va yangi topshiriq berib bo‘lmaydi. Administrator bilan bog‘laning.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Talabalar" value={s.students} hint={`${s.groups} ta guruhda`} />
        <Stat label="Haftalik testlar" value={s.attemptsWeek} hint="oxirgi 7 kun" />
        <Stat label="O‘rtacha IELTS band" value={s.avgBand?.toFixed(1) ?? '—'} hint="oxirgi 30 kun" />
        <Card className="p-5">
          <div className="text-xs font-medium text-slate-500">O‘rinlar</div>
          <div className="mt-1.5 text-2xl font-bold text-white tabular-nums">
            {c.usedSeats}
            <span className="text-base font-medium text-slate-500"> / {c.seats}</span>
          </div>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-ink-700">
            <div className={`h-full rounded-full ${seatPct > 90 ? 'bg-amber-400' : 'bg-cyan-400'}`} style={{ width: `${seatPct}%` }} />
          </div>
        </Card>
      </div>

      <h2 className="mt-10 mb-4 text-lg font-bold text-white">So‘nggi natijalar</h2>
      {data.recent.length === 0 ? (
        <Empty title="Hali natijalar yo‘q" text="Guruh yarating, talabalarni qo‘shing va birinchi topshiriqni bering." />
      ) : (
        <Table head={['Talaba', 'Test', 'Natija', 'To‘g‘ri', 'Sana']}>
          {data.recent.map((a) => (
            <tr key={a.id} className="hover:bg-ink-850">
              <Td>
                <Link to={`/center/students/${a.userId}`} className="font-medium text-white hover:text-cyan-300">
                  {a.studentName}
                </Link>
              </Td>
              <Td>
                <div className="flex items-center gap-2">
                  <ExamBadge exam={a.exam} />
                  <span className="text-slate-300">{a.testTitle}</span>
                </div>
              </Td>
              <Td>
                <Link to={`/center/result/${a.id}`} className={`text-lg font-black hover:underline ${gradeTone(a.exam, a.grade)}`}>
                  {a.grade}
                </Link>
              </Td>
              <Td className="text-slate-400 tabular-nums">
                {a.correct}/{a.total}
              </Td>
              <Td className="whitespace-nowrap text-slate-400">{fmtDateTime(a.finishedAt)}</Td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  )
}
