import { db } from '../db.ts'
import { getKeys, isCorrect } from '../../../shared/scoring.ts'
import type { MockTest, ProgressPoint, QuestionTypeBreakdown, StudentAnalytics } from '../../../shared/types.ts'

const ASIA_OFFSET = 5 * 3600000
const dateOf = (ms: number) => new Date(ms + ASIA_OFFSET).toISOString().slice(0, 10)

const typeMap = (test: MockTest) => {
  const m = new Map<number, string>()
  for (const p of test.parts) {
    for (const g of p.groups) {
      if (g.type === 'gap') Object.keys(g.answers).forEach((n) => m.set(Number(n), 'gap'))
      else g.questions.forEach((q) => m.set(q.n, g.type))
    }
  }
  return m
}

interface AttemptRowForAnalytics {
  test_id: string
  answers: string
  correct: number
  total: number
  grade: string
  scaled: number | null
  time_spent_sec: number
  finished_at: number
  exam: string
  test_data: string
}

/** Talaba uchun agregatsiyalangan analitika — oxirgi 60 ta urinish bo'yicha (test JSON'dan qayta hisoblanadi) */
export const buildStudentAnalytics = async (userId: number, from?: number, to?: number): Promise<StudentAnalytics> => {
  const clauses = ['a.user_id = @userId', 'a.finished_at IS NOT NULL']
  // Diqqat: libSQL named-parametrlarda obyekt kalitlari soni SQL'dagi placeholderlar soniga
  // ANIQ mos kelishini talab qiladi — shuning uchun faqat so'rovda ishlatilgan kalitlar beriladi.
  const args: Record<string, unknown> = { userId }
  if (from) {
    clauses.push('a.finished_at >= @from')
    args.from = from
  }
  if (to) {
    clauses.push('a.finished_at <= @to')
    args.to = to
  }
  const rows = (await db
    .prepare(
      `SELECT a.test_id, a.answers, a.correct, a.total, a.grade, a.scaled, a.time_spent_sec, a.finished_at, t.exam, t.data test_data
       FROM attempts a JOIN tests t ON t.id = a.test_id
       WHERE ${clauses.join(' AND ')} ORDER BY a.finished_at DESC LIMIT 60`,
    )
    .all(args)) as AttemptRowForAnalytics[]

  const byType = new Map<string, { correct: number; total: number }>()
  let correctTotal = 0
  let incorrectTotal = 0
  let unansweredTotal = 0
  let timeSum = 0
  const ieltsProgress: ProgressPoint[] = []
  const cefrProgress: ProgressPoint[] = []

  for (const r of rows) {
    const test = JSON.parse(r.test_data) as MockTest
    const answers = JSON.parse(r.answers) as Record<number, string>
    const tMap = typeMap(test)
    for (const k of getKeys(test)) {
      const val = answers[k.n]
      const type = tMap.get(k.n) ?? 'unknown'
      const bucket = byType.get(type) ?? { correct: 0, total: 0 }
      bucket.total++
      if (!val?.trim()) unansweredTotal++
      else if (isCorrect(k, val)) {
        bucket.correct++
        correctTotal++
      } else incorrectTotal++
      byType.set(type, bucket)
    }
    timeSum += r.time_spent_sec ?? 0
    const pct = r.total ? Math.round((r.correct / r.total) * 100) : 0
    const point: ProgressPoint = { date: dateOf(r.finished_at), grade: r.grade, scaled: r.scaled, pct }
    if (r.exam === 'IELTS') ieltsProgress.push(point)
    else cefrProgress.push(point)
  }

  const byTypeArr: QuestionTypeBreakdown[] = [...byType.entries()].map(([type, v]) => ({ type, ...v }))
  // Diqqat: namuna yetarli (>=3) VA aniqlik haqiqatan past/yuqori bo'lgandagina "zaif"/"kuchli" deb belgilanadi —
  // aks holda barcha turlar bir xil (masalan 0%) bo'lganda ham ba'zilari noto'g'ri "kuchli" ko'rinib qolardi.
  const ranked = byTypeArr.filter((t) => t.total >= 3).sort((a, b) => a.correct / a.total - b.correct / b.total)
  const weakTypes = ranked
    .slice(0, 2)
    .filter((t) => t.correct / t.total < 0.6)
    .map((t) => t.type)
  const strongTypes = ranked
    .slice(-2)
    .reverse()
    .filter((t) => t.correct / t.total >= 0.7 && !weakTypes.includes(t.type))
    .map((t) => t.type)

  const totalQ = correctTotal + incorrectTotal + unansweredTotal
  return {
    totalAttempts: rows.length,
    accuracyPct: totalQ ? Math.round((correctTotal / totalQ) * 100) : 0,
    avgTimeSec: rows.length ? Math.round(timeSum / rows.length) : 0,
    ieltsProgress: ieltsProgress.reverse(),
    cefrProgress: cefrProgress.reverse(),
    byType: byTypeArr,
    weakTypes,
    strongTypes,
    correctTotal,
    incorrectTotal,
    unansweredTotal,
  }
}

/** Bitta urinish uchun savol-turi bo'yicha taqsimot (natija sahifasi uchun) */
export const buildAttemptTypeBreakdown = (test: MockTest, answers: Record<number, string>): QuestionTypeBreakdown[] => {
  const tMap = typeMap(test)
  const byType = new Map<string, { correct: number; total: number }>()
  for (const k of getKeys(test)) {
    const type = tMap.get(k.n) ?? 'unknown'
    const bucket = byType.get(type) ?? { correct: 0, total: 0 }
    bucket.total++
    if (isCorrect(k, answers[k.n])) bucket.correct++
    byType.set(type, bucket)
  }
  return [...byType.entries()].map(([type, v]) => ({ type, ...v }))
}
