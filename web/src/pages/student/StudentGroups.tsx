import { useState } from 'react'
import { Button, Card, Empty, ErrorBox, FullSpinner, Input, PageHeader, errText, useApi, useConfirm, useToast } from '../../components/ui'
import { api } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { fmtDate } from '../../lib/format'

interface MyGroup {
  id: number
  name: string
  level: string | null
  centerName: string
  teacher: string | null
  joinedAt: string
}

export default function StudentGroups() {
  const { data, error, loading, reload } = useApi<MyGroup[]>('/me/groups')
  const { refresh } = useAuth()
  const toast = useToast()
  const { confirm, dialog } = useConfirm()
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)

  const join = async () => {
    if (!code.trim()) return
    setBusy(true)
    try {
      const r = await api<{ groupName: string; centerName: string }>('/me/join', 'POST', { code })
      toast(`«${r.groupName}» (${r.centerName}) guruhiga qo‘shildingiz!`)
      setCode('')
      await Promise.all([reload(), refresh()])
    } catch (e) {
      toast(errText(e), 'err')
    } finally {
      setBusy(false)
    }
  }

  const leave = async (g: MyGroup) => {
    if (!(await confirm(`«${g.name}» guruhidan chiqasizmi?`))) return
    try {
      await api(`/me/groups/${g.id}`, 'DELETE')
      await Promise.all([reload(), refresh()])
    } catch (e) {
      toast(errText(e), 'err')
    }
  }

  return (
    <div>
      {dialog}
      <PageHeader title="Guruhlarim" subtitle="O‘quv markazingiz guruhiga qo‘shiling — barcha testlar va topshiriqlar ochiladi" />

      <Card className="mb-8 p-6">
        <h2 className="font-semibold text-white">Guruhga qo‘shilish</h2>
        <p className="mt-1 text-sm text-slate-400">Kodni o‘qituvchingizdan oling (masalan: K7QH2M). Botda ham /join KOD yozish mumkin.</p>
        <form
          className="mt-4 flex max-w-md gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            void join()
          }}
        >
          <Input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="GURUH KODI"
            maxLength={12}
            className="font-mono tracking-[0.25em] uppercase"
          />
          <Button type="submit" loading={busy}>
            Qo‘shilish
          </Button>
        </form>
      </Card>

      <ErrorBox error={error} onRetry={reload} />
      {loading ? (
        <FullSpinner />
      ) : !data?.length ? (
        <Empty title="Siz hali hech qaysi guruhda emassiz" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((g) => (
            <Card key={g.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-500">{g.centerName}</div>
                  <div className="mt-0.5 text-lg font-semibold text-white">{g.name}</div>
                  <div className="mt-1 text-sm text-slate-400">
                    {g.level && <>Daraja: {g.level} · </>}
                    {g.teacher ? `O‘qituvchi: ${g.teacher}` : 'O‘qituvchi biriktirilmagan'}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">Qo‘shilgan: {fmtDate(g.joinedAt)}</div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => void leave(g)}>
                  Chiqish
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
