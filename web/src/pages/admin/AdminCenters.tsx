import { useState } from 'react'
import { EditIcon, PlusIcon, TrashIcon } from '../../components/Icons'
import {
  Badge,
  Button,
  ErrorBox,
  Field,
  FullSpinner,
  Input,
  Modal,
  PageHeader,
  Select,
  Table,
  Td,
  Toggle,
  errText,
  useApi,
  useConfirm,
  useToast,
} from '../../components/ui'
import { api } from '../../lib/api'
import { fmtDate } from '../../lib/format'

interface CenterItem {
  id: number
  name: string
  phone: string | null
  plan: string
  seats: number
  usedSeats: number
  expiresAt: string | null
  active: boolean
  status: 'active' | 'expired' | 'disabled'
  owners: { id: number; name: string; phone: string | null }[]
  teachers: number
  groups: number
  createdAt: string
}

const STATUS = {
  active: <Badge tone="emerald">Faol</Badge>,
  expired: <Badge tone="amber">Muddati o‘tgan</Badge>,
  disabled: <Badge tone="rose">O‘chirilgan</Badge>,
}

export default function AdminCenters() {
  const { data, error, loading, reload } = useApi<CenterItem[]>('/admin/centers')
  const toast = useToast()
  const { confirm, dialog } = useConfirm()
  const [edit, setEdit] = useState<CenterItem | 'new' | null>(null)

  return (
    <div>
      {dialog}
      <PageHeader
        title="O‘quv markazlari"
        subtitle="Obuna, o‘rinlar soni va markaz egasini boshqarish"
        actions={
          <Button onClick={() => setEdit('new')}>
            <PlusIcon width={16} height={16} /> Markaz qo‘shish
          </Button>
        }
      />
      <ErrorBox error={error} onRetry={reload} />
      {loading ? (
        <FullSpinner />
      ) : (
        <Table head={['Markaz', 'Egasi', 'Tarif', 'O‘rinlar', 'Guruh / o‘qituvchi', 'Obuna', 'Holat', '']} empty={!data?.length}>
          {data?.map((c) => (
            <tr key={c.id} className="hover:bg-ink-850">
              <Td>
                <div className="font-medium text-white">{c.name}</div>
                {c.phone && <div className="text-xs text-slate-500">{c.phone}</div>}
              </Td>
              <Td className="text-slate-300">
                {c.owners.length ? c.owners.map((o) => <div key={o.id}>{o.name}</div>) : <span className="text-slate-600">—</span>}
              </Td>
              <Td>
                <Badge tone="indigo">{c.plan}</Badge>
              </Td>
              <Td className="text-slate-300 tabular-nums">
                {c.usedSeats} / {c.seats}
              </Td>
              <Td className="text-slate-400">
                {c.groups} / {c.teachers}
              </Td>
              <Td className="whitespace-nowrap text-slate-400">{c.expiresAt ? fmtDate(c.expiresAt) : 'Cheksiz'}</Td>
              <Td>{STATUS[c.status]}</Td>
              <Td className="whitespace-nowrap">
                <button onClick={() => setEdit(c)} className="rounded-lg p-1.5 text-slate-400 hover:bg-ink-800 hover:text-white">
                  <EditIcon width={16} height={16} />
                </button>
                <button
                  onClick={async () => {
                    if (!(await confirm(`«${c.name}» markazi, uning guruhlari va topshiriqlari o‘chiriladi. Xodimlar talaba roliga qaytadi.`))) return
                    try {
                      await api(`/admin/centers/${c.id}`, 'DELETE')
                      await reload()
                    } catch (e) {
                      toast(errText(e), 'err')
                    }
                  }}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-ink-800 hover:text-rose-300"
                >
                  <TrashIcon width={16} height={16} />
                </button>
              </Td>
            </tr>
          ))}
        </Table>
      )}
      {edit && (
        <CenterModal
          center={edit === 'new' ? null : edit}
          onClose={() => setEdit(null)}
          onSaved={() => {
            setEdit(null)
            void reload()
          }}
        />
      )}
    </div>
  )
}

function CenterModal({ center, onClose, onSaved }: { center: CenterItem | null; onClose: () => void; onSaved: () => void }) {
  const toast = useToast()
  const [name, setName] = useState(center?.name ?? '')
  const [phone, setPhone] = useState(center?.phone ?? '')
  const [plan, setPlan] = useState(center?.plan ?? 'BASIC')
  const [seats, setSeats] = useState(String(center?.seats ?? 50))
  const [expires, setExpires] = useState(center?.expiresAt ? center.expiresAt.slice(0, 10) : '')
  const [active, setActive] = useState(center?.active ?? true)
  const [ownerPhone, setOwnerPhone] = useState('')
  const [busy, setBusy] = useState(false)

  const extend = (days: number) => {
    const base = expires && new Date(expires) > new Date() ? new Date(expires) : new Date()
    base.setDate(base.getDate() + days)
    setExpires(base.toISOString().slice(0, 10))
  }

  const save = async () => {
    setBusy(true)
    try {
      const body = {
        name,
        phone: phone || null,
        plan,
        seats: Number(seats),
        expiresAt: expires ? new Date(`${expires}T23:59:59+05:00`).toISOString() : null,
        active,
        ...(ownerPhone.trim() ? { ownerPhone: ownerPhone.trim() } : {}),
      }
      if (center) await api(`/admin/centers/${center.id}`, 'PATCH', body)
      else await api('/admin/centers', 'POST', body)
      toast('Saqlandi')
      onSaved()
    } catch (e) {
      toast(errText(e), 'err')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={center ? center.name : 'Yangi o‘quv markazi'}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          void save()
        }}
      >
        <Field label="Nomi">
          <Input value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Tarif">
            <Select value={plan} onChange={(e) => setPlan(e.target.value)}>
              <option>BASIC</option>
              <option>PRO</option>
              <option>ENTERPRISE</option>
            </Select>
          </Field>
          <Field label="O‘rinlar soni">
            <Input type="number" min={1} value={seats} onChange={(e) => setSeats(e.target.value)} required />
          </Field>
        </div>
        <Field label="Obuna tugash sanasi" hint="Bo‘sh qoldirilsa — muddatsiz">
          <div className="flex gap-2">
            <Input type="date" value={expires} onChange={(e) => setExpires(e.target.value)} />
            <Button type="button" variant="secondary" size="sm" onClick={() => extend(30)}>
              +30
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => extend(365)}>
              +365
            </Button>
          </div>
        </Field>
        <Field label="Markaz telefoni (ixtiyoriy)">
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
        </Field>
        <Field
          label={center ? 'Yangi markaz egasini qo‘shish (ixtiyoriy)' : 'Markaz egasining telefoni'}
          hint="Bu raqam bilan botda ro‘yxatdan o‘tgan foydalanuvchi «Markaz admini» bo‘ladi"
        >
          <Input value={ownerPhone} onChange={(e) => setOwnerPhone(e.target.value)} placeholder="998 90 123 45 67" inputMode="tel" />
        </Field>
        <Toggle checked={active} onChange={setActive} label="Faol" />
        <Button type="submit" loading={busy} className="w-full">
          Saqlash
        </Button>
      </form>
    </Modal>
  )
}
