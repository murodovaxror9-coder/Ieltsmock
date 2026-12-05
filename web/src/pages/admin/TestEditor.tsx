import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getKeys, validateTest } from '@shared/scoring'
import type { MockTest, TestMeta } from '@shared/types'
import { ArrowLeft } from '../../components/Icons'
import { Button, Card, ErrorBox, FullSpinner, Toggle, errText, useApi, useToast } from '../../components/ui'
import { api, ApiError } from '../../lib/api'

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
    </div>
  )
}
