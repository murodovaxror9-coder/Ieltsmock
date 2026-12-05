import { useEffect, useState } from 'react'
import type { Role, User } from '@shared/types'
import { Badge, Button, ErrorBox, Field, FullSpinner, Input, Modal, PageHeader, Select, Table, Td, Toggle, errText, useApi, useToast } from '../../components/ui'
import { api } from '../../lib/api'
import { ROLE_LABEL, useAuth } from '../../lib/auth'
import { fmtDate, fullName } from '../../lib/format'

type AdminUser = User & { centerName: string | null; attempts: number }
interface Page {
  total: number
  page: number
  pages: number
  items: AdminUser[]
}

const ROLE_TONE: Record<Role, 'rose' | 'indigo' | 'cyan' | 'slate'> = { ADMIN: 'rose', CENTER_ADMIN: 'indigo', TEACHER: 'cyan', STUDENT: 'slate' }

export default function AdminUsers() {
  const [q, setQ] = useState('')
  const [debounced, setDebounced] = useState('')
  const [role, setRole] = useState('')
  const [page, setPage] = useState(1)
  const [edit, setEdit] = useState<AdminUser | null>(null)

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(q)
      setPage(1)
    }, 300)
    return () => clearTimeout(t)
  }, [q])

  const { data, error, loading, reload } = useApi<Page>(`/admin/users?q=${encodeURIComponent(debounced)}&role=${role}&page=${page}`)

  return (
    <div>
      <PageHeader title="Foydalanuvchilar" subtitle={data ? `Jami: ${data.total}` : undefined} />
      <div className="mb-4 flex flex-wrap gap-3">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ism, @username, telefon yoki Telegram ID" className="max-w-sm" />
        <Select
          value={role}
          onChange={(e) => {
            setRole(e.target.value)
            setPage(1)
          }}
          className="max-w-52"
        >
          <option value="">Barcha rollar</option>
          {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
            <option key={r} value={r}>
              {ROLE_LABEL[r]}
            </option>
          ))}
        </Select>
      </div>
      <ErrorBox error={error} onRetry={reload} />
      {loading && !data ? (
        <FullSpinner />
      ) : (
        <>
          <Table head={['Foydalanuvchi', 'Telefon', 'Rol', 'Markaz', 'Testlar', 'Premium', 'Ro‘yxatdan', '']} empty={!data?.items.length}>
            {data?.items.map((u) => (
              <tr key={u.id} className={u.blocked ? 'opacity-50' : 'hover:bg-ink-850'}>
                <Td>
                  <div className="font-medium text-white">
                    {fullName(u)} {u.blocked && <Badge tone="rose">bloklangan</Badge>}
                  </div>
                  <div className="text-xs text-slate-500">
                    {u.username ? `@${u.username} · ` : ''}ID {u.telegramId}
                  </div>
                </Td>
                <Td className="whitespace-nowrap text-slate-400">{u.phone ? `+${u.phone}` : '—'}</Td>
                <Td>
                  <Badge tone={ROLE_TONE[u.role]}>{ROLE_LABEL[u.role]}</Badge>
                </Td>
                <Td className="text-slate-400">{u.centerName ?? '—'}</Td>
                <Td className="text-slate-300">{u.attempts}</Td>
                <Td className="whitespace-nowrap text-slate-400">
                  {u.premiumUntil && new Date(u.premiumUntil) > new Date() ? <Badge tone="amber">{fmtDate(u.premiumUntil)} gacha</Badge> : '—'}
                </Td>
                <Td className="whitespace-nowrap text-slate-500">{fmtDate(u.createdAt)}</Td>
                <Td>
                  <Button variant="ghost" size="sm" onClick={() => setEdit(u)}>
                    Boshqarish
                  </Button>
                </Td>
              </tr>
            ))}
          </Table>
          {data && data.pages > 1 && (
            <div className="mt-4 flex items-center justify-end gap-2 text-sm text-slate-400">
              <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                ←
              </Button>
              {page} / {data.pages}
              <Button variant="secondary" size="sm" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>
                →
              </Button>
            </div>
          )}
        </>
      )}
      {edit && (
        <UserModal
          user={edit}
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

function UserModal({ user, onClose, onSaved }: { user: AdminUser; onClose: () => void; onSaved: () => void }) {
  const toast = useToast()
  const { user: me } = useAuth()
  const centers = useApi<{ id: number; name: string }[]>('/admin/centers')
  const [role, setRole] = useState<Role>(user.role)
  const [centerId, setCenterId] = useState(user.centerId ? String(user.centerId) : '')
  const [blocked, setBlocked] = useState(user.blocked)
  const [premiumDays, setPremiumDays] = useState<number | undefined>(undefined)
  const [busy, setBusy] = useState(false)
  const self = me?.id === user.id
  const needsCenter = role === 'TEACHER' || role === 'CENTER_ADMIN'

  const save = async () => {
    setBusy(true)
    try {
      await api(`/admin/users/${user.id}`, 'PATCH', {
        role,
        blocked,
        centerId: needsCenter ? Number(centerId) || null : null,
        ...(premiumDays !== undefined ? { premiumDays } : {}),
      })
      toast('Saqlandi')
      onSaved()
    } catch (e) {
      toast(errText(e), 'err')
    } finally {
      setBusy(false)
    }
  }

  const premiumActive = user.premiumUntil && new Date(user.premiumUntil) > new Date()

  return (
    <Modal open onClose={onClose} title={fullName(user)}>
      <div className="space-y-4">
        <Field label="Rol">
          <Select value={role} onChange={(e) => setRole(e.target.value as Role)} disabled={self}>
            {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
              <option key={r} value={r}>
                {ROLE_LABEL[r]}
              </option>
            ))}
          </Select>
        </Field>
        {needsCenter && (
          <Field label="O‘quv markazi">
            <Select value={centerId} onChange={(e) => setCenterId(e.target.value)}>
              <option value="">— Tanlang —</option>
              {centers.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
        )}
        <Field label="Premium" hint={premiumActive ? `Hozir: ${fmtDate(user.premiumUntil)} gacha` : 'Premium yo‘q'}>
          <div className="flex flex-wrap gap-2">
            {[30, 90, 365].map((d) => (
              <Button key={d} type="button" size="sm" variant={premiumDays === d ? 'primary' : 'secondary'} onClick={() => setPremiumDays(d)}>
                +{d} kun
              </Button>
            ))}
            {premiumActive && (
              <Button type="button" size="sm" variant={premiumDays === 0 ? 'danger' : 'ghost'} onClick={() => setPremiumDays(0)}>
                Bekor qilish
              </Button>
            )}
          </div>
        </Field>
        {!self && <Toggle checked={blocked} onChange={setBlocked} label="Bloklangan (saytga kira olmaydi)" />}
        <Button onClick={() => void save()} loading={busy} className="w-full" disabled={needsCenter && !centerId}>
          Saqlash
        </Button>
      </div>
    </Modal>
  )
}
