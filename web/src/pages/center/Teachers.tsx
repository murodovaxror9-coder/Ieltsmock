import { useState } from 'react'
import { PlusIcon } from '../../components/Icons'
import { Badge, Button, ErrorBox, Field, FullSpinner, Input, Modal, PageHeader, Table, Td, errText, useApi, useConfirm, useToast } from '../../components/ui'
import { api } from '../../lib/api'
import type { TeacherItem } from './CenterGroups'

export default function Teachers() {
  const { data, error, loading, reload } = useApi<TeacherItem[]>('/center/teachers')
  const toast = useToast()
  const { confirm, dialog } = useConfirm()
  const [open, setOpen] = useState(false)
  const [phone, setPhone] = useState('')
  const [busy, setBusy] = useState(false)

  const add = async () => {
    setBusy(true)
    try {
      await api('/center/teachers', 'POST', { phone })
      toast('O‘qituvchi qo‘shildi')
      setOpen(false)
      setPhone('')
      await reload()
    } catch (e) {
      toast(errText(e), 'err')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      {dialog}
      <PageHeader
        title="O‘qituvchilar"
        subtitle="O‘qituvchi faqat o‘ziga biriktirilgan guruhlarni ko‘radi va boshqaradi"
        actions={
          <Button onClick={() => setOpen(true)}>
            <PlusIcon width={16} height={16} /> O‘qituvchi qo‘shish
          </Button>
        }
      />
      <ErrorBox error={error} onRetry={reload} />
      {loading ? (
        <FullSpinner />
      ) : (
        <Table head={['Ism', 'Telefon', 'Rol', 'Guruhlar', '']} empty={!data?.length}>
          {data?.map((t) => (
            <tr key={t.id}>
              <Td>
                <div className="font-medium text-white">{t.name}</div>
                {t.username && <div className="text-xs text-slate-500">@{t.username}</div>}
              </Td>
              <Td className="text-slate-400">{t.phone ? `+${t.phone}` : '—'}</Td>
              <Td>{t.role === 'CENTER_ADMIN' ? <Badge tone="indigo">Markaz admini</Badge> : <Badge>O‘qituvchi</Badge>}</Td>
              <Td className="text-slate-300">{t.groups}</Td>
              <Td className="text-right">
                {t.role === 'TEACHER' && (
                  <button
                    className="text-xs text-slate-500 hover:text-rose-300"
                    onClick={async () => {
                      if (!(await confirm(`${t.name} markazdan chiqarilsinmi? Uning guruhlari sizga o‘tadi.`))) return
                      try {
                        await api(`/center/teachers/${t.id}`, 'DELETE')
                        await reload()
                      } catch (e) {
                        toast(errText(e), 'err')
                      }
                    }}
                  >
                    Chiqarish
                  </button>
                )}
              </Td>
            </tr>
          ))}
        </Table>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="O‘qituvchi qo‘shish">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            void add()
          }}
        >
          <p className="text-sm text-slate-400">O‘qituvchi avval Telegram botda telefon raqami bilan ro‘yxatdan o‘tgan bo‘lishi kerak.</p>
          <Field label="Telefon raqami">
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="998 90 123 45 67" inputMode="tel" required autoFocus />
          </Field>
          <Button type="submit" loading={busy} className="w-full">
            Qo‘shish
          </Button>
        </form>
      </Modal>
    </div>
  )
}
