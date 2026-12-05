import { useState } from 'react'
import { Button, Card, ErrorBox, Field, FullSpinner, PageHeader, Select, Stat, errText, useApi, useToast } from '../../components/ui'
import { api } from '../../lib/api'

interface Stats {
  users: number
  usersToday: number
  students: number
  premium: number
  centers: number
  activeCenters: number
  tests: number
  attempts: number
  attemptsToday: number
  chart: { date: string; attempts: number; signups: number }[]
}

function Chart({ data }: { data: Stats['chart'] }) {
  const max = Math.max(1, ...data.map((d) => Math.max(d.attempts, d.signups)))
  return (
    <Card className="p-6">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold text-white">Oxirgi 14 kun</h2>
        <div className="flex gap-4 text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-cyan-400" /> Testlar
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-indigo-400" /> Yangi foydalanuvchilar
          </span>
        </div>
      </div>
      <div className="mt-5 flex h-48 items-end gap-1.5 sm:gap-2.5">
        {data.map((d) => (
          <div key={d.date} className="group flex h-full flex-1 flex-col justify-end">
            <div className="flex h-full items-end justify-center gap-0.5">
              <div className="w-1/2 max-w-4 rounded-t bg-cyan-400 transition group-hover:bg-cyan-300" style={{ height: `${(d.attempts / max) * 100}%` }} title={`${d.attempts} test`} />
              <div className="w-1/2 max-w-4 rounded-t bg-indigo-400 transition group-hover:bg-indigo-300" style={{ height: `${(d.signups / max) * 100}%` }} title={`${d.signups} foydalanuvchi`} />
            </div>
            <div className="mt-2 text-center text-[10px] text-slate-500">{d.date.slice(8)}</div>
          </div>
        ))}
      </div>
    </Card>
  )
}

function Broadcast() {
  const toast = useToast()
  const [text, setText] = useState('')
  const [target, setTarget] = useState('all')
  const [busy, setBusy] = useState(false)
  return (
    <Card className="p-6">
      <h2 className="font-semibold text-white">Telegram orqali xabar yuborish</h2>
      <p className="mt-1 text-sm text-slate-400">Xabar bot orqali yuboriladi (soniyasiga ~20 ta). Yangi test, aksiya yoki e’lonlar uchun.</p>
      <form
        className="mt-4 space-y-4"
        onSubmit={async (e) => {
          e.preventDefault()
          setBusy(true)
          try {
            const r = await api<{ queued: number }>('/admin/broadcast', 'POST', { text, target })
            toast(`${r.queued} ta foydalanuvchiga yuborilmoqda`)
            setText('')
          } catch (err) {
            toast(errText(err), 'err')
          } finally {
            setBusy(false)
          }
        }}
      >
        <Field label="Kimga">
          <Select value={target} onChange={(e) => setTarget(e.target.value)}>
            <option value="all">Barcha foydalanuvchilar</option>
            <option value="students">Faqat talabalar</option>
            <option value="staff">Markaz adminlari va o‘qituvchilar</option>
          </Select>
        </Field>
        <Field label="Xabar matni">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={5}
            maxLength={3500}
            required
            placeholder="🎉 Yangi IELTS mock test qo‘shildi!"
            className="w-full rounded-xl border border-ink-600 bg-ink-950 px-3.5 py-2.5 text-[15px] text-white outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
          />
        </Field>
        <Button type="submit" loading={busy} disabled={!text.trim()}>
          Yuborish
        </Button>
      </form>
    </Card>
  )
}

export default function AdminDashboard({ broadcastOnly }: { broadcastOnly?: boolean }) {
  const { data: s, error, loading, reload } = useApi<Stats>(broadcastOnly ? null : '/admin/stats')
  if (broadcastOnly) {
    return (
      <div>
        <PageHeader title="Xabar yuborish" />
        <div className="max-w-2xl">
          <Broadcast />
        </div>
      </div>
    )
  }
  if (loading) return <FullSpinner />
  if (error || !s) return <ErrorBox error={error} onRetry={reload} />
  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Platforma bo‘yicha umumiy ko‘rsatkichlar" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Foydalanuvchilar" value={s.users} hint={`+${s.usersToday} bugun`} />
        <Stat label="Topshirilgan testlar" value={s.attempts} hint={`+${s.attemptsToday} bugun`} />
        <Stat label="O‘quv markazlari" value={s.centers} hint={`${s.activeCenters} ta faol`} />
        <Stat label="Testlar bazasi" value={s.tests} hint={`${s.premium} ta premium foydalanuvchi`} />
      </div>
      <div className="mt-6">
        <Chart data={s.chart} />
      </div>
    </div>
  )
}
