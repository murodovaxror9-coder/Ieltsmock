import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import type { TestMeta } from '@shared/types'
import { ArrowLeft, EditIcon, PlusIcon, TelegramIcon, TrashIcon } from '../../components/Icons'
import {
  Badge,
  Button,
  Card,
  CopyButton,
  Empty,
  ErrorBox,
  ExamBadge,
  Field,
  FullSpinner,
  Input,
  Modal,
  Select,
  Table,
  Td,
  errText,
  useApi,
  useConfirm,
  useToast,
} from '../../components/ui'
import { api } from '../../lib/api'
import { fmtDate, fmtDateTime, localInputToIso } from '../../lib/format'
import { GroupForm } from './CenterGroups'

interface GroupFull {
  id: number
  name: string
  level: string | null
  inviteCode: string
  inviteLink: string | null
  teacherId: number | null
  teacherName: string | null
  members: { id: number; name: string; username: string | null; phone: string | null; joinedAt: string; attempts: number; lastGrade: string | null; lastActivity: string | null }[]
  assignments: { id: number; testId: string; testTitle: string; exam: string; dueAt: string | null; createdAt: string; done: number; total: number }[]
}

export default function GroupDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { confirm, dialog } = useConfirm()
  const { data: g, error, loading, reload } = useApi<GroupFull>(`/center/groups/${id}`)
  const [assignOpen, setAssignOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)

  if (loading) return <FullSpinner />
  if (error || !g) return <ErrorBox error={error} onRetry={reload} />

  const act = async (fn: () => Promise<unknown>, ok?: string) => {
    try {
      await fn()
      if (ok) toast(ok)
      await reload()
    } catch (e) {
      toast(errText(e), 'err')
    }
  }

  return (
    <div>
      {dialog}
      <Link to="/center/groups" className="mb-5 inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
        <ArrowLeft width={15} height={15} /> Guruhlar
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-white">{g.name}</h1>
            {g.level && <Badge tone="indigo">{g.level}</Badge>}
          </div>
          <p className="mt-1 text-sm text-slate-400">{g.teacherName ? `O‘qituvchi: ${g.teacherName}` : 'O‘qituvchi biriktirilmagan'}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setEditOpen(true)}>
            <EditIcon width={15} height={15} /> Tahrirlash
          </Button>
          <Button
            variant="danger"
            onClick={async () => {
              if (await confirm(`«${g.name}» guruhi va uning barcha topshiriqlari o‘chiriladi. Natijalar talabalarda qoladi.`)) {
                await act(() => api(`/center/groups/${g.id}`, 'DELETE'))
                navigate('/center/groups')
              }
            }}
          >
            <TrashIcon width={15} height={15} />
          </Button>
        </div>
      </div>

      {/* ── Taklif ── */}
      <Card className="mb-8 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-white">Talabalarni taklif qilish</div>
            <p className="mt-0.5 text-sm text-slate-400">Kodni yoki havolani talabalarga yuboring. Ular saytda «Guruhlarim» yoki botda kod yozib qo‘shiladi.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-ink-950 px-4 py-2 font-mono text-xl font-bold tracking-[0.25em] text-cyan-300">{g.inviteCode}</span>
            <CopyButton text={g.inviteCode} label="Kodni nusxalash" />
            {g.inviteLink && <CopyButton text={g.inviteLink} label="Bot havolasi" />}
            <Button
              variant="ghost"
              size="sm"
              onClick={async () => {
                if (await confirm('Yangi kod yaratilsa, eski kod ishlamay qoladi. Davom etasizmi?')) {
                  await act(() => api(`/center/groups/${g.id}/invite`, 'POST'), 'Yangi kod yaratildi')
                }
              }}
            >
              Yangilash
            </Button>
          </div>
        </div>
        {g.inviteLink && (
          <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
            <TelegramIcon width={13} height={13} className="text-sky-400" /> {g.inviteLink}
          </div>
        )}
      </Card>

      {/* ── Topshiriqlar ── */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">Topshiriqlar</h2>
        <Button size="sm" onClick={() => setAssignOpen(true)} disabled={g.members.length === 0} title={g.members.length === 0 ? 'Avval talabalar qo‘shilsin' : ''}>
          <PlusIcon width={14} height={14} /> Topshiriq berish
        </Button>
      </div>
      {g.assignments.length === 0 ? (
        <Empty title="Topshiriq yo‘q" text="Test tanlang va muddat belgilang — talabalarga Telegram orqali xabar boradi." />
      ) : (
        <div className="space-y-2.5">
          {g.assignments.map((a) => {
            const pct = a.total ? Math.round((a.done / a.total) * 100) : 0
            return (
              <Link key={a.id} to={`/center/assignments/${a.id}`}>
                <Card className="flex flex-wrap items-center gap-4 p-4 transition hover:border-ink-500">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <ExamBadge exam={a.exam} />
                      <span className="truncate font-medium text-white">{a.testTitle}</span>
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      Berilgan: {fmtDate(a.createdAt)} · {a.dueAt ? `Muddat: ${fmtDateTime(a.dueAt)}` : 'Muddatsiz'}
                    </div>
                  </div>
                  <div className="flex w-48 items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-700">
                      <div className="h-full rounded-full bg-emerald-400" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-sm font-semibold text-slate-300 tabular-nums">
                      {a.done}/{a.total}
                    </span>
                  </div>
                </Card>
              </Link>
            )
          })}
        </div>
      )}

      {/* ── Talabalar ── */}
      <h2 className="mt-10 mb-4 text-lg font-bold text-white">
        Talabalar <span className="text-slate-500">({g.members.length})</span>
      </h2>
      {g.members.length === 0 ? (
        <Empty title="Guruhda hali talaba yo‘q" text={`Talabalarga ${g.inviteCode} kodini yuboring.`} />
      ) : (
        <Table head={['Ism', 'Telefon', 'Testlar', 'Oxirgi natija', 'Faollik', '']}>
          {g.members.map((m) => (
            <tr key={m.id} className="hover:bg-ink-850">
              <Td>
                <Link to={`/center/students/${m.id}`} className="font-medium text-white hover:text-cyan-300">
                  {m.name}
                </Link>
                {m.username && <div className="text-xs text-slate-500">@{m.username}</div>}
              </Td>
              <Td className="whitespace-nowrap text-slate-400">{m.phone ? `+${m.phone}` : '—'}</Td>
              <Td className="text-slate-300">{m.attempts}</Td>
              <Td className="font-bold text-cyan-300">{m.lastGrade ?? '—'}</Td>
              <Td className="whitespace-nowrap text-slate-400">{m.lastActivity ? fmtDate(m.lastActivity) : '—'}</Td>
              <Td className="text-right">
                <button
                  className="text-xs text-slate-500 hover:text-rose-300"
                  onClick={async () => {
                    if (await confirm(`${m.name} guruhdan chiqarilsinmi?`)) await act(() => api(`/center/groups/${g.id}/members/${m.id}`, 'DELETE'))
                  }}
                >
                  Chiqarish
                </button>
              </Td>
            </tr>
          ))}
        </Table>
      )}

      <Modal open={assignOpen} onClose={() => setAssignOpen(false)} title="Topshiriq berish">
        <AssignForm
          groupId={g.id}
          onDone={(n) => {
            setAssignOpen(false)
            toast(`Topshiriq berildi. ${n} ta talabaga Telegram xabar yuborildi.`)
            void reload()
          }}
        />
      </Modal>
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Guruhni tahrirlash">
        <GroupForm
          initial={g}
          onDone={() => {
            setEditOpen(false)
            void reload()
          }}
        />
      </Modal>
    </div>
  )
}

function AssignForm({ groupId, onDone }: { groupId: number; onDone: (notified: number) => void }) {
  const tests = useApi<TestMeta[]>('/center/tests')
  const toast = useToast()
  const [testId, setTestId] = useState('')
  const [due, setDue] = useState('')
  const [busy, setBusy] = useState(false)

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault()
        if (!testId) return
        setBusy(true)
        try {
          const r = await api<{ notified: number }>('/center/assignments', 'POST', { groupId, testId, dueAt: localInputToIso(due) })
          onDone(r.notified)
        } catch (err) {
          toast(errText(err), 'err')
        } finally {
          setBusy(false)
        }
      }}
    >
      <Field label="Test">
        <Select value={testId} onChange={(e) => setTestId(e.target.value)} required>
          <option value="">— Testni tanlang —</option>
          {tests.data?.map((t) => (
            <option key={t.id} value={t.id}>
              [{t.exam}] {t.title} · {t.questionCount} savol
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Muddat (ixtiyoriy)" hint="Muddatdan keyin ham bajarish mumkin, lekin «kechikkan» deb belgilanadi">
        <Input type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} />
      </Field>
      <Button type="submit" loading={busy} className="w-full">
        Topshiriq berish va xabar yuborish
      </Button>
    </form>
  )
}
