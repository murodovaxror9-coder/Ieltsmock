import crypto from 'node:crypto'
import { db, fullName, getTestRow, getUserById, iso, now, parseTest, type TestRow } from '../db.ts'
import { reviewAnswers, scoreTest } from '../../../shared/scoring.ts'
import type { Answers, AttemptResult, AttemptSummary, QuestionExplanation } from '../../../shared/types.ts'
import { buildAttemptTypeBreakdown } from './analytics.ts'
import { onAttemptFinished } from './gamification.ts'
import { escapeHtml, notify } from './notify.ts'

export interface AttemptRow {
  id: string
  user_id: number
  test_id: string
  assignment_id: number | null
  started_at: number
  finished_at: number | null
  answers: string
  correct: number | null
  total: number | null
  grade: string | null
  scaled: number | null
  time_spent_sec: number | null
}

/** Taymer tugagandan keyin qabul qilinadigan qo'shimcha vaqt (tarmoq kechikishi uchun) */
const GRACE_MS = 90 * 1000

export const getAttempt = async (id: string) => (await db.prepare('SELECT * FROM attempts WHERE id = ?').get(id)) as AttemptRow | undefined

export const deadlineOf = (a: AttemptRow, t: TestRow) => a.started_at + t.duration_min * 60 * 1000

/** Javoblarni tozalash: faqat raqamli kalitlar, qisqa satrlar */
export const sanitizeAnswers = (raw: unknown): Answers => {
  const out: Answers = {}
  if (!raw || typeof raw !== 'object') return out
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const n = Number(k)
    if (Number.isInteger(n) && n > 0 && n < 500 && typeof v === 'string' && v.trim()) out[n] = v.slice(0, 80)
  }
  return out
}

/** Urinishni yakunlash va baholash */
export const finalizeAttempt = async (a: AttemptRow, answers: Answers, finishedAt = now()) => {
  const row = (await getTestRow(a.test_id))!
  const test = parseTest(row)
  const r = scoreTest(test, answers)
  const deadline = deadlineOf(a, row)
  const end = Math.min(finishedAt, deadline)
  await db
    .prepare(
      `UPDATE attempts SET finished_at = ?, answers = ?, correct = ?, total = ?, grade = ?, scaled = ?, time_spent_sec = ?
     WHERE id = ? AND finished_at IS NULL`,
    )
    .run(end, JSON.stringify(answers), r.correct, r.total, r.grade, r.scaled ?? null, Math.round((end - a.started_at) / 1000), a.id)
  void onAttemptFinished(a.user_id, a.test_id, r.correct, r.total)
  return (await getAttempt(a.id))!
}

/**
 * Test boshlash. Shu test bo'yicha tugallanmagan urinish bo'lsa — davom ettiriladi.
 * Muddati o'tib ketgan urinishlar saqlangan javoblar bilan avtomatik yakunlanadi.
 */
export const startAttempt = async (userId: number, test: TestRow, assignmentId: number | null) => {
  const open = (await db
    .prepare('SELECT * FROM attempts WHERE user_id = ? AND test_id = ? AND assignment_id IS ? AND finished_at IS NULL ORDER BY started_at DESC')
    .all(userId, test.id, assignmentId)) as AttemptRow[]
  for (const a of open) {
    if (deadlineOf(a, test) + GRACE_MS > now()) return a
    await finalizeAttempt(a, JSON.parse(a.answers), deadlineOf(a, test))
  }
  const id = crypto.randomBytes(9).toString('base64url')
  await db.prepare('INSERT INTO attempts (id, user_id, test_id, assignment_id, started_at) VALUES (?, ?, ?, ?, ?)').run(
    id,
    userId,
    test.id,
    assignmentId,
    now(),
  )
  return (await getAttempt(id))!
}

export const isLate = (a: AttemptRow, t: TestRow) => now() > deadlineOf(a, t) + GRACE_MS

/** Diqqat: barcha chaqiruv joylarida `a.test_title`/`a.exam` JOIN orqali oldindan beriladi */
export const toSummary = (a: AttemptRow & { test_title: string; exam: string }): AttemptSummary => ({
  id: a.id,
  testId: a.test_id,
  testTitle: a.test_title,
  exam: a.exam as AttemptSummary['exam'],
  correct: a.correct ?? 0,
  total: a.total ?? 0,
  grade: a.grade ?? '—',
  scaled: a.scaled,
  timeSpentSec: a.time_spent_sec ?? 0,
  finishedAt: iso(a.finished_at)!,
})

export const buildResult = async (a: AttemptRow): Promise<AttemptResult> => {
  const row = (await getTestRow(a.test_id))!
  const test = parseTest(row)
  const answers = JSON.parse(a.answers) as Answers
  const score = scoreTest(test, answers)
  const u = (await getUserById(a.user_id))!
  const explRows = (await db.prepare('SELECT * FROM question_explanations WHERE test_id = ?').all(a.test_id)) as {
    n: number
    explanation: string | null
    evidence: string | null
    difficulty: string | null
    tags: string
  }[]
  const explanations: Record<number, QuestionExplanation> = {}
  for (const e of explRows) {
    explanations[e.n] = {
      n: e.n,
      explanation: e.explanation,
      evidence: e.evidence,
      difficulty: e.difficulty as QuestionExplanation['difficulty'],
      tags: JSON.parse(e.tags || '[]'),
    }
  }
  return {
    ...toSummary({ ...a, test_title: row.title, exam: row.exam }),
    user: { id: u.id, firstName: u.first_name, lastName: u.last_name },
    byPart: score.byPart,
    review: reviewAnswers(test, answers),
    byType: buildAttemptTypeBreakdown(test, answers),
    explanations,
  }
}

/** Natijani talabaga (va topshiriq bo'lsa — o'qituvchiga) Telegramda yuborish */
export const notifyResult = async (a: AttemptRow) => {
  const u = await getUserById(a.user_id)
  const t = await getTestRow(a.test_id)
  if (!u || !t) return
  const label = t.exam === 'IELTS' ? `Band <b>${a.grade}</b>` : `Daraja <b>${a.grade}</b> (${a.scaled}/75)`
  void notify(
    u.telegram_id,
    `✅ <b>${escapeHtml(t.title)}</b>\n${label} · ${a.correct}/${a.total} to‘g‘ri\n⏱ ${Math.round((a.time_spent_sec ?? 0) / 60)} daqiqa`,
  )
  if (a.assignment_id) {
    const teacher = (await db
      .prepare(
        `SELECT u.telegram_id, g.name FROM assignments asg
         JOIN study_groups g ON g.id = asg.group_id
         JOIN users u ON u.id = COALESCE(g.teacher_id, asg.created_by)
         WHERE asg.id = ?`,
      )
      .get(a.assignment_id)) as { telegram_id: string; name: string } | undefined
    if (teacher) {
      void notify(
        teacher.telegram_id,
        `📥 <b>${escapeHtml(fullName(u))}</b> (${escapeHtml(teacher.name)}) topshiriqni bajardi:\n${escapeHtml(t.title)} — ${label}`,
      )
    }
  }
}
