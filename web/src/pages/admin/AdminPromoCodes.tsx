import { useEffect, useState } from 'react'
import type { PromoCode, ReferralRewardConfig } from '@shared/types'
import { PlusIcon } from '../../components/Icons'
import {
  Badge,
  Button,
  Card,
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
  useToast,
} from '../../components/ui'
import { api } from '../../lib/api'
import { fmtDate } from '../../lib/format'

function CreatePromoModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const toast = useToast()
  const [code, setCode] = useState('')
  const [discountType, setDiscountType] = useState<'percent' | 'fixed'>('percent')
  const [discountValue, setDiscountValue] = useState('20')
  const [maxUses, setMaxUses] = useState('')
  const [expiresAt, setExpiresAt] = useState('')
  const [saving, setSaving] = useState(false)

  const save = async () => {
    setSaving(true)
    try {
      await api('/admin/promo-codes', 'POST', {
        code: code.trim(),
        discountType,
        discountValue: Number(discountValue),
        maxUses: maxUses ? Number(maxUses) : null,
        expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
      })
      toast('Promo kod yaratildi')
      onCreated()
      onClose()
    } catch (e) {
      toast(errText(e), 'err')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open onClose={onClose} title="Yangi promo kod">
      <div className="space-y-4">
        <Field label="Kod">
          <Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="SUMMER2026" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Chegirma turi">
            <Select value={discountType} onChange={(e) => setDiscountType(e.target.value as 'percent' | 'fixed')}>
              <option value="percent">Foiz (%)</option>
              <option value="fixed">Qat'iy summa (so'm)</option>
            </Select>
          </Field>
          <Field label="Qiymati">
            <Input type="number" value={discountValue} onChange={(e) => setDiscountValue(e.target.value)} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Maks. foydalanish (ixtiyoriy)">
            <Input type="number" value={maxUses} onChange={(e) => setMaxUses(e.target.value)} placeholder="cheksiz" />
          </Field>
          <Field label="Muddati (ixtiyoriy)">
            <Input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
          </Field>
        </div>
        <Button onClick={save} loading={saving} disabled={!code.trim() || !discountValue} className="w-full">
          Yaratish
        </Button>
      </div>
    </Modal>
  )
}

function ReferralConfigCard() {
  const { data, reload } = useApi<ReferralRewardConfig>('/admin/referral-rewards')
  const toast = useToast()
  const [bonusXp, setBonusXp] = useState('200')
  const [bonusPremiumDays, setBonusPremiumDays] = useState('7')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (data) {
      setBonusXp(String(data.bonusXp))
      setBonusPremiumDays(String(data.bonusPremiumDays))
    }
  }, [data])

  const save = async () => {
    setSaving(true)
    try {
      await api('/admin/referral-rewards', 'PATCH', {
        bonusXp: Number(bonusXp),
        bonusPremiumDays: Number(bonusPremiumDays),
        promoDiscountPercent: data?.promoDiscountPercent ?? 0,
      })
      toast('Saqlandi')
      void reload()
    } catch (e) {
      toast(errText(e), 'err')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="p-5">
      <h3 className="mb-3 text-sm font-bold text-white">Referral mukofotlari</h3>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Bonus XP">
          <Input type="number" value={bonusXp} onChange={(e) => setBonusXp(e.target.value)} />
        </Field>
        <Field label="Bonus premium kun">
          <Input type="number" value={bonusPremiumDays} onChange={(e) => setBonusPremiumDays(e.target.value)} />
        </Field>
      </div>
      <Button size="sm" onClick={save} loading={saving} className="mt-4">
        Saqlash
      </Button>
    </Card>
  )
}

function LeaderboardConfigCard() {
  const { data, reload } = useApi<{ enabled: boolean; defaultVisible: boolean }>('/admin/leaderboard-settings')
  const toast = useToast()

  const patch = async (body: { enabled?: boolean; defaultVisible?: boolean }) => {
    try {
      await api('/admin/leaderboard-settings', 'PATCH', body)
      void reload()
    } catch (e) {
      toast(errText(e), 'err')
    }
  }

  return (
    <Card className="p-5">
      <h3 className="mb-3 text-sm font-bold text-white">Reyting sozlamalari</h3>
      {data && (
        <div className="space-y-3">
          <Toggle checked={data.enabled} onChange={(v) => void patch({ enabled: v })} label="Reyting yoqilgan" />
          <Toggle checked={data.defaultVisible} onChange={(v) => void patch({ defaultVisible: v })} label="Yangi talabalar uchun standart ko'rinish" />
        </div>
      )}
    </Card>
  )
}

export default function AdminPromoCodes() {
  const { data, error, loading, reload } = useApi<PromoCode[]>('/admin/promo-codes')
  const toast = useToast()
  const [creating, setCreating] = useState(false)

  const toggleActive = async (p: PromoCode) => {
    try {
      await api(`/admin/promo-codes/${p.id}`, 'PATCH', { active: !p.active })
      void reload()
    } catch (e) {
      toast(errText(e), 'err')
    }
  }

  return (
    <div>
      <PageHeader
        title="Promo kodlar"
        subtitle="Chegirma kodlari va mukofot sozlamalari"
        actions={
          <Button onClick={() => setCreating(true)}>
            <PlusIcon width={16} height={16} /> Yangi kod
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <ReferralConfigCard />
        <LeaderboardConfigCard />
      </div>

      <ErrorBox error={error} onRetry={reload} />
      {loading ? (
        <FullSpinner />
      ) : (
        <Table head={['Kod', 'Chegirma', 'Foydalanish', 'Muddati', 'Holat', '']} empty={!data?.length}>
          {data?.map((p) => (
            <tr key={p.id}>
              <Td className="font-mono font-semibold text-white">{p.code}</Td>
              <Td className="text-slate-300">{p.discountType === 'percent' ? `${p.discountValue}%` : `${p.discountValue.toLocaleString('uz-UZ')} so'm`}</Td>
              <Td className="tabular-nums text-slate-400">
                {p.usedCount}
                {p.maxUses ? ` / ${p.maxUses}` : ''}
              </Td>
              <Td className="text-slate-400">{p.expiresAt ? fmtDate(p.expiresAt) : "Cheksiz"}</Td>
              <Td>
                <Badge tone={p.active ? 'emerald' : 'slate'}>{p.active ? 'Faol' : "O'chirilgan"}</Badge>
              </Td>
              <Td>
                <Toggle checked={p.active} onChange={() => void toggleActive(p)} />
              </Td>
            </tr>
          ))}
        </Table>
      )}

      {creating && (
        <CreatePromoModal
          onClose={() => setCreating(false)}
          onCreated={() => void reload()}
        />
      )}
    </div>
  )
}
