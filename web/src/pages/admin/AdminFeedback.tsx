import { useState } from 'react'
import type { FeedbackAnalysis, FeedbackItem, FeedbackType } from '@shared/types'
import { SparkleIcon } from '../../components/Icons'
import { Badge, Button, Card, ErrorBox, FullSpinner, PageHeader, Table, Td, errText, useApi, useToast } from '../../components/ui'
import { api } from '../../lib/api'
import { fmtDateTime } from '../../lib/format'

const TYPE_META: Record<FeedbackType, { label: string; tone: 'amber' | 'cyan' | 'rose' }> = {
  boring: { label: 'Qiziqarli emas', tone: 'amber' },
  suggestion: { label: 'Taklif', tone: 'cyan' },
  bug: { label: 'Muammo', tone: 'rose' },
}

function AnalysisCard({ a }: { a: FeedbackAnalysis }) {
  const total = a.sentiment.positive + a.sentiment.neutral + a.sentiment.negative || 1
  const bars = [
    { label: 'Ijobiy', n: a.sentiment.positive, cls: 'bg-emerald-400' },
    { label: 'Neytral', n: a.sentiment.neutral, cls: 'bg-slate-500' },
    { label: 'Salbiy', n: a.sentiment.negative, cls: 'bg-rose-400' },
  ]
  return (
    <Card className="fade-up mb-6 p-6">
      <div className="flex items-center gap-2 text-sm font-bold text-white">
        <SparkleIcon width={16} height={16} className="text-cyan-300" /> AI tahlili
      </div>
      <p className="mt-2 text-sm text-slate-300">{a.summary}</p>

      <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-ink-800">
        {bars.map(
          (b) =>
            b.n > 0 && <div key={b.label} className={`h-full ${b.cls}`} style={{ width: `${(b.n / total) * 100}%` }} title={`${b.label}: ${b.n}`} />,
        )}
      </div>
      <div className="mt-2 flex gap-4 text-[11px] text-slate-500">
        {bars.map((b) => (
          <span key={b.label} className="flex items-center gap-1.5">
            <i className={`inline-block h-1.5 w-1.5 rounded-full ${b.cls}`} /> {b.label}: {b.n}
          </span>
        ))}
      </div>

      {a.themes.length > 0 && (
        <div className="mt-5">
          <div className="mb-2 text-xs font-bold tracking-wide text-slate-500 uppercase">Asosiy mavzular</div>
          <div className="grid gap-2 sm:grid-cols-2">
            {a.themes.map((th) => (
              <div key={th.title} className="rounded-xl border border-ink-700 bg-ink-850 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-white">{th.title}</span>
                  <Badge tone="indigo">{th.count}</Badge>
                </div>
                {th.examples.length > 0 && <p className="mt-1 truncate text-xs text-slate-500">“{th.examples[0]}”</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {a.suggestions.length > 0 && (
        <div className="mt-5">
          <div className="mb-2 text-xs font-bold tracking-wide text-slate-500 uppercase">Tavsiyalar</div>
          <ul className="space-y-1.5 text-sm text-slate-300">
            {a.suggestions.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-cyan-400">→</span> {s}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  )
}

export default function AdminFeedback() {
  const { data, error, loading, reload } = useApi<FeedbackItem[]>('/admin/feedback')
  const toast = useToast()
  const [analysis, setAnalysis] = useState<FeedbackAnalysis | null>(null)
  const [analyzing, setAnalyzing] = useState(false)

  const analyze = async () => {
    setAnalyzing(true)
    try {
      setAnalysis(await api<FeedbackAnalysis>('/admin/feedback/analyze', 'POST'))
    } catch (e) {
      toast(errText(e), 'err')
    } finally {
      setAnalyzing(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Fikr-mulohazalar"
        subtitle="Talabalar yuborgan fikr, taklif va muammolar"
        actions={
          <Button onClick={analyze} loading={analyzing} disabled={!data?.length}>
            <SparkleIcon width={16} height={16} /> AI bilan tahlil qilish
          </Button>
        }
      />
      <ErrorBox error={error} onRetry={reload} />
      {loading ? (
        <FullSpinner />
      ) : (
        <>
          {analysis && <AnalysisCard a={analysis} />}
          <Table head={['Foydalanuvchi', 'Turi', 'Xabar', 'Sana']} empty={!data?.length}>
            {data?.map((f) => (
              <tr key={f.id} className="hover:bg-ink-850">
                <Td className="font-medium whitespace-nowrap text-white">{f.userName}</Td>
                <Td>
                  <Badge tone={TYPE_META[f.type].tone}>{TYPE_META[f.type].label}</Badge>
                </Td>
                <Td className="max-w-md text-slate-300">{f.message}</Td>
                <Td className="whitespace-nowrap text-slate-400">{fmtDateTime(f.createdAt)}</Td>
              </tr>
            ))}
          </Table>
        </>
      )}
    </div>
  )
}
