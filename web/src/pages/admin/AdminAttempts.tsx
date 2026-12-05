import { Link } from 'react-router-dom'
import type { AttemptSummary } from '@shared/types'
import { ErrorBox, ExamBadge, FullSpinner, PageHeader, Table, Td, useApi } from '../../components/ui'
import { fmtDateTime, formatTime, gradeTone } from '../../lib/format'

export default function AdminAttempts() {
  const { data, error, loading, reload } = useApi<(AttemptSummary & { studentName: string })[]>('/admin/attempts')
  return (
    <div>
      <PageHeader title="Natijalar" subtitle="Oxirgi 100 ta topshirilgan test" />
      <ErrorBox error={error} onRetry={reload} />
      {loading ? (
        <FullSpinner />
      ) : (
        <Table head={['Foydalanuvchi', 'Test', 'Natija', 'To‘g‘ri', 'Vaqt', 'Sana', '']} empty={!data?.length}>
          {data?.map((a) => (
            <tr key={a.id} className="hover:bg-ink-850">
              <Td className="font-medium text-white">{a.studentName}</Td>
              <Td>
                <div className="flex items-center gap-2">
                  <ExamBadge exam={a.exam} />
                  <span className="text-slate-300">{a.testTitle}</span>
                </div>
              </Td>
              <Td className={`text-lg font-black ${gradeTone(a.exam, a.grade)}`}>{a.grade}</Td>
              <Td className="text-slate-300 tabular-nums">
                {a.correct}/{a.total}
              </Td>
              <Td className="text-slate-400 tabular-nums">{formatTime(a.timeSpentSec)}</Td>
              <Td className="whitespace-nowrap text-slate-400">{fmtDateTime(a.finishedAt)}</Td>
              <Td>
                <Link to={`/admin/result/${a.id}`} className="text-sm font-semibold text-cyan-300 hover:underline">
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
