import { Link } from 'react-router-dom'
import type { TestMeta } from '@shared/types'
import { EditIcon, PlusIcon, TrashIcon } from '../../components/Icons'
import { ErrorBox, ExamBadge, FullSpinner, PageHeader, Table, Td, Toggle, errText, useApi, useConfirm, useToast } from '../../components/ui'
import { api } from '../../lib/api'
import { fmtDate } from '../../lib/format'

type AdminTest = TestMeta & { updatedAt: string }

export default function AdminTests() {
  const { data, error, loading, reload, setData } = useApi<AdminTest[]>('/admin/tests')
  const toast = useToast()
  const { confirm, dialog } = useConfirm()

  const patch = async (t: AdminTest, body: Partial<Pick<TestMeta, 'isFree' | 'published' | 'archived'>>) => {
    setData((d) => d?.map((x) => (x.id === t.id ? { ...x, ...body } : x)) ?? null)
    try {
      await api(`/admin/tests/${t.id}`, 'PATCH', body)
    } catch (e) {
      toast(errText(e), 'err')
      void reload()
    }
  }

  return (
    <div>
      {dialog}
      <PageHeader
        title="Testlar"
        subtitle="Bepul testlar hammaga ochiq. Premium testlar — markaz a’zolari va premium foydalanuvchilarga."
        actions={
          <Link to="/admin/tests/new" className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-ink-950 hover:bg-cyan-300">
            <PlusIcon width={16} height={16} /> Yangi test
          </Link>
        }
      />
      <ErrorBox error={error} onRetry={reload} />
      {loading ? (
        <FullSpinner />
      ) : (
        <Table head={['Test', 'Savollar', 'Ishlangan', 'Bepul', 'Nashr qilingan', 'Yangilangan', '']} empty={!data?.length}>
          {data?.map((t) => (
            <tr key={t.id} className="hover:bg-ink-850">
              <Td>
                <div className="flex items-center gap-2">
                  <ExamBadge exam={t.exam} />
                  <Link to={`/admin/tests/${t.id}`} className="font-medium text-white hover:text-cyan-300">
                    {t.title}
                  </Link>
                </div>
                <div className="mt-0.5 font-mono text-xs text-slate-500">{t.id}</div>
              </Td>
              <Td className="text-slate-300">
                {t.questionCount} · {t.partCount} qism
              </Td>
              <Td className="text-slate-300">{t.attemptsCount}</Td>
              <Td>
                <Toggle checked={t.isFree} onChange={(v) => void patch(t, { isFree: v })} />
              </Td>
              <Td>
                <Toggle checked={t.published} onChange={(v) => void patch(t, { published: v })} />
              </Td>
              <Td className="whitespace-nowrap text-slate-500">
                {fmtDate(t.updatedAt)}
                {t.archived && <div className="mt-0.5 text-xs font-semibold text-amber-400">Arxivlangan</div>}
              </Td>
              <Td className="whitespace-nowrap">
                <Link to={`/admin/tests/${t.id}`} className="inline-block rounded-lg p-1.5 text-slate-400 hover:bg-ink-800 hover:text-white">
                  <EditIcon width={16} height={16} />
                </Link>
                {t.archived ? (
                  <button
                    onClick={() => void patch(t, { archived: false })}
                    className="rounded-lg px-2 py-1 text-xs font-semibold text-cyan-300 hover:bg-ink-800"
                  >
                    Qaytarish
                  </button>
                ) : (
                  <button
                    onClick={async () => {
                      if (!(await confirm(`«${t.title}» arxivlanadi: talabalarga ko‘rinmas bo‘ladi, lekin natijalar saqlanib qoladi. Keyin «Qaytarish» orqali qaytarish mumkin.`)))
                        return
                      try {
                        await api(`/admin/tests/${t.id}`, 'DELETE')
                        await reload()
                      } catch (e) {
                        toast(errText(e), 'err')
                      }
                    }}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-ink-800 hover:text-rose-300"
                  >
                    <TrashIcon width={16} height={16} />
                  </button>
                )}
              </Td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  )
}
