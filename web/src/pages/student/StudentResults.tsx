import { Link } from 'react-router-dom'
import type { AttemptSummary } from '@shared/types'
import { Empty, ErrorBox, ExamBadge, FullSpinner, PageHeader, Table, Td, useApi } from '../../components/ui'
import { fmtDateTime, formatTime, gradeTone } from '../../lib/format'

export default function StudentResults() {
  const { data, error, loading, reload } = useApi<AttemptSummary[]>('/me/attempts')
  return (
    <div>
      <PageHeader title="Natijalarim" subtitle="Barcha topshirilgan testlar" />
      <ErrorBox error={error} onRetry={reload} />
      {loading ? (
        <FullSpinner />
      ) : !data?.length ? (
        <Empty
          title="Hali natija yo‘q"
          text="Birinchi testingizni ishlang — natija shu yerda va Telegram botda paydo bo‘ladi."
          action={
            <Link to="/app" className="rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-ink-950">
              Testlarga o‘tish
            </Link>
          }
        />
      ) : (
        <Table head={['Test', 'Natija', 'To‘g‘ri', 'Vaqt', 'Sana', '']}>
          {data.map((a) => (
            <tr key={a.id} className="hover:bg-ink-850">
              <Td>
                <div className="flex items-center gap-2">
                  <ExamBadge exam={a.exam} />
                  <span className="font-medium text-white">{a.testTitle}</span>
                </div>
              </Td>
              <Td className={`text-lg font-black ${gradeTone(a.exam, a.grade)}`}>{a.grade}</Td>
              <Td className="text-slate-300 tabular-nums">
                {a.correct}/{a.total}
              </Td>
              <Td className="text-slate-400 tabular-nums">{formatTime(a.timeSpentSec)}</Td>
              <Td className="whitespace-nowrap text-slate-400">{fmtDateTime(a.finishedAt)}</Td>
              <Td>
                <Link to={`/app/result/${a.id}`} className="text-sm font-semibold text-cyan-300 hover:underline">
                  Tahlil →
                </Link>
              </Td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  )
}
