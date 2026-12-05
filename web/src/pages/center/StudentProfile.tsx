import { Link, useNavigate, useParams } from 'react-router-dom'
import type { AttemptSummary } from '@shared/types'
import { ArrowLeft } from '../../components/Icons'
import { Badge, Card, Empty, ErrorBox, ExamBadge, FullSpinner, Table, Td, useApi } from '../../components/ui'
import { fmtDateTime, formatTime, gradeTone } from '../../lib/format'

interface StudentFull {
  id: number
  name: string
  username: string | null
  phone: string | null
  groups: { id: number; name: string }[]
  attempts: AttemptSummary[]
}

/** Oxirgi IELTS natijalari dinamikasi — oddiy ustunli grafik */
function Trend({ attempts }: { attempts: AttemptSummary[] }) {
  const pts = attempts.filter((a) => a.exam === 'IELTS').slice(0, 12).reverse()
  if (pts.length < 2) return null
  return (
    <Card className="mb-6 p-5">
      <div className="mb-4 text-sm font-semibold text-white">IELTS band dinamikasi</div>
      <div className="flex h-36 items-end gap-2">
        {pts.map((a) => {
          const g = Number(a.grade)
          return (
            <div key={a.id} className="flex flex-1 flex-col items-center gap-1.5">
              <span className="text-xs font-bold text-cyan-300">{a.grade}</span>
              <div className="w-full max-w-10 rounded-t-md bg-gradient-to-t from-cyan-500/40 to-cyan-400" style={{ height: `${(g / 9) * 100}%` }} />
            </div>
          )
        })}
      </div>
    </Card>
  )
}

export default function StudentProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: s, error, loading, reload } = useApi<StudentFull>(`/center/students/${id}`)
  if (loading) return <FullSpinner />
  if (error || !s) return <ErrorBox error={error} onRetry={reload} />

  return (
    <div>
      <button onClick={() => navigate(-1)} className="mb-5 flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
        <ArrowLeft width={15} height={15} /> Orqaga
      </button>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">{s.name}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-400">
          {s.username && <span>@{s.username}</span>}
          {s.phone && <span>+{s.phone}</span>}
          {s.groups.map((g) => (
            <Link key={g.id} to={`/center/groups/${g.id}`}>
              <Badge tone="indigo">{g.name}</Badge>
            </Link>
          ))}
        </div>
      </div>
      <Trend attempts={s.attempts} />
      {s.attempts.length === 0 ? (
        <Empty title="Hali test ishlamagan" />
      ) : (
        <Table head={['Test', 'Natija', 'To‘g‘ri', 'Vaqt', 'Sana', '']}>
          {s.attempts.map((a) => (
            <tr key={a.id} className="hover:bg-ink-850">
              <Td>
                <div className="flex items-center gap-2">
                  <ExamBadge exam={a.exam} />
                  <span className="text-slate-200">{a.testTitle}</span>
                </div>
              </Td>
              <Td className={`text-lg font-black ${gradeTone(a.exam, a.grade)}`}>{a.grade}</Td>
              <Td className="text-slate-300 tabular-nums">
                {a.correct}/{a.total}
              </Td>
              <Td className="text-slate-400 tabular-nums">{formatTime(a.timeSpentSec)}</Td>
              <Td className="whitespace-nowrap text-slate-400">{fmtDateTime(a.finishedAt)}</Td>
              <Td>
                <Link to={`/center/result/${a.id}`} className="text-sm font-semibold text-cyan-300 hover:underline">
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
