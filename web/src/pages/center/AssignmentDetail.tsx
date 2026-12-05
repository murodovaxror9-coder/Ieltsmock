import { Link, useNavigate, useParams } from 'react-router-dom'
import type { TestMeta } from '@shared/types'
import { ArrowLeft, TrashIcon } from '../../components/Icons'
import { Badge, Button, ErrorBox, ExamBadge, FullSpinner, Stat, Table, Td, errText, useApi, useConfirm, useToast } from '../../components/ui'
import { api } from '../../lib/api'
import { downloadCsv, fmtDateTime, formatTime, gradeTone } from '../../lib/format'

interface AssignmentFull {
  id: number
  group: { id: number; name: string }
  test: TestMeta
  dueAt: string | null
  createdAt: string
  rows: {
    userId: number
    name: string
    attemptId: string | null
    correct: number | null
    total: number | null
    grade: string | null
    scaled: number | null
    finishedAt: string | null
    timeSpentSec: number | null
    late: boolean
  }[]
}

export default function AssignmentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { confirm, dialog } = useConfirm()
  const { data: a, error, loading, reload } = useApi<AssignmentFull>(`/center/assignments/${id}`)

  if (loading) return <FullSpinner />
  if (error || !a) return <ErrorBox error={error} onRetry={reload} />

  const done = a.rows.filter((r) => r.attemptId)
  const avgCorrect = done.length ? done.reduce((s, r) => s + (r.correct ?? 0), 0) / done.length : null
  const ielts = a.test.exam === 'IELTS'
  const avgGrade = done.length
    ? ielts
      ? (Math.round((done.reduce((s, r) => s + Number(r.grade), 0) / done.length) * 2) / 2).toFixed(1)
      : `${Math.round(done.reduce((s, r) => s + (r.scaled ?? 0), 0) / done.length)}/75`
    : '—'

  const exportCsv = () =>
    downloadCsv(`${a.group.name}-${a.test.id}.csv`, [
      ['Talaba', ielts ? 'Band' : 'Daraja', 'Ball (75)', 'To‘g‘ri', 'Jami', 'Vaqt (daq)', 'Topshirilgan', 'Kechikkan'],
      ...a.rows.map((r) => [
        r.name,
        r.grade ?? '',
        r.scaled ?? '',
        r.correct ?? '',
        r.total ?? '',
        r.timeSpentSec ? Math.round(r.timeSpentSec / 60) : '',
        r.finishedAt ? fmtDateTime(r.finishedAt) : 'bajarilmagan',
        r.late ? 'ha' : '',
      ]),
    ])

  return (
    <div>
      {dialog}
      <Link to={`/center/groups/${a.group.id}`} className="mb-5 inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
        <ArrowLeft width={15} height={15} /> {a.group.name}
      </Link>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ExamBadge exam={a.test.exam} />
            <h1 className="text-2xl font-bold text-white">{a.test.title}</h1>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Berilgan: {fmtDateTime(a.createdAt)} · {a.dueAt ? `Muddat: ${fmtDateTime(a.dueAt)}` : 'Muddatsiz'}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={exportCsv}>
            CSV yuklab olish
          </Button>
          <Button
            variant="danger"
            onClick={async () => {
              if (!(await confirm('Topshiriq o‘chirilsinmi? Talabalar natijalari saqlanib qoladi.'))) return
              try {
                await api(`/center/assignments/${a.id}`, 'DELETE')
                navigate(`/center/groups/${a.group.id}`)
              } catch (e) {
                toast(errText(e), 'err')
              }
            }}
          >
            <TrashIcon width={15} height={15} />
          </Button>
        </div>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Stat label="Bajardi" value={`${done.length} / ${a.rows.length}`} />
        <Stat label={ielts ? 'O‘rtacha band' : 'O‘rtacha ball'} value={avgGrade} />
        <Stat label="O‘rtacha to‘g‘ri javob" value={avgCorrect !== null ? `${avgCorrect.toFixed(1)} / ${a.test.questionCount}` : '—'} />
      </div>

      <Table head={['#', 'Talaba', ielts ? 'Band' : 'Daraja', 'To‘g‘ri', 'Vaqt', 'Topshirgan', '']}>
        {a.rows.map((r, i) => (
          <tr key={r.userId} className="hover:bg-ink-850">
            <Td className="w-10 text-slate-500">{r.attemptId ? i + 1 : '—'}</Td>
            <Td>
              <Link to={`/center/students/${r.userId}`} className="font-medium text-white hover:text-cyan-300">
                {r.name}
              </Link>
            </Td>
            <Td className={`text-lg font-black ${gradeTone(a.test.exam, r.grade)}`}>
              {r.grade ?? '—'}
              {r.scaled !== null && <span className="ml-1.5 text-xs font-medium text-slate-500">{r.scaled}/75</span>}
            </Td>
            <Td className="text-slate-300 tabular-nums">{r.correct !== null ? `${r.correct}/${r.total}` : '—'}</Td>
            <Td className="text-slate-400 tabular-nums">{r.timeSpentSec ? formatTime(r.timeSpentSec) : '—'}</Td>
            <Td className="whitespace-nowrap">
              {r.finishedAt ? (
                <span className="text-slate-400">
                  {fmtDateTime(r.finishedAt)} {r.late && <Badge tone="amber">kechikkan</Badge>}
                </span>
              ) : (
                <Badge tone="rose">bajarilmagan</Badge>
              )}
            </Td>
            <Td>
              {r.attemptId && (
                <Link to={`/center/result/${r.attemptId}`} className="text-sm font-semibold text-cyan-300 hover:underline">
                  Tahlil →
                </Link>
              )}
            </Td>
          </tr>
        ))}
      </Table>
    </div>
  )
}
