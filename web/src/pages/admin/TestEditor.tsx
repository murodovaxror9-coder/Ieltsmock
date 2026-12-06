import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getKeys, validateTest } from '@shared/scoring'
import type { MockTest, QuestionExplanation, TestMeta } from '@shared/types'
import { ArrowLeft } from '../../components/Icons'
import { Button, Card, ErrorBox, FullSpinner, Input, Select, Toggle, errText, useApi, useToast } from '../../components/ui'
import { api, ApiError } from '../../lib/api'

interface ExplDraft {
  explanation: string
  evidence: string
  difficulty: '' | 'easy' | 'medium' | 'hard'
  tags: string
}

const emptyDraft = (): ExplDraft => ({ explanation: '', evidence: '', difficulty: '', tags: '' })

function ExplanationsPanel({ testId, questionNs }: { testId: string; questionNs: number[] }) {
  const { data, error, loading, reload } = useApi<QuestionExplanation[]>(`/admin/tests/${testId}/explanations`)
  const toast = useToast()
  const [drafts, setDrafts] = useState<Record<number, ExplDraft>>({})
  const [open, setOpen] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!data) return
    const byN = new Map(data.map((e) => [e.n, e]))
    const next: Record<number, ExplDraft> = {}
    for (const n of questionNs) {
      const e = byN.get(n)
      next[n] = e
        ? { explanation: e.explanation ?? '', evidence: e.evidence ?? '', difficulty: (e.difficulty ?? '') as ExplDraft['difficulty'], tags: e.tags.join(', ') }
        : emptyDraft()
    }
    setDrafts(next)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  const update = (n: number, patch: Partial<ExplDraft>) => setDrafts((d) => ({ ...d, [n]: { ...(d[n] ?? emptyDraft()), ...patch } }))

  const saveAll = async () => {
    setSaving(true)
    try {
      const items = questionNs.map((n) => {
        const d = drafts[n] ?? emptyDraft()
        return {
          n,
          explanation: d.explanation.trim() || null,
          evidence: d.evidence.trim() || null,
          difficulty: d.difficulty || null,
          tags: d.tags
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
        }
      })
      await api(`/admin/tests/${testId}/explanations`, 'PUT', { items })
      toast('Izohlar saqlandi')
      void reload()
    } catch (e) {
      toast(errText(e), 'err')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <FullSpinner />
  if (error) return <ErrorBox error={error} onRetry={reload} />

  const filled = (n: number) => !!(drafts[n]?.explanation || drafts[n]?.evidence)

  return (
    <Card className="p-5">
      <div className="mb-3 flex items-center justify-between">
        <div className="text-sm font-semibold text-white">Savol izohlari ({questionNs.filter(filled).length}/{questionNs.length} to‘ldirilgan)</div>
        <Button size="sm" onClick={() => void saveAll()} loading={saving}>
          Izohlarni saqlash
        </Button>
      </div>
      <div className="scroll-thin max-h-[32rem] space-y-2 overflow-y-auto">
        {questionNs.map((n) => {
          const d = drafts[n] ?? emptyDraft()
          const isOpen = open === n
          return (
            <div key={n} className="rounded-xl border border-ink-700 bg-ink-850 p-3">
              <button onClick={() => setOpen(isOpen ? null : n)} className="flex w-full items-center justify-between gap-2 text-left text-sm">
                <span className="font-semibold text-white">
                  #{n} {filled(n) && <span className="ml-1.5 text-xs font-normal text-emerald-400">✓ to‘ldirilgan</span>}
                </span>
                <span className="text-xs text-slate-500">{isOpen ? 'Yopish' : 'Tahrirlash'}</span>
              </button>
              {isOpen && (
                <div className="mt-3 space-y-2.5">
                  <textarea
                    value={d.explanation}
                    onChange={(e) => update(n, { explanation: e.target.value })}
                    placeholder="Tushuntirish — nega javob shunday"
                    rows={2}
                    className="scroll-thin w-full resize-none rounded-lg border border-ink-600 bg-ink-950 px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                  />
                  <textarea
                    value={d.evidence}
                    onChange={(e) => update(n, { evidence: e.target.value })}
                    placeholder="Evidence — passage ichidagi tegishli jumla"
                    rows={2}
                    className="scroll-thin w-full resize-none rounded-lg border border-ink-600 bg-ink-950 px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                  />
                  <div className="flex gap-2">
                    <Select value={d.difficulty} onChange={(e) => update(n, { difficulty: e.target.value as ExplDraft['difficulty'] })} className="max-w-[140px]">
                      <option value="">Qiyinlik —</option>
                      <option value="easy">Oson</option>
                      <option value="medium">O'rtacha</option>
                      <option value="hard">Qiyin</option>
                    </Select>
                    <Input
                      value={d.tags}
                      onChange={(e) => update(n, { tags: e.target.value })}
                      placeholder="teglar (vergul bilan): detail, inference..."
                    />
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </Card>
  )
}

const TEMPLATE: MockTest = {
  id: 'ielts-academic-2',
  exam: 'IELTS',
  title: 'IELTS Academic Reading — Test 2',
  description: '3 ta passage, 40 ta savol.',
  durationMin: 60,
  parts: [
    {
      id: 'p1',
      title: 'Passage 1',
      passage: {
        title: 'Passage sarlavhasi',
        subtitle: 'Ixtiyoriy kichik sarlavha',
        paragraphs: [{ text: 'Birinchi paragraf matni…' }, { label: 'B', text: 'Harfli paragraf (headings uchun)…' }],
      },
      groups: [
        {
          type: 'tfng',
          heading: 'Questions 1–2',
          instruction: 'Do the following statements agree with the information given in the passage?',
          questions: [
            { n: 1, text: 'Birinchi tasdiq.', answer: 'TRUE' },
            { n: 2, text: 'Ikkinchi tasdiq.', answer: 'NOT GIVEN' },
          ],
        },
        {
          type: 'mcq',
          heading: 'Question 3',
          instruction: 'Choose the correct letter, A, B, C or D.',
          questions: [{ n: 3, text: 'Savol matni?', options: ['Variant A', 'Variant B', 'Variant C', 'Variant D'], answer: 'C' }],
        },
        {
          type: 'gap',
          heading: 'Questions 4–5',
          instruction: 'Complete the notes. Choose ONE WORD ONLY from the passage.',
          title: 'Notes',
          content: '• Birinchi bo‘sh joy {{4}} shu yerda.\n• Ikkinchisi {{5}}.',
          answers: { 4: ['answer', 'muqobil'], 5: ['word'] },
        },
        {
          type: 'matching',
          heading: 'Questions 6–7',
          instruction: 'Choose the correct heading for each paragraph.',
          optionsTitle: 'List of Headings',
          options: [
            { key: 'i', text: 'Birinchi sarlavha' },
            { key: 'ii', text: 'Ikkinchi sarlavha' },
            { key: 'iii', text: 'Ortiqcha sarlavha' },
          ],
          questions: [
            { n: 6, text: 'Paragraph A', answer: 'ii' },
            { n: 7, text: 'Paragraph B', answer: 'i' },
          ],
        },
      ],
    },
  ],
}

export default function TestEditor() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const toast = useToast()
  const existing = useApi<{ meta: TestMeta; test: MockTest }>(isNew ? null : `/admin/tests/${id}`)
  const [text, setText] = useState(isNew ? JSON.stringify(TEMPLATE, null, 2) : '')
  const [isFree, setIsFree] = useState(false)
  const [published, setPublished] = useState(false)
  const [serverErrors, setServerErrors] = useState<string[]>([])
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (existing.data) {
      setText(JSON.stringify(existing.data.test, null, 2))
      setIsFree(existing.data.meta.isFree)
      setPublished(existing.data.meta.published)
    }
  }, [existing.data])

  const parsed = useMemo(() => {
    try {
      const obj = JSON.parse(text) as MockTest
      const errors = validateTest(obj)
      return { obj, errors, parseError: null as string | null }
    } catch (e) {
      return { obj: null, errors: [] as string[], parseError: (e as Error).message }
    }
  }, [text])

  const summary = useMemo(() => {
    if (!parsed.obj || parsed.errors.length) return null
    const t = parsed.obj
    return { questions: getKeys(t).length, parts: t.parts.map((p) => `${p.title}: ${p.groups.map((g) => g.type).join(', ')}`) }
  }, [parsed])

  const save = async () => {
    if (!parsed.obj || parsed.errors.length) return
    setBusy(true)
    setServerErrors([])
    try {
      const body = { test: parsed.obj, isFree, published }
      if (isNew) await api('/admin/tests', 'POST', body)
      else await api(`/admin/tests/${id}`, 'PUT', body)
      toast('Test saqlandi')
      navigate('/admin/tests')
    } catch (e) {
      if (e instanceof ApiError && e.details) setServerErrors(e.details)
      toast(errText(e), 'err')
    } finally {
      setBusy(false)
    }
  }

  const importFile = async (f: File | undefined) => {
    if (!f) return
    try {
      const raw = await f.text()
      setText(JSON.stringify(JSON.parse(raw), null, 2))
    } catch {
      toast('Fayl JSON formatida emas', 'err')
    }
  }

  if (existing.loading) return <FullSpinner />
  if (existing.error) return <ErrorBox error={existing.error} onRetry={existing.reload} />

  const errors = parsed.parseError ? [`JSON xatosi: ${parsed.parseError}`] : [...parsed.errors, ...serverErrors]

  return (
    <div>
      <Link to="/admin/tests" className="mb-5 inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
        <ArrowLeft width={15} height={15} /> Testlar
      </Link>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{isNew ? 'Yangi test' : existing.data?.meta.title}</h1>
          <p className="mt-1 text-sm text-slate-400">Test JSON formatida. Savol turlari: tfng, ynng, mcq, gap, matching.</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Toggle checked={isFree} onChange={setIsFree} label="Bepul" />
          <Toggle checked={published} onChange={setPublished} label="Nashr qilingan" />
          <label className="cursor-pointer rounded-xl border border-ink-600 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-ink-800">
            .json yuklash
            <input type="file" accept=".json,application/json" className="hidden" onChange={(e) => void importFile(e.target.files?.[0])} />
          </label>
          <Button onClick={() => void save()} loading={busy} disabled={errors.length > 0}>
            Saqlash
          </Button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          className="scroll-thin h-[70vh] w-full rounded-2xl border border-ink-700 bg-ink-950 p-4 font-mono text-[13px] leading-relaxed text-slate-200 outline-none focus:border-cyan-400"
        />
        <div className="space-y-4">
          <Card className="p-5">
            <div className="text-sm font-semibold text-white">Tekshiruv</div>
            {errors.length === 0 ? (
              <p className="mt-2 text-sm text-emerald-300">✓ Tuzilma to‘g‘ri</p>
            ) : (
              <ul className="mt-2 max-h-72 space-y-1.5 overflow-y-auto text-xs text-rose-300">
                {errors.map((e) => (
                  <li key={e}>• {e}</li>
                ))}
              </ul>
            )}
          </Card>
          {summary && (
            <Card className="p-5 text-sm">
              <div className="font-semibold text-white">{summary.questions} ta savol</div>
              <ul className="mt-2 space-y-1 text-xs text-slate-400">
                {summary.parts.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </Card>
          )}
          <Card className="p-5 text-xs leading-relaxed text-slate-400">
            <div className="mb-1.5 text-sm font-semibold text-white">Qoidalar</div>
            Savol raqamlari 1 dan ketma-ket. <code className="text-cyan-300">gap</code> turida matnga <code className="text-cyan-300">{'{{n}}'}</code> yozing va{' '}
            <code className="text-cyan-300">answers</code> ga muqobil javoblar ro‘yxatini bering. <code className="text-cyan-300">mcq</code> javobi — harf (A–D).
            Passage bo‘lmasa, savollar to‘liq kenglikda chiqadi. <code className="text-cyan-300">id</code> ni keyin o‘zgartirib bo‘lmaydi.
          </Card>
        </div>
      </div>

      {!isNew && id && parsed.obj && !parsed.errors.length && (
        <div className="mt-6">
          <ExplanationsPanel testId={id} questionNs={getKeys(parsed.obj).map((k) => k.n)} />
        </div>
      )}
    </div>
  )
}
