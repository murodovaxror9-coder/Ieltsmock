import { useEffect, useState } from 'react'
import type { ReferralInfo } from '@shared/types'
import { Badge, Card, CopyButton, ErrorBox, FullSpinner, PageHeader, Stat, Table, Td, Toggle, errText, useApi, useToast } from '../../components/ui'
import { api } from '../../lib/api'
import { ROLE_LABEL, useAuth } from '../../lib/auth'
import { fmtDateTime, fullName } from '../../lib/format'

export default function StudentProfile() {
  const { user } = useAuth()
  const { data, error, loading, reload } = useApi<ReferralInfo>('/me/referral')
  const { data: settings } = useApi<{ showOnLeaderboard: boolean; dailyPracticeReminders: boolean }>('/me/settings')
  const toast = useToast()
  const [showOnLeaderboard, setShowOnLeaderboard] = useState(true)

  useEffect(() => {
    if (settings) setShowOnLeaderboard(settings.showOnLeaderboard)
  }, [settings])

  const toggleVisibility = async (v: boolean) => {
    setShowOnLeaderboard(v)
    try {
      await api('/me/settings', 'PATCH', { showOnLeaderboard: v })
      toast('Sozlama saqlandi')
    } catch (e) {
      toast(errText(e), 'err')
    }
  }

  return (
    <div>
      <PageHeader title="Profil" subtitle="Hisobingiz, do'stlarni taklif qilish va sozlamalar" />

      {user && (
        <Card className="mb-6 flex items-center gap-4 p-5">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-gradient-to-br from-cyan-500 to-indigo-500 text-xl font-bold text-ink-950">
            {user.firstName[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="truncate text-lg font-bold text-white">{fullName(user)}</div>
            <div className="text-sm text-slate-500">{user.phone ?? '—'} · {ROLE_LABEL[user.role]}</div>
          </div>
        </Card>
      )}

      <Card className="mb-6 p-5">
        <h2 className="mb-3 text-sm font-bold text-white">Sozlamalar</h2>
        <Toggle checked={showOnLeaderboard} onChange={toggleVisibility} label="Reytingda ko'rinish" />
      </Card>

      <h2 className="mb-3 text-lg font-bold text-white">Do'stlarni taklif qiling</h2>
      <ErrorBox error={error} onRetry={reload} />
      {loading ? (
        <FullSpinner />
      ) : (
        data && (
          <>
            <Card className="p-5">
              <p className="text-sm text-slate-400">
                Har bir taklif qilingan do'stingiz uchun <b className="text-cyan-300">+{data.bonusXp} XP</b> va{' '}
                <b className="text-cyan-300">+{data.bonusPremiumDays} kun premium</b> olasiz.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <code className="flex-1 truncate rounded-xl border border-ink-600 bg-ink-950 px-3.5 py-2.5 text-sm text-white">{data.link}</code>
                <CopyButton text={data.link} label="Havolani nusxalash" />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-4">
                <Stat label="Taklif qilinganlar" value={data.invitedCount} />
                <Stat label="Mukofotlanganlar" value={data.rewardedCount} />
              </div>
            </Card>

            <h3 className="mt-6 mb-3 text-sm font-bold text-white">Tarix</h3>
            <Table head={['Ism', 'Holat', 'Sana']} empty={!data.history.length}>
              {data.history.map((h, i) => (
                <tr key={i}>
                  <Td className="text-white">{h.name}</Td>
                  <Td>
                    <Badge tone={h.status === 'rewarded' ? 'emerald' : 'amber'}>{h.status === 'rewarded' ? 'Mukofotlandi' : 'Kutilmoqda'}</Badge>
                  </Td>
                  <Td className="text-slate-400">{fmtDateTime(h.createdAt)}</Td>
                </tr>
              ))}
            </Table>
          </>
        )
      )}
    </div>
  )
}
