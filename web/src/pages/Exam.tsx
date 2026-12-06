import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { getKeys } from '@shared/scoring'
import type { Answers, AttemptStart, MockTest } from '@shared/types'
import { api, ApiError } from '../lib/api'
import { formatTime } from '../lib/format'
import PassageView from '../components/PassageView'
import QuestionGroupView from '../components/QuestionGroupView'
import { Logo } from '../components/Header'
import { ArrowLeft, ArrowRight, BookIcon, ClockIcon, FlagIcon, LockIcon } from '../components/Icons'
import { Button, FullSpinner, errText, useApi, useToast } from '../components/ui'

export default function Exam() {
  const { id = '' } = useParams()
  const { data: test, error, loading } = useApi<MockTest>(`/tests/${id}`)
  if (loading) return <FullSpinner />
  if (error || !test) {
    return (
      <div className="grid min-h-full place-items-center px-4 text-center">
        <div className="max-w-sm">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-ink-800 text-slate-400">
            <LockIcon width={26} height={26} />
          </div>
          <p className="mt-4 text-slate-200">{error?.message ?? 'Test topilmadi'}</p>
          <Link to="/app" className="mt-5 inline-block rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-ink-950">
            Testlarga qaytish
          </Link>
        </div>
      </div>
    )
  }
  return <ExamRunner key={test.id} test={test} />
}

/* ───────────── Boshlash oynasi ───────────── */

function Intro({ test, busy, onStart }: { test: MockTest; busy: boolean; onStart: () => void }) {
  const total = getKeys(test).length
  const rules =
    test.exam === 'IELTS'
      ? [
          `${test.parts.length} ta passage, ${total} ta savol, ${test.durationMin} daqiqa.`,
          'Taymer serverda ishlaydi — sahifani yopsangiz ham vaqt ketaveradi, javoblar esa saqlanadi.',
          'Gap-fill savollarida so‘z limitiga (ONE WORD / TWO WORDS) e’tibor bering.',
          'Natija IELTS Academic band jadvali bo‘yicha taxminiy hisoblanadi.',
        ]
      : [
          `${test.parts.length} ta qism, ${total} ta savol, ${test.durationMin} daqiqa.`,
          'Taymer serverda ishlaydi — sahifani yopsangiz ham vaqt ketaveradi, javoblar esa saqlanadi.',
          'Natija 75 ballik shkalaga o‘tkaziladi va CEFR darajasi (A2–C1) taxminiy ko‘rsatiladi.',
        ]
  return (
    <div className="grid min-h-full place-items-center px-4 py-10">
      <div className="fade-up w-full max-w-lg rounded-2xl border border-ink-700 bg-ink-900 p-7 shadow-2xl shadow-black/40">
        <Logo to="/app" />
        <span
          className={`mt-6 inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
            test.exam === 'IELTS' ? 'bg-rose-500/15 text-rose-300' : 'bg-emerald-500/15 text-emerald-300'
          }`}
        >
          {test.exam}
        </span>
        <h1 className="mt-2 text-2xl font-bold text-white">{test.title}</h1>
        <div className="mt-3 flex gap-4 text-sm text-slate-400">
          <span className="flex items-center gap-1.5">
            <ClockIcon width={15} height={15} /> {test.durationMin} daqiqa
          </span>
          <span className="flex items-center gap-1.5">
            <BookIcon width={15} height={15} /> {total} ta savol
          </span>
        </div>
        <ul className="mt-5 space-y-2 text-sm text-slate-300">
          {rules.map((r) => (
            <li key={r} className="flex gap-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
              {r}
            </li>
          ))}
        </ul>
        <Button onClick={onStart} loading={busy} className="mt-7 w-full py-3">
          Testni boshlash
        </Button>
        <Link to="/app" className="mt-4 block text-center text-sm text-slate-500 hover:text-slate-300">
          ← Testlar ro‘yxatiga qaytish
        </Link>
      </div>
    </div>
  )
}

/* ───────────── Asosiy test oynasi ───────────── */

const flagsKey = (attemptId: string) => `mockread:flags:${attemptId}`

function ExamRunner({ test }: { test: MockTest }) {
  const navigate = useNavigate()
  const toast = useToast()
  const [params] = useSearchParams()
  const assignmentId = Number(params.get('a')) || null
  const keys = useMemo(() => getKeys(test), [test])

  const [attempt, setAttempt] = useState<{ id: string; deadline: number; offset: number } | null>(null)
  const [starting, setStarting] = useState(false)
  const [answers, setAnswers] = useState<Answers>({})
  const [flagged, setFlagged] = useState<number[]>([])
  const [part, setPart] = useState(0)
  const [now, setNow] = useState(() => Date.now())
  const [fontSize, setFontSize] = useState(16)
  const [split, setSplit] = useState(50)
  const [mobileTab, setMobileTab] = useState<'passage' | 'questions'>('passage')
  const [confirm, setConfirm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'error'>('saved')
  const submitted = useRef(false)
  const dirty = useRef(false)
  const splitRef = useRef<HTMLDivElement>(null)
  const questionsRef = useRef<HTMLDivElement>(null)

  const started = !!attempt

  const start = async () => {
    setStarting(true)
    try {
      const r = await api<AttemptStart>('/attempts', 'POST', { testId: test.id, assignmentId })
      const offset = new Date(r.serverNow).getTime() - Date.now()
      const deadline = new Date(r.startedAt).getTime() + test.durationMin * 60000
      setAnswers(r.answers)
      try {
        setFlagged(JSON.parse(localStorage.getItem(flagsKey(r.attemptId)) ?? '[]'))
      } catch {
        /* ignore */
      }
      setNow(Date.now())
      setAttempt({ id: r.attemptId, deadline, offset })
      if (Object.keys(r.answers).length > 0) toast('Avvalgi urinishingiz davom ettirildi')
    } catch (e) {
      toast(errText(e), 'err')
    } finally {
      setStarting(false)
    }
  }

  const remaining = attempt ? (attempt.deadline - (now + attempt.offset)) / 1000 : test.durationMin * 60

  const submit = useCallback(async () => {
    if (!attempt || submitted.current) return
    submitted.current = true
    setSubmitting(true)
    try {
      await api(`/attempts/${attempt.id}/submit`, 'POST', { answers })
      try {
        localStorage.removeItem(flagsKey(attempt.id))
      } catch {
        /* ignore */
      }
      navigate(`/app/result/${attempt.id}`, { replace: true })
    } catch (e) {
      submitted.current = false
      setSubmitting(false)
      toast(errText(e), 'err')
    }
  }, [answers, attempt, navigate, toast])

  // Taymer
  useEffect(() => {
    if (!started) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [started])

  // Vaqt tugasa — avtomatik topshirish
  useEffect(() => {
    if (started && remaining <= 0) void submit()
  }, [remaining, started, submit])

  // Javoblarni serverga avto-saqlash (2 soniya kechikish bilan)
  useEffect(() => {
    if (!attempt || !dirty.current || submitted.current) return
    setSaveState('saving')
    const t = setTimeout(async () => {
      try {
        await api(`/attempts/${attempt.id}/progress`, 'PUT', { answers })
        dirty.current = false
        setSaveState('saved')
      } catch (e) {
        if (e instanceof ApiError && e.status === 409) {
          submitted.current = true
          navigate(`/app/result/${attempt.id}`, { replace: true })
        } else setSaveState('error')
      }
    }, 2000)
    return () => clearTimeout(t)
  }, [answers, attempt, navigate])

  // Belgilangan savollar — faqat shu brauzerda
  useEffect(() => {
    if (!attempt) return
    try {
      localStorage.setItem(flagsKey(attempt.id), JSON.stringify(flagged))
    } catch {
      /* ignore */
    }
  }, [attempt, flagged])

  // Sahifadan chiqib ketishdan ogohlantirish
  useEffect(() => {
    if (!started) return
    const h = (e: BeforeUnloadEvent) => {
      if (!submitted.current && dirty.current) e.preventDefault()
    }
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [started])

  const onAnswer = useCallback((n: number, v: string) => {
    dirty.current = true
    setAnswers((a) => ({ ...a, [n]: v }))
  }, [])
  const onFlag = useCallback((n: number) => setFlagged((f) => (f.includes(n) ? f.filter((x) => x !== n) : [...f, n])), [])

  const goTo = (n: number) => {
    const k = keys.find((x) => x.n === n)
    if (!k) return
    setPart(k.partIndex)
    setMobileTab('questions')
    setTimeout(() => {
      const el = document.getElementById(`q-${n}`)
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el?.querySelector('input')?.focus({ preventScroll: true })
    }, 60)
  }

  const changePart = (i: number) => {
    setPart(i)
    questionsRef.current?.scrollTo({ top: 0 })
  }

  // Ajratgichni sudrash (desktop)
  const startDrag = (e: React.PointerEvent) => {
    e.preventDefault()
    const box = splitRef.current?.getBoundingClientRect()
    if (!box) return
    const move = (ev: PointerEvent) => {
      const pct = ((ev.clientX - box.left) / box.width) * 100
      setSplit(Math.min(72, Math.max(28, pct)))
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      document.body.style.cursor = ''
    }
    document.body.style.cursor = 'col-resize'
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  if (!started) return <Intro test={test} busy={starting} onStart={start} />

  const answeredCount = keys.filter((k) => answers[k.n]?.trim()).length
  const unanswered = keys.length - answeredCount
  const current = test.parts[part]
  const hasPassage = !!current.passage
  const low = remaining < 300

  return (
    <div className="flex h-full flex-col bg-ink-950">
      {/* ── Yuqori panel ── */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-ink-700 bg-ink-900 px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="hidden sm:block">
            <Logo to="/app" />
          </div>
          <span className="hidden h-6 w-px bg-ink-600 sm:block" />
          <span className="truncate text-sm font-medium text-slate-300">{test.title}</span>
          <span
            className={`hidden text-xs whitespace-nowrap md:inline ${saveState === 'error' ? 'text-rose-300' : 'text-slate-500'}`}
          >
            {saveState === 'saving' ? 'Saqlanmoqda…' : saveState === 'error' ? 'Saqlanmadi — internetni tekshiring' : 'Saqlandi ✓'}
          </span>
        </div>
        <div
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-sm font-bold tabular-nums ${
            low ? 'animate-pulse bg-rose-500/15 text-rose-300' : 'bg-ink-800 text-white'
          }`}
        >
          <ClockIcon width={15} height={15} />
          {formatTime(remaining)}
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden items-center rounded-lg border border-ink-600 md:flex">
            <button onClick={() => setFontSize((s) => Math.max(13, s - 1))} className="px-2.5 py-1 text-xs text-slate-400 hover:text-white">
              A−
            </button>
            <button onClick={() => setFontSize((s) => Math.min(22, s + 1))} className="border-l border-ink-600 px-2.5 py-1 text-sm text-slate-400 hover:text-white">
              A+
            </button>
          </div>
          <button onClick={() => setConfirm(true)} className="rounded-lg bg-cyan-400 px-4 py-1.5 text-sm font-semibold text-ink-950 hover:bg-cyan-300">
            Topshirish
          </button>
        </div>
      </header>

      {/* ── Part sarlavhasi ── */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-ink-700 bg-ink-850 px-3 py-2 sm:px-5">
        <div className="min-w-0">
          <span className="font-semibold text-white">{current.title}</span>
          <span className="ml-2 text-sm text-slate-500">
            {current.groups.map((g) => g.heading.replace('Questions ', '')).join(', ')}
          </span>
        </div>
        {hasPassage && (
          <div className="flex rounded-lg bg-ink-800 p-0.5 text-xs font-medium md:hidden">
            {(['passage', 'questions'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setMobileTab(t)}
                className={`rounded-md px-3 py-1 ${mobileTab === t ? 'bg-ink-600 text-white' : 'text-slate-400'}`}
              >
                {t === 'passage' ? 'Matn' : 'Savollar'}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Asosiy qism ── */}
      <div ref={splitRef} className="flex min-h-0 flex-1" style={{ fontSize }}>
        {/* Matn: barcha qismlar DOM da qoladi — highlightlar yo'qolmaydi */}
        <div
          className={`scroll-thin min-h-0 shrink-0 basis-full overflow-y-auto md:basis-(--split) ${
            hasPassage ? (mobileTab === 'passage' ? 'block' : 'hidden md:block') : 'hidden'
          }`}
          style={{ '--split': `${split}%` } as React.CSSProperties}
        >
          {test.parts.map((p, i) =>
            p.passage ? (
              <div key={p.id} className={`mx-auto max-w-3xl px-5 py-6 sm:px-8 ${i === part ? '' : 'hidden'}`}>
                <PassageView passage={p.passage} testId={test.id} />
              </div>
            ) : null,
          )}
        </div>

        {hasPassage && (
          <div
            onPointerDown={startDrag}
            className="group hidden w-2 shrink-0 cursor-col-resize items-center justify-center bg-ink-900 hover:bg-ink-700 md:flex"
          >
            <span className="h-10 w-0.5 rounded-full bg-ink-500 group-hover:bg-cyan-400" />
          </div>
        )}

        <div
          ref={questionsRef}
          className={`scroll-thin min-h-0 min-w-0 flex-1 overflow-y-auto ${hasPassage && mobileTab === 'passage' ? 'hidden md:block' : 'block'}`}
        >
          <div className={`mx-auto px-5 py-6 sm:px-8 ${hasPassage ? 'max-w-3xl' : 'max-w-4xl'}`} style={{ fontSize: '0.92em' }}>
            {current.groups.map((g) => (
              <QuestionGroupView key={g.heading} group={g} answers={answers} flagged={flagged} onAnswer={onAnswer} onFlag={onFlag} />
            ))}
            <div className="flex justify-between pb-4">
              <button
                disabled={part === 0}
                onClick={() => changePart(part - 1)}
                className="flex items-center gap-1.5 rounded-lg border border-ink-600 px-4 py-2 text-sm text-slate-300 hover:bg-ink-800 disabled:opacity-30"
              >
                <ArrowLeft width={15} height={15} /> Oldingi
              </button>
              {part < test.parts.length - 1 ? (
                <button
                  onClick={() => changePart(part + 1)}
                  className="flex items-center gap-1.5 rounded-lg bg-ink-700 px-4 py-2 text-sm font-medium text-white hover:bg-ink-600"
                >
                  Keyingi <ArrowRight width={15} height={15} />
                </button>
              ) : (
                <button onClick={() => setConfirm(true)} className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-ink-950 hover:bg-cyan-300">
                  Topshirish
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Pastki navigatsiya ── */}
      <footer className="scroll-thin shrink-0 overflow-x-auto border-t border-ink-700 bg-ink-900 px-3 py-2.5">
        <div className="flex min-w-max items-center gap-4">
          {test.parts.map((p, i) => {
            const pk = keys.filter((k) => k.partIndex === i)
            const done = pk.filter((k) => answers[k.n]?.trim()).length
            return (
              <div key={p.id} className="flex items-center gap-2">
                <button
                  onClick={() => changePart(i)}
                  className={`rounded-md px-2 py-1 text-xs font-semibold whitespace-nowrap ${
                    i === part ? 'bg-cyan-400/15 text-cyan-300' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {p.title} <span className="font-normal text-slate-500">{done}/{pk.length}</span>
                </button>
                <div className="flex gap-1">
                  {pk.map((k) => {
                    const a = !!answers[k.n]?.trim()
                    const f = flagged.includes(k.n)
                    return (
                      <button
                        key={k.n}
                        onClick={() => goTo(k.n)}
                        className={`relative h-7 w-7 rounded-md text-[11px] font-semibold transition ${
                          a ? 'bg-cyan-500/80 text-ink-950' : 'bg-ink-700 text-slate-400 hover:bg-ink-600'
                        } ${i === part ? '' : 'opacity-60'}`}
                      >
                        {k.n}
                        {f && <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border-2 border-ink-900 bg-amber-400" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
          <span className="ml-auto pl-4 text-xs whitespace-nowrap text-slate-500">
            Javob berildi: <b className="text-slate-300">{answeredCount}</b>/{keys.length}
          </span>
        </div>
      </footer>

      {/* ── Tasdiqlash oynasi ── */}
      {confirm && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => setConfirm(false)}>
          <div className="fade-up w-full max-w-sm rounded-2xl border border-ink-600 bg-ink-900 p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-white">Testni topshirasizmi?</h3>
            <p className="mt-2 text-sm text-slate-400">
              {unanswered > 0 ? (
                <>
                  <b className="text-amber-300">{unanswered} ta</b> savolga javob berilmagan.
                </>
              ) : (
                'Barcha savollarga javob berdingiz.'
              )}
              {flagged.length > 0 && (
                <span className="mt-1 flex items-center gap-1.5 text-amber-300/90">
                  <FlagIcon width={13} height={13} /> {flagged.length} ta savol belgilangan.
                </span>
              )}
            </p>
            <p className="mt-1 text-sm text-slate-500">Qolgan vaqt: {formatTime(remaining)}</p>
            <div className="mt-5 flex gap-2.5">
              <button onClick={() => setConfirm(false)} className="flex-1 rounded-xl border border-ink-600 py-2.5 text-sm font-medium text-slate-200 hover:bg-ink-800">
                Qaytish
              </button>
              <Button onClick={() => void submit()} loading={submitting} className="flex-1">
                Ha, topshirish
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
