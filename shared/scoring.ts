import type { Answers, ExamType, MockTest, QuestionGroup } from './types'

export interface QuestionKey {
  n: number
  partIndex: number
  /** Qabul qilinadigan javoblar */
  accepted: string[]
}

const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[.,;:!?"]+$/g, '')
    .replace(/^[.,;:!?"]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()

const groupKeys = (g: QuestionGroup, partIndex: number): QuestionKey[] => {
  if (g.type === 'gap') {
    return Object.entries(g.answers).map(([n, acc]) => ({ n: Number(n), partIndex, accepted: acc }))
  }
  return g.questions.map((q) => ({ n: q.n, partIndex, accepted: [q.answer] }))
}

export const getKeys = (test: MockTest): QuestionKey[] =>
  test.parts
    .flatMap((p, i) => p.groups.flatMap((g) => groupKeys(g, i)))
    .sort((a, b) => a.n - b.n)

export const questionNumbers = (test: MockTest, partIndex?: number) =>
  getKeys(test)
    .filter((k) => partIndex === undefined || k.partIndex === partIndex)
    .map((k) => k.n)

export const isCorrect = (key: QuestionKey, value: string | undefined) => {
  if (!value) return false
  const v = normalize(value)
  return key.accepted.some((a) => normalize(a) === v)
}

/** IELTS Academic Reading taxminiy band jadvali (40 savol) */
const IELTS_BANDS: [number, string][] = [
  [39, '9.0'],
  [37, '8.5'],
  [35, '8.0'],
  [33, '7.5'],
  [30, '7.0'],
  [27, '6.5'],
  [23, '6.0'],
  [19, '5.5'],
  [15, '5.0'],
  [13, '4.5'],
  [10, '4.0'],
  [8, '3.5'],
  [6, '3.0'],
  [4, '2.5'],
  [2, '2.0'],
  [1, '1.0'],
  [0, '0'],
]

export const ieltsBand = (correct: number, total: number) => {
  // 40 dan farqli testlar uchun proporsional hisob
  const scaled = Math.round((correct / total) * 40)
  return IELTS_BANDS.find(([min]) => scaled >= min)?.[1] ?? '0'
}

/** CEFR Multilevel: 75 ballik shkala va daraja (taxminiy) */
export const cefrScaled = (correct: number, total: number) => Math.round((correct / total) * 75)

export const cefrLevel = (scaled: number) => {
  if (scaled >= 65) return 'C1'
  if (scaled >= 51) return 'B2'
  if (scaled >= 38) return 'B1'
  return 'A2'
}

export interface ScoreResult {
  correct: number
  total: number
  grade: string
  scaled?: number
  byPart: { title: string; correct: number; total: number }[]
}

export const scoreTest = (test: MockTest, answers: Answers): ScoreResult => {
  const keys = getKeys(test)
  const correct = keys.filter((k) => isCorrect(k, answers[k.n])).length
  const total = keys.length
  const byPart = test.parts.map((p, i) => {
    const pk = keys.filter((k) => k.partIndex === i)
    return { title: p.title, total: pk.length, correct: pk.filter((k) => isCorrect(k, answers[k.n])).length }
  })
  return { correct, total, byPart, ...gradeFor(test.exam, correct, total) }
}

export const gradeFor = (exam: ExamType, correct: number, total: number) => {
  if (exam === 'IELTS') return { grade: ieltsBand(correct, total) }
  const scaled = cefrScaled(correct, total)
  return { grade: cefrLevel(scaled), scaled }
}

/** Javoblarsiz nusxa — klientga yuborish uchun (ko'chirib olishning oldini oladi) */
export const stripAnswers = (test: MockTest): MockTest => ({
  ...test,
  parts: test.parts.map((p) => ({
    ...p,
    groups: p.groups.map((g) => {
      if (g.type === 'gap') {
        return { ...g, answers: Object.fromEntries(Object.keys(g.answers).map((k) => [k, [] as string[]])) }
      }
      if (g.type === 'mcq') return { ...g, questions: g.questions.map((q) => ({ ...q, answer: '' })) }
      return { ...g, questions: g.questions.map((q) => ({ ...q, answer: '' })) }
    }),
  })),
})

export const reviewAnswers = (test: MockTest, answers: Answers) =>
  getKeys(test).map((k) => ({
    n: k.n,
    partIndex: k.partIndex,
    value: answers[k.n] ?? '',
    accepted: k.accepted,
    ok: isCorrect(k, answers[k.n]),
  }))

/** MCQ javobi: options massividagi indeksga mos harf (frontend shu konventsiyada yuboradi) */
const MCQ_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
const TFNG_VALUES = ['TRUE', 'FALSE', 'NOT GIVEN']
const YNNG_VALUES = ['YES', 'NO', 'NOT GIVEN']

/** Test JSON tuzilmasini tekshirish (admin panel uchun). Xatolar ro'yxatini qaytaradi. */
export const validateTest = (t: unknown): string[] => {
  const errs: string[] = []
  const test = t as MockTest
  if (!test || typeof test !== 'object') return ['Test obyekt bo\'lishi kerak']
  if (!test.id || !/^[a-z0-9-]+$/.test(test.id)) errs.push('id: faqat kichik harf, raqam va "-" (masalan ielts-academic-2)')
  if (test.exam !== 'IELTS' && test.exam !== 'CEFR') errs.push('exam: "IELTS" yoki "CEFR"')
  if (!test.title) errs.push('title kerak')
  if (typeof test.description !== 'string') errs.push('description: matn bo\'lishi kerak')
  if (!Number.isFinite(test.durationMin) || test.durationMin < 1) errs.push('durationMin: musbat son')
  if (!Array.isArray(test.parts) || test.parts.length === 0) {
    errs.push('parts: kamida bitta qism kerak')
    return errs
  }
  const types = ['tfng', 'ynng', 'mcq', 'gap', 'matching']
  test.parts.forEach((p, pi) => {
    if (!p.id || !p.title) errs.push(`parts[${pi}]: id va title kerak`)
    if (!Array.isArray(p.groups) || !p.groups.length) errs.push(`parts[${pi}].groups bo'sh`)
    p.groups?.forEach((g, gi) => {
      const at = `parts[${pi}].groups[${gi}]`
      if (!types.includes(g.type)) {
        errs.push(`${at}.type noto'g'ri: ${String((g as { type: string }).type)}`)
        return
      }
      if (g.type === 'gap') {
        const ph = [...g.content.matchAll(/\{\{(\d+)\}\}/g)].map((m) => m[1]).sort((a, b) => Number(a) - Number(b))
        const an = Object.keys(g.answers ?? {}).sort((a, b) => Number(a) - Number(b))
        if (ph.join(',') !== an.join(',')) {
          errs.push(`${at}: {{n}} joylar (${ph.join(',')}) va answers kalitlari (${an.join(',')}) mos emas`)
        }
        Object.entries(g.answers ?? {}).forEach(([n, acc]) => {
          if (!Array.isArray(acc) || acc.length === 0 || !acc.every((a) => typeof a === 'string' && a.trim())) {
            errs.push(`${at}: answers[${n}] — kamida bitta matnli javobdan iborat massiv bo'lishi kerak`)
          }
        })
        return
      }
      if (!Array.isArray(g.questions) || !g.questions.length) {
        errs.push(`${at}.questions: kamida bitta savol kerak`)
        return
      }
      if (g.type === 'mcq') {
        g.questions.forEach((q) => {
          if (!Array.isArray(q.options) || q.options.length < 2) {
            errs.push(`${at}: ${q.n}-savolda kamida 2 ta variant (options) kerak`)
            return
          }
          const valid = MCQ_LETTERS.slice(0, q.options.length)
          if (!valid.includes(q.answer)) {
            errs.push(`${at}: ${q.n}-savol javobi (${q.answer}) variantlar orasida yo'q (${valid.join('/')})`)
          }
        })
      } else if (g.type === 'tfng' || g.type === 'ynng') {
        const allowed = g.type === 'tfng' ? TFNG_VALUES : YNNG_VALUES
        g.questions.forEach((q) => {
          if (!allowed.includes(q.answer)) errs.push(`${at}: ${q.n}-savol javobi (${q.answer}) ${allowed.join('/')} dan biri bo'lishi kerak`)
        })
      } else if (g.type === 'matching') {
        const keys = (g.options ?? []).map((o) => o.key)
        if (!g.options?.length) errs.push(`${at}.options bo'sh`)
        g.questions.forEach((q) => {
          if (!keys.includes(q.answer)) errs.push(`${at}: ${q.n}-savol javobi (${q.answer}) options kalitlari orasida yo'q (${keys.join('/')})`)
        })
      }
      g.questions.forEach((q) => {
        if (!q.answer) errs.push(`${at}: ${q.n}-savolda answer yo'q`)
      })
    })
  })
  const ns = getKeys(test).map((k) => k.n)
  if (ns.length === 0) errs.push('Testda kamida bitta savol bo\'lishi kerak')
  const seen = new Set<number>()
  ns.forEach((n) => {
    if (seen.has(n)) errs.push(`Savol raqami takrorlangan: ${n}`)
    seen.add(n)
  })
  const bad = ns.findIndex((n, i) => n !== i + 1)
  if (bad !== -1) errs.push(`Savol raqamlari 1 dan ketma-ket bo'lishi kerak (muammo: ${ns[bad]})`)
  return errs
}
