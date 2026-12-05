import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PlusIcon, UsersIcon } from '../../components/Icons'
import { Badge, Button, Card, Empty, ErrorBox, Field, FullSpinner, Input, Modal, PageHeader, Select, errText, useApi, useToast } from '../../components/ui'
import { api } from '../../lib/api'
import { useAuth } from '../../lib/auth'

export interface GroupItem {
  id: number
  name: string
  level: string | null
  inviteCode: string
  teacherId: number | null
  teacherName: string | null
  members: number
  assignments: number
  createdAt: string
}

export interface TeacherItem {
  id: number
  name: string
  username: string | null
  phone: string | null
  role: string
  groups: number
}

export function GroupForm({
  initial,
  onDone,
}: {
  initial?: { id: number; name: string; level: string | null; teacherId: number | null }
  onDone: (id: number) => void
}) {
  const { user } = useAuth()
  const toast = useToast()
  const isOwner = user?.role === 'CENTER_ADMIN'
  const teachers = useApi<TeacherItem[]>(isOwner ? '/center/teachers' : null)
  const [name, setName] = useState(initial?.name ?? '')
  const [level, setLevel] = useState(initial?.level ?? '')
  const [teacherId, setTeacherId] = useState<string>(initial?.teacherId ? String(initial.teacherId) : '')
  const [busy, setBusy] = useState(false)

  const save = async () => {
    setBusy(true)
    try {
      const body = { name, level: level || null, ...(isOwner ? { teacherId: teacherId ? Number(teacherId) : null } : {}) }
      if (initial) {
        await api(`/center/groups/${initial.id}`, 'PATCH', body)
        onDone(initial.id)
      } else {
        const r = await api<{ id: number }>('/center/groups', 'POST', body)
        onDone(r.id)
      }
    } catch (e) {
      toast(errText(e), 'err')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        void save()
      }}
    >
      <Field label="Guruh nomi">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Masalan: IELTS 7+ kechki" required autoFocus />
      </Field>
      <Field label="Daraja (ixtiyoriy)">
        <Input value={level} onChange={(e) => setLevel(e.target.value)} placeholder="B2, Intermediate, 6.0+ …" />
      </Field>
      {isOwner && (
        <Field label="O‘qituvchi">
          <Select value={teacherId} onChange={(e) => setTeacherId(e.target.value)}>
            <option value="">— Biriktirilmagan (faqat markaz admini) —</option>
            {teachers.data?.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} {t.role === 'CENTER_ADMIN' ? '(admin)' : ''}
              </option>
            ))}
          </Select>
        </Field>
      )}
      <Button type="submit" loading={busy} className="w-full">
        {initial ? 'Saqlash' : 'Guruh yaratish'}
      </Button>
    </form>
  )
}

export default function CenterGroups() {
  const { data, error, loading, reload } = useApi<GroupItem[]>('/center/groups')
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <div>
      <PageHeader
        title="Guruhlar"
        subtitle="Talabalar guruh kodi yoki bot havolasi orqali qo‘shiladi"
        actions={
          <Button onClick={() => setOpen(true)}>
            <PlusIcon width={16} height={16} /> Yangi guruh
          </Button>
        }
      />
      <ErrorBox error={error} onRetry={reload} />
      {loading ? (
        <FullSpinner />
      ) : !data?.length ? (
        <Empty
          title="Hali guruh yo‘q"
          text="Birinchi guruhni yarating va kodini talabalarga yuboring."
          action={<Button onClick={() => setOpen(true)}>Guruh yaratish</Button>}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map((g) => (
            <Link key={g.id} to={`/center/groups/${g.id}`}>
              <Card className="h-full p-5 transition hover:border-ink-500">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-lg font-semibold text-white">{g.name}</div>
                    <div className="mt-0.5 text-sm text-slate-500">{g.teacherName ?? 'O‘qituvchi biriktirilmagan'}</div>
                  </div>
                  {g.level && <Badge tone="indigo">{g.level}</Badge>}
                </div>
                <div className="mt-5 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <UsersIcon width={15} height={15} /> {g.members} talaba · {g.assignments} topshiriq
                  </span>
                  <span className="rounded-md bg-ink-800 px-2 py-0.5 font-mono text-xs tracking-wider text-cyan-300">{g.inviteCode}</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Yangi guruh">
        <GroupForm onDone={(id) => navigate(`/center/groups/${id}`)} />
      </Modal>
    </div>
  )
}
