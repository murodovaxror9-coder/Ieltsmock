import { Router } from 'express'
import { z } from 'zod'
import { HttpError, requireAuth } from '../auth.ts'
import { db, fullName, getTestRow, hasFullAccess, iso, now, parseTest, toTestMeta, type TestRow } from '../db.ts'
import {
  buildResult,
  deadlineOf,
  finalizeAttempt,
  getAttempt,
  isLate,
  notifyResult,
  sanitizeAnswers,
  startAttempt,
  toSummary,
  type AttemptRow,
} from '../lib/attempts.ts'
import { joinGroupByCode } from '../lib/groups.ts'
import { stripAnswers } from '../../../shared/scoring.ts'

const r = Router()
r.use(requireAuth)

const canOpenTest = (t: TestRow | undefined, full: boolean, role: string): t is TestRow =>
  !!t && (role === 'ADMIN' || (!t.archived && !!t.published && (!!t.is_free || full)))

/* ───────────── Testlar ───────────── */

r.get('/tests', async (req, res) => {
  const u = req.user!
  const full = await hasFullAccess(u)
  const rows = (await db.prepare('SELECT * FROM tests WHERE published = 1 AND archived = 0 ORDER BY exam, created_at').all()) as TestRow[]
  const stats = (await db
    .prepare(
      `SELECT test_id, COUNT(*) n,
        MAX(CASE WHEN grade GLOB '[0-9]*' THEN CAST(grade AS REAL) END) best_band,
        MAX(scaled) best_scaled
       FROM attempts WHERE user_id = ? AND finished_at IS NOT NULL GROUP BY test_id`,
    )
    .all(u.id)) as { test_id: string; n: number; best_band: number | null; best_scaled: number | null }[]
  const result = []
  for (const t of rows) {
    const s = stats.find((x) => x.test_id === t.id)
    let best: string | null = null
    if (s) {
      if (t.exam === 'IELTS' && s.best_band !== null) best = s.best_band.toFixed(1)
      if (t.exam === 'CEFR' && s.best_scaled !== null) {
        best = (
          (await db
            .prepare('SELECT grade FROM attempts WHERE user_id = ? AND test_id = ? AND scaled = ? LIMIT 1')
            .get(u.id, t.id, s.best_scaled)) as { grade: string }
        ).grade
      }
    }
    result.push({ ...toTestMeta(t), locked: !t.is_free && !full, best, attemptsCount: s?.n ?? 0 })
  }
  res.json(result)
})

r.get('/tests/:id', async (req, res) => {
  const u = req.user!
  const t = await getTestRow(req.params.id)
  if (!t || ((!t.published || t.archived) && u.role !== 'ADMIN')) throw new HttpError(404, 'Test topilmadi')
  if (!canOpenTest(t, await hasFullAccess(u), u.role)) throw new HttpError(402, 'Bu test pullik. O‘quv markazingiz orqali yoki premium bilan oching.')
  res.json(stripAnswers(parseTest(t)))
})

/* ───────────── Urinishlar ───────────── */

r.post('/attempts', async (req, res) => {
  const u = req.user!
  const body = z.object({ testId: z.string(), assignmentId: z.number().int().nullable().optional() }).parse(req.body)
  const t = await getTestRow(body.testId)
  if (!canOpenTest(t, await hasFullAccess(u), u.role)) throw new HttpError(402, 'Bu testga kirish yo‘q')

  let assignmentId: number | null = null
  if (body.assignmentId) {
    const asg = (await db
      .prepare(
        `SELECT a.* FROM assignments a JOIN group_members gm ON gm.group_id = a.group_id
         WHERE a.id = ? AND a.test_id = ? AND gm.user_id = ?`,
      )
      .get(body.assignmentId, t.id, u.id)) as
      | { id: number; due_at: number | null; max_attempts: number | null; allow_late: number }
      | undefined
    if (asg) {
      if (asg.due_at && asg.due_at < now() && !asg.allow_late) {
        throw new HttpError(403, 'Topshiriqni bajarish muddati tugagan')
      }
      if (asg.max_attempts) {
        const used = (
          (await db
            .prepare('SELECT COUNT(*) n FROM attempts WHERE assignment_id = ? AND user_id = ? AND finished_at IS NOT NULL')
            .get(asg.id, u.id)) as { n: number }
        ).n
        if (used >= asg.max_attempts) throw new HttpError(403, `Bu topshiriq uchun urinishlar soni tugadi (${asg.max_attempts} ta)`)
      }
      assignmentId = asg.id
    }
  }

  const a = await startAttempt(u.id, t, assignmentId)
  res.json({ attemptId: a.id, startedAt: iso(a.started_at), serverNow: iso(now()), answers: JSON.parse(a.answers) })
})

const ownOpenAttempt = async (id: string, userId: number) => {
  const a = await getAttempt(id)
  if (!a || a.user_id !== userId) throw new HttpError(404, 'Urinish topilmadi')
  return a
}

r.put('/attempts/:id/progress', async (req, res) => {
  const a = await ownOpenAttempt(req.params.id, req.user!.id)
  if (a.finished_at) throw new HttpError(409, 'Test allaqachon topshirilgan')
  const t = (await getTestRow(a.test_id))!
  const answers = sanitizeAnswers(req.body?.answers)
  if (isLate(a, t)) {
    // Kechikkan so'rovdagi javoblar hisobga olinmaydi — faqat oldin serverga saqlangani
    await finalizeAttempt(a, JSON.parse(a.answers), deadlineOf(a, t))
    throw new HttpError(409, 'Vaqt tugadi — test avtomatik topshirildi')
  }
  await db.prepare('UPDATE attempts SET answers = ? WHERE id = ?').run(JSON.stringify(answers), a.id)
  res.json({ ok: true })
})

r.post('/attempts/:id/submit', async (req, res) => {
  const a = await ownOpenAttempt(req.params.id, req.user!.id)
  if (a.finished_at) return res.json({ id: a.id })
  const t = (await getTestRow(a.test_id))!
  // Kechikkan bo'lsa — oxirgi saqlangan javoblar hisoblanadi
  const answers = isLate(a, t) ? (JSON.parse(a.answers) as Record<number, string>) : sanitizeAnswers(req.body?.answers)
  const done = await finalizeAttempt(a, answers)
  void notifyResult(done)
  res.json({ id: done.id })
})

r.get('/attempts/:id', async (req, res) => {
  const u = req.user!
  const a = await getAttempt(req.params.id)
  if (!a || !a.finished_at) throw new HttpError(404, 'Natija topilmadi')
  let allowed = a.user_id === u.id || u.role === 'ADMIN'
  if (!allowed && a.assignment_id && (u.role === 'CENTER_ADMIN' || u.role === 'TEACHER') && u.center_id) {
    allowed = !!(await db
      .prepare(
        `SELECT 1 FROM assignments asg JOIN study_groups g ON g.id = asg.group_id
         WHERE asg.id = ? AND g.center_id = ? AND (? = 'CENTER_ADMIN' OR g.teacher_id = ?)`,
      )
      .get(a.assignment_id, u.center_id, u.role, u.id))
  }
  if (!allowed) throw new HttpError(403, 'Bu natijani ko‘rishga ruxsat yo‘q')
  res.json(await buildResult(a))
})

r.get('/me/attempts', async (req, res) => {
  const rows = (await db
    .prepare(
      `SELECT a.*, t.title test_title, t.exam FROM attempts a JOIN tests t ON t.id = a.test_id
       WHERE a.user_id = ? AND a.finished_at IS NOT NULL ORDER BY a.finished_at DESC LIMIT 200`,
    )
    .all(req.user!.id)) as (AttemptRow & { test_title: string; exam: string })[]
  res.json(rows.map(toSummary))
})

r.post('/me/feedback', async (req, res) => {
  const body = z
    .object({ type: z.enum(['boring', 'suggestion', 'bug']), message: z.string().trim().min(3).max(1000) })
    .parse(req.body)
  await db
    .prepare('INSERT INTO feedback (user_id, type, message, created_at) VALUES (?, ?, ?, ?)')
    .run(req.user!.id, body.type, body.message, now())
  res.json({ ok: true })
})

/* ───────────── Guruhlar va topshiriqlar ───────────── */

r.get('/me/groups', async (req, res) => {
  const rows = (await db
    .prepare(
      `SELECT g.id, g.name, g.level, c.name center_name, u.first_name t_first, u.last_name t_last, gm.joined_at
       FROM group_members gm JOIN study_groups g ON g.id = gm.group_id
       JOIN centers c ON c.id = g.center_id
       LEFT JOIN users u ON u.id = g.teacher_id
       WHERE gm.user_id = ? ORDER BY gm.joined_at DESC`,
    )
    .all(req.user!.id)) as { id: number; name: string; level: string | null; center_name: string; t_first: string | null; t_last: string | null; joined_at: number }[]
  res.json(
    rows.map((g) => ({
      id: g.id,
      name: g.name,
      level: g.level,
      centerName: g.center_name,
      teacher: g.t_first ? fullName({ first_name: g.t_first, last_name: g.t_last }) : null,
      joinedAt: iso(g.joined_at),
    })),
  )
})

r.post('/me/join', async (req, res) => {
  const { code } = z.object({ code: z.string().min(4).max(20) }).parse(req.body)
  const { group, center } = await joinGroupByCode(req.user!, code)
  res.json({ groupName: group.name, centerName: center.name })
})

r.delete('/me/groups/:id', async (req, res) => {
  await db.prepare('DELETE FROM group_members WHERE group_id = ? AND user_id = ?').run(Number(req.params.id), req.user!.id)
  res.json({ ok: true })
})

r.get('/me/assignments', async (req, res) => {
  const u = req.user!
  const rows = (await db
    .prepare(
      `SELECT a.id, a.test_id, a.due_at, a.max_attempts, a.allow_late, a.created_at, g.name group_name, t.title, t.exam, t.duration_min, t.question_count,
        (SELECT at.id FROM attempts at WHERE at.assignment_id = a.id AND at.user_id = @uid AND at.finished_at IS NOT NULL
         ORDER BY at.finished_at DESC LIMIT 1) done_attempt,
        (SELECT at.grade FROM attempts at WHERE at.assignment_id = a.id AND at.user_id = @uid AND at.finished_at IS NOT NULL
         ORDER BY at.finished_at DESC LIMIT 1) done_grade,
        (SELECT COUNT(*) FROM attempts at WHERE at.assignment_id = a.id AND at.user_id = @uid AND at.finished_at IS NOT NULL) attempts_used
       FROM assignments a
       JOIN group_members gm ON gm.group_id = a.group_id AND gm.user_id = @uid
       JOIN study_groups g ON g.id = a.group_id
       JOIN tests t ON t.id = a.test_id
       ORDER BY (done_attempt IS NOT NULL), COALESCE(a.due_at, 9e15), a.created_at DESC
       LIMIT 100`,
    )
    .all({ uid: u.id })) as {
    id: number
    test_id: string
    due_at: number | null
    max_attempts: number | null
    allow_late: number
    created_at: number
    group_name: string
    title: string
    exam: string
    duration_min: number
    question_count: number
    done_attempt: string | null
    done_grade: string | null
    attempts_used: number
  }[]
  res.json(
    rows.map((a) => {
      const overdue = !!a.due_at && a.due_at < now()
      const attemptsExhausted = !!a.max_attempts && a.attempts_used >= a.max_attempts
      const status: 'completed' | 'overdue' | 'active' = a.done_attempt
        ? 'completed'
        : overdue && !a.allow_late
          ? 'overdue'
          : 'active'
      return {
        id: a.id,
        testId: a.test_id,
        testTitle: a.title,
        exam: a.exam,
        durationMin: a.duration_min,
        questionCount: a.question_count,
        groupName: a.group_name,
        dueAt: iso(a.due_at),
        overdue: overdue && !a.done_attempt,
        allowLate: !!a.allow_late,
        maxAttempts: a.max_attempts,
        attemptsUsed: a.attempts_used,
        attemptsExhausted,
        status,
        createdAt: iso(a.created_at),
        doneAttemptId: a.done_attempt,
        doneGrade: a.done_grade,
      }
    }),
  )
})

export default r
