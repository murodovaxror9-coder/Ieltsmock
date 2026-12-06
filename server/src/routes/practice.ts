import { Router } from 'express'
import { z } from 'zod'
import { HttpError, requireAuth } from '../auth.ts'
import { db, hasFullAccess, now, parseTest, type TestRow, type UserRow } from '../db.ts'
import { getKeys, isCorrect, stripAnswers } from '../../../shared/scoring.ts'
import { addXp, bumpStreak, todayStr } from '../lib/gamification.ts'
import type { Answers, DailyPractice, DailyPracticeStatus, ExamType, MockTest, QuestionGroup } from '../../../shared/types.ts'

const r = Router()
r.use(requireAuth)

interface PracticeItems {
  testId: string
  partIndex: number
  ns: number[]
}

const MIN_Q = 5
const MAX_Q = 10

/** Foydalanuvchi uchun bugungi mashqni tanlab, passage + guruhlarni to'liq saqlab oladi (bo'lak savol emas) */
const generate = async (user: UserRow, exam: ExamType | undefined): Promise<PracticeItems | null> => {
  const full = await hasFullAccess(user)
  const where = ['published = 1', 'archived = 0']
  const args: Record<string, unknown> = {}
  if (exam) {
    where.push('exam = @exam')
    args.exam = exam
  }
  if (!full) where.push('is_free = 1')
  const rows = (await db.prepare(`SELECT id, data FROM tests WHERE ${where.join(' AND ')}`).all(args)) as { id: string; data: string }[]
  if (!rows.length) return null

  for (let attempt = 0; attempt < 20; attempt++) {
    const row = rows[Math.floor(Math.random() * rows.length)]
    const test = JSON.parse(row.data) as MockTest
    const candidates = test.parts.map((_, i) => i).filter((i) => test.parts[i].groups.length > 0)
    if (!candidates.length) continue
    const partIndex = candidates[Math.floor(Math.random() * candidates.length)]
    const groups = test.parts[partIndex].groups
    const order = [...groups.keys()].sort(() => Math.random() - 0.5)
    const ns: number[] = []
    for (const gi of order) {
      const g = groups[gi]
      const gNs = g.type === 'gap' ? Object.keys(g.answers).map(Number) : g.questions.map((q) => q.n)
      if (ns.length + gNs.length > MAX_Q && ns.length >= MIN_Q) continue
      ns.push(...gNs)
      if (ns.length >= MIN_Q) break
    }
    if (ns.length >= MIN_Q) return { testId: row.id, partIndex, ns: ns.sort((a, b) => a - b) }
  }
  return null
}

const groupNs = (g: QuestionGroup): number[] => (g.type === 'gap' ? Object.keys(g.answers).map(Number) : g.questions.map((q) => q.n))

const toDailyPractice = (
  date: string,
  testRow: TestRow,
  items: PracticeItems,
  state: { completed: boolean; answers: Answers; correct: number | null; total: number | null; xpEarned: number | null },
): DailyPractice => {
  const test = stripAnswers(parseTest(testRow))
  const part = test.parts[items.partIndex]
  const groups = part.groups.filter((g) => groupNs(g).every((n) => items.ns.includes(n)))
  return {
    date,
    testId: testRow.id,
    testTitle: testRow.title,
    exam: testRow.exam,
    partTitle: part.title,
    passage: part.passage,
    groups,
    answers: state.answers,
    completed: state.completed,
    correct: state.correct,
    total: state.total,
    xpEarned: state.xpEarned,
  }
}

r.get('/me/daily-practice', async (req, res) => {
  const u = req.user!
  const date = todayStr()
  const exam = req.query.exam === 'IELTS' || req.query.exam === 'CEFR' ? (req.query.exam as ExamType) : undefined

  let row = (await db.prepare('SELECT * FROM daily_practices WHERE user_id = ? AND date = ?').get(u.id, date)) as
    | { id: number; items: string }
    | undefined

  if (!row) {
    const picked = await generate(u, exam)
    if (!picked) throw new HttpError(404, 'Hozircha mos savollar topilmadi')
    const info = await db
      .prepare('INSERT INTO daily_practices (user_id, date, items, created_at) VALUES (?, ?, ?, ?)')
      .run(u.id, date, JSON.stringify(picked), now())
    row = { id: info.lastInsertRowid, items: JSON.stringify(picked) }
  }
  const items = JSON.parse(row.items) as PracticeItems
  const testRow = (await db.prepare('SELECT * FROM tests WHERE id = ?').get(items.testId)) as TestRow | undefined
  if (!testRow) throw new HttpError(404, 'Test topilmadi')

  const pa = (await db
    .prepare('SELECT answers, correct, total, xp_earned FROM practice_attempts WHERE daily_practice_id = ? AND finished_at IS NOT NULL ORDER BY id DESC LIMIT 1')
    .get(row.id)) as { answers: string; correct: number; total: number; xp_earned: number } | undefined

  res.json(
    toDailyPractice(date, testRow, items, {
      completed: !!pa,
      answers: pa ? JSON.parse(pa.answers) : {},
      correct: pa?.correct ?? null,
      total: pa?.total ?? null,
      xpEarned: pa?.xp_earned ?? null,
    }),
  )
})

r.post('/me/daily-practice/submit', async (req, res) => {
  const u = req.user!
  const date = todayStr()
  const body = z.object({ answers: z.record(z.string(), z.string()) }).parse(req.body)

  const row = (await db.prepare('SELECT * FROM daily_practices WHERE user_id = ? AND date = ?').get(u.id, date)) as
    | { id: number; items: string }
    | undefined
  if (!row) throw new HttpError(400, 'Avval /daily-practice orqali bugungi mashqni oling')
  const items = JSON.parse(row.items) as PracticeItems
  const testRow = (await db.prepare('SELECT data FROM tests WHERE id = ?').get(items.testId)) as { data: string } | undefined
  if (!testRow) throw new HttpError(404, 'Test topilmadi')
  const test = JSON.parse(testRow.data) as MockTest
  const answers: Answers = {}
  for (const [k, v] of Object.entries(body.answers)) {
    const n = Number(k)
    if (items.ns.includes(n)) answers[n] = v.slice(0, 80)
  }
  const keys = getKeys(test).filter((k) => items.ns.includes(k.n))
  const correct = keys.filter((k) => isCorrect(k, answers[k.n])).length
  const total = keys.length

  const already = await db
    .prepare('SELECT 1 FROM practice_attempts WHERE daily_practice_id = ? AND finished_at IS NOT NULL')
    .get(row.id)

  let xpEarned = 0
  let streak = { current: u.streak_current, longest: u.streak_longest }
  if (!already) {
    xpEarned = correct * 5 + (total > 0 && correct === total ? 20 : 0)
    await addXp(u.id, xpEarned)
    const bumped = await bumpStreak(u)
    streak = { current: bumped.current, longest: bumped.longest }
  }
  await db
    .prepare('INSERT INTO practice_attempts (daily_practice_id, user_id, answers, correct, total, xp_earned, finished_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .run(row.id, u.id, JSON.stringify(answers), correct, total, xpEarned, now(), now())

  res.json({ correct, total, xpEarned, streak })
})

r.get('/me/daily-practice/status', async (req, res) => {
  const u = req.user!
  const privacy = (await db.prepare('SELECT daily_practice_reminders FROM user_privacy_settings WHERE user_id = ?').get(u.id)) as
    | { daily_practice_reminders: number }
    | undefined
  const since = todayStr(now() - 13 * 86400000)
  const history = (await db
    .prepare(
      `SELECT dp.date, (SELECT 1 FROM practice_attempts pa WHERE pa.daily_practice_id = dp.id AND pa.finished_at IS NOT NULL LIMIT 1) done
       FROM daily_practices dp WHERE dp.user_id = ? AND dp.date >= ? ORDER BY dp.date`,
    )
    .all(u.id, since)) as { date: string; done: number | null }[]

  const status: DailyPracticeStatus = {
    streakCurrent: u.streak_current,
    streakLongest: u.streak_longest,
    xp: u.xp,
    dailyGoal: u.daily_goal,
    history: history.map((h) => ({ date: h.date, completed: !!h.done })),
    dailyPracticeReminders: privacy ? !!privacy.daily_practice_reminders : true,
  }
  res.json(status)
})

r.get('/me/settings', async (req, res) => {
  const u = req.user!
  const current = (await db.prepare('SELECT * FROM user_privacy_settings WHERE user_id = ?').get(u.id)) as
    | { show_on_leaderboard: number; daily_practice_reminders: number }
    | undefined
  res.json({
    showOnLeaderboard: current ? !!current.show_on_leaderboard : true,
    dailyPracticeReminders: current ? !!current.daily_practice_reminders : true,
  })
})

r.patch('/me/settings', async (req, res) => {
  const u = req.user!
  const body = z
    .object({ dailyPracticeReminders: z.boolean().optional(), showOnLeaderboard: z.boolean().optional() })
    .parse(req.body)
  const current = (await db.prepare('SELECT * FROM user_privacy_settings WHERE user_id = ?').get(u.id)) as
    | { show_on_leaderboard: number; daily_practice_reminders: number }
    | undefined
  const next = {
    show_on_leaderboard: body.showOnLeaderboard ?? (current ? !!current.show_on_leaderboard : true),
    daily_practice_reminders: body.dailyPracticeReminders ?? (current ? !!current.daily_practice_reminders : true),
  }
  await db
    .prepare(
      `INSERT INTO user_privacy_settings (user_id, show_on_leaderboard, daily_practice_reminders) VALUES (?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET show_on_leaderboard = ?, daily_practice_reminders = ?`,
    )
    .run(u.id, next.show_on_leaderboard ? 1 : 0, next.daily_practice_reminders ? 1 : 0, next.show_on_leaderboard ? 1 : 0, next.daily_practice_reminders ? 1 : 0)
  res.json({ ok: true })
})

export default r
