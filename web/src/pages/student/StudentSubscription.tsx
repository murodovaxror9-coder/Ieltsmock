import { useState } from 'react'
import type { SubscriptionStatus } from '@shared/types'
import { Badge, Button, Card, ErrorBox, FullSpinner, Input, PageHeader, Table, Td, errText, useApi, useToast } from '../../components/ui'
import { api } from '../../lib/api'
import { fmtDateTime } from '../../lib/format'

const STATUS_TONE: Record<string, 'emerald' | 'amber' | 'rose' | 'slate'> = {
  completed: 'emerald',
  active: 'emerald',
  pending: 'amber',
  failed: 'rose',
}

export default function StudentSubscription() {
  const { data, error, loading, reload } = useApi<SubscriptionStatus>('/me/subscription')
  const toast = useToast()
  const [planId, setPlanId] = useState<string | null>(null)
  const [promo, setPromo] = useState('')
  const [paying, setPaying] = useState(false)

  const checkout = async (id: string) => {
    setPlanId(id)
    setPaying(true)
    try {
      const r = await api<{ status: string; amountUzs: number }>('/me/subscription/checkout', 'POST', {
        planId: id,
        promoCode: promo.trim() || undefined,
      })
      toast(r.status === 'completed' ? `To'lov qabul qilindi — ${r.amountUzs.toLocaleString('uz-UZ')} so'm` : "To'lov kutilmoqda")
      void reload()
    } catch (e) {
      toast(errText(e), 'err')
    } finally {
      setPaying(false)
      setPlanId(null)
    }
  }

  return (
    <div>
      <PageHeader title="Obuna" subtitle="Premium reja va to'lovlar tarixi" />
      <ErrorBox error={error} onRetry={reload} />
      {loading ? (
        <FullSpinner />
      ) : (
        data && (
          <>
            <Card className="mb-6 flex flex-wrap items-center justify-between gap-3 p-5">
              <div>
                <div className="text-sm text-slate-400">Joriy holat</div>
                <div className={`text-xl font-bold ${data.active ? 'text-emerald-300' : 'text-slate-300'}`}>
                  {data.active ? 'Premium faol' : 'Premium faol emas'}
                </div>
                {data.premiumUntil && <div className="text-xs text-slate-500">{fmtDateTime(data.premiumUntil)} gacha</div>}
              </div>
            </Card>

            <div className="mb-3 max-w-xs">
              <Input placeholder="Promo kod (ixtiyoriy)" value={promo} onChange={(e) => setPromo(e.target.value.toUpperCase())} />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {data.plans.map((p) => (
                <Card key={p.id} className="flex flex-col p-5">
                  <div className="font-bold text-white">{p.title}</div>
                  <div className="mt-2 text-2xl font-black text-cyan-300">{p.priceUzs.toLocaleString('uz-UZ')} so'm</div>
                  <div className="mt-1 text-xs text-slate-500">{p.days} kun</div>
                  <Button onClick={() => void checkout(p.id)} loading={paying && planId === p.id} className="mt-5">
                    Sotib olish
                  </Button>
                </Card>
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-500">* Hozircha sinov (mock) to'lov rejimi — haqiqiy to'lov tizimi tez orada ulanadi.</p>

            <h2 className="mt-10 mb-3 text-lg font-bold text-white">To'lovlar tarixi</h2>
            <Table head={['Reja', 'Summasi', 'Holat', 'Sana']} empty={!data.payments.length}>
              {data.payments.map((p) => (
                <tr key={p.id}>
                  <Td className="text-white">{p.plan}</Td>
                  <Td className="tabular-nums">{p.amount.toLocaleString('uz-UZ')} so'm</Td>
                  <Td>
                    <Badge tone={STATUS_TONE[p.status] ?? 'slate'}>{p.status}</Badge>
                  </Td>
                  <Td className="text-slate-400">{fmtDateTime(p.createdAt)}</Td>
                </tr>
              ))}
            </Table>
          </>
        )
      )}
    </div>
  )
}
