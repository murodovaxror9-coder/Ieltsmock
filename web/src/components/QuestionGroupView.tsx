import type { ReactNode } from 'react'
import type { Answers, QuestionGroup } from '@shared/types'
import { FlagIcon } from './Icons'

interface Props {
  group: QuestionGroup
  answers: Answers
  flagged: number[]
  onAnswer: (n: number, value: string) => void
  onFlag: (n: number) => void
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G']

function QNum({ n, flagged, onFlag }: { n: number; flagged: boolean; onFlag: (n: number) => void }) {
  return (
    <div className="flex shrink-0 flex-col items-center gap-1">
      <span className="grid h-7 w-7 place-items-center rounded-md bg-ink-700 text-xs font-bold text-white">{n}</span>
      <button
        onClick={() => onFlag(n)}
        title="Keyinroq ko'rish uchun belgilash"
        className={`rounded p-0.5 transition ${flagged ? 'text-amber-400' : 'text-slate-600 hover:text-slate-400'}`}
      >
        <FlagIcon width={13} height={13} fill={flagged ? 'currentColor' : 'none'} />
      </button>
    </div>
  )
}

function Row({ n, flagged, onFlag, children }: { n: number; flagged: number[]; onFlag: (n: number) => void; children: ReactNode }) {
  return (
    <div id={`q-${n}`} className="flex scroll-mt-24 gap-3 rounded-xl border border-ink-700/70 bg-ink-850 p-3.5">
      <QNum n={n} flagged={flagged.includes(n)} onFlag={onFlag} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}

const pill = (active: boolean) =>
  `rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
    active
      ? 'border-cyan-400 bg-cyan-400/15 text-cyan-300'
      : 'border-ink-600 text-slate-400 hover:border-ink-500 hover:text-slate-200'
  }`

function GapContent({ content, answers, onAnswer }: { content: string; answers: Answers; onAnswer: Props['onAnswer'] }) {
  return (
    <div className="space-y-2 leading-[2.4] text-slate-300">
      {content.split('\n').map((line, li) =>
        line.trim() === '' ? (
          <div key={li} className="h-2" />
        ) : (
          <p key={li}>
            {line.split(/(\{\{\d+\}\})/g).map((chunk, ci) => {
              const m = chunk.match(/^\{\{(\d+)\}\}$/)
              if (!m) return <span key={ci}>{chunk}</span>
              const n = Number(m[1])
              const filled = !!answers[n]?.trim()
              return (
                <span key={ci} id={`q-${n}`} className="inline-flex scroll-mt-24 items-center align-middle">
                  <input
                    value={answers[n] ?? ''}
                    onChange={(e) => onAnswer(n, e.target.value)}
                    placeholder={String(n)}
                    autoComplete="off"
                    spellCheck={false}
                    className={`mx-1 h-8 w-36 rounded-md border bg-ink-900 px-2 text-center text-sm font-medium text-white outline-none transition placeholder:font-bold placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 ${
                      filled ? 'border-cyan-500/60' : 'border-ink-600'
                    }`}
                  />
                </span>
              )
            })}
          </p>
        ),
      )}
    </div>
  )
}

export default function QuestionGroupView({ group, answers, flagged, onAnswer, onFlag }: Props) {
  return (
    <section className="mb-8">
      <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-400">{group.heading}</h3>
      <p className="mt-1.5 mb-4 text-sm leading-relaxed text-slate-400">{group.instruction}</p>

      {(group.type === 'tfng' || group.type === 'ynng') && (
        <div className="space-y-2.5">
          {group.questions.map((q) => {
            const opts = group.type === 'tfng' ? ['TRUE', 'FALSE', 'NOT GIVEN'] : ['YES', 'NO', 'NOT GIVEN']
            return (
              <Row key={q.n} n={q.n} flagged={flagged} onFlag={onFlag}>
                <p className="mb-2.5 text-[0.95rem] leading-relaxed text-slate-200">{q.text}</p>
                <div className="flex flex-wrap gap-2">
                  {opts.map((o) => (
                    <button key={o} onClick={() => onAnswer(q.n, answers[q.n] === o ? '' : o)} className={pill(answers[q.n] === o)}>
                      {o}
                    </button>
                  ))}
                </div>
              </Row>
            )
          })}
        </div>
      )}

      {group.type === 'mcq' && (
        <div className="space-y-2.5">
          {group.questions.map((q) => (
            <Row key={q.n} n={q.n} flagged={flagged} onFlag={onFlag}>
              <p className="mb-2.5 text-[0.95rem] leading-relaxed text-slate-200">{q.text}</p>
              <div className="space-y-1.5">
                {q.options.map((o, i) => {
                  const key = LETTERS[i]
                  const active = answers[q.n] === key
                  return (
                    <button
                      key={key}
                      onClick={() => onAnswer(q.n, active ? '' : key)}
                      className={`flex w-full items-start gap-3 rounded-lg border px-3 py-2 text-left text-sm transition ${
                        active ? 'border-cyan-400 bg-cyan-400/10 text-white' : 'border-ink-700 text-slate-300 hover:border-ink-500'
                      }`}
                    >
                      <span
                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[10px] font-bold ${
                          active ? 'border-cyan-400 bg-cyan-400 text-ink-950' : 'border-ink-500 text-slate-400'
                        }`}
                      >
                        {key}
                      </span>
                      <span className="leading-relaxed">{o}</span>
                    </button>
                  )
                })}
              </div>
            </Row>
          ))}
        </div>
      )}

      {group.type === 'matching' && (
        <>
          <div className="mb-4 rounded-xl border border-ink-600 bg-ink-800/60 p-4">
            {group.optionsTitle && <h4 className="mb-2 text-sm font-semibold text-white">{group.optionsTitle}</h4>}
            <ul className="space-y-1 text-sm">
              {group.options.map((o) => (
                <li key={o.key} className="flex gap-2.5 text-slate-300">
                  <span className="w-8 shrink-0 font-bold text-cyan-400">{o.key}</span>
                  <span>{o.text}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-2.5">
            {group.questions.map((q) => (
              <Row key={q.n} n={q.n} flagged={flagged} onFlag={onFlag}>
                <p className="mb-2.5 text-[0.95rem] leading-relaxed text-slate-200">{q.text}</p>
                <div className="flex flex-wrap gap-1.5">
                  {group.options.map((o) => (
                    <button
                      key={o.key}
                      title={o.text}
                      onClick={() => onAnswer(q.n, answers[q.n] === o.key ? '' : o.key)}
                      className={`${pill(answers[q.n] === o.key)} min-w-10`}
                    >
                      {o.key}
                    </button>
                  ))}
                </div>
              </Row>
            ))}
          </div>
        </>
      )}

      {group.type === 'gap' && (
        <div className="rounded-xl border border-ink-700/70 bg-ink-850 p-5">
          {group.title && <h4 className="mb-3 text-center font-semibold text-white">{group.title}</h4>}
          <GapContent content={group.content} answers={answers} onAnswer={onAnswer} />
        </div>
      )}
    </section>
  )
}
