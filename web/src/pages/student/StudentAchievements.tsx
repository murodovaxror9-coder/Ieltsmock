import type { AchievementProgress } from '@shared/types'
import { Card, ErrorBox, FullSpinner, PageHeader, Stat, useApi } from '../../components/ui'
import { fmtDate } from '../../lib/format'

export default function StudentAchievements() {
  const { data, error, loading, reload } = useApi<AchievementProgress[]>('/me/achievements')
  const earned = data?.filter((a) => a.earned) ?? []

  return (
    <div>
      <PageHeader title="Yutuqlar" subtitle="Platformada erishgan natijalaringiz" />
      <ErrorBox error={error} onRetry={reload} />
      {loading ? (
        <FullSpinner />
      ) : (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-2">
            <Stat label="Qo'lga kiritilgan" value={`${earned.length} / ${data?.length ?? 0}`} />
            <Stat
              label="Oxirgi yutuq"
              value={earned.length ? earned.sort((a, b) => (b.earnedAt ?? '').localeCompare(a.earnedAt ?? ''))[0].title : '—'}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data?.map((a) => (
              <Card key={a.id} className={`p-5 ${a.earned ? '' : 'opacity-50 grayscale'}`}>
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{a.icon}</span>
                  <div className="min-w-0">
                    <div className="font-bold text-white">{a.title}</div>
                    <div className="text-xs text-slate-500">{a.description}</div>
                  </div>
                </div>
                <div className="mt-3 text-xs font-semibold">
                  {a.earned ? <span className="text-emerald-300">Qo'lga kiritildi · {fmtDate(a.earnedAt)}</span> : <span className="text-slate-600">Qulflangan</span>}
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
