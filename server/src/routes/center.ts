import { Router, type NextFunction, type Request, type Response } from 'express'
import { z } from 'zod'
import { HttpError, requireAuth, requireRole } from '../auth.ts'
import {
  centerIsActive,
  db,
  fullName,
  getCenter,
  getTestRow,
  getUserById,
  getUserByPhone,
  iso,
  makeInviteCode,
  now,
  toTestMeta,
  type TestRow,
  type UserRow,
} from '../db.ts'
import { toSummary, type AttemptRow } from '../lib/attempts.ts'
import { canManageGroup, centerStudentCount, getGroup } from '../lib/groups.ts'
import { escapeHtml, notifyMany } from '../lib/notify.ts'
import { env } from '../env.ts'

const r = Router()
r.use(requireAuth, requireRole('CENTER_ADMIN', 'TEACHER'))

const centerOf = async (req: Request) => {
  const u = req.user!
  const c = u.center_id ? await getCenter(u.center_id) : undefined
  if (!c) throw new HttpError(403, 'Siz hech qaysi o‘quv markaziga biriktirilmagansiz')
  return c
}

/** Yozish amallari uchun: markaz obunasi faol bo'lishi kerak */
const requireActive = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    if (!centerIsActive(await centerOf(req))) return next(new HttpError(402, 'Markaz obunasi faol emas. Administrator bilan bog‘laning.'))
    next()
  } catch (e) {
    next(e)
  }
}

const ownerOnly = requireRole('CENTER_ADMIN')

/** Foydalanuvchi ko'ra oladigan guruhlar */
const visibleGroupIds = async (u: UserRow) =>
  (
    (await db
      .prepare(`SELECT id FROM study_groups WHERE center_id = ? AND (? = 'CENTER_ADMIN' OR teacher_id = ?)`)
      .all(u.center_id, u.role, u.id)) as { id: number }[]
  ).map((g) => g.id)

const inList = (ids: number[]) => (ids.length ? ids.join(',') : '-1')

/* ───────────── Umumiy ko'rinish ───────────── */

r.get('/overview', async (req, res) => {
  const u = req.user!
  const c = await centerOf(req)
  const gids = inList(await visibleGroupIds(u))
  const students = (
    (await db.prepare(`SELECT COUNT(DISTINCT user_id) n FROM group_members WHERE group_id IN (${gids})`).get()) as { n: number }
  ).n
  // Diqqat: faqat shu guruhlarga biriktirilgan TOPSHIRIQ orqali qilingan urinishlar hisobga
  // olinadi — talabaning shaxsiy (topshiriqsiz) urinishlari markaz statistikasiga chiqmaydi.
  const weekAgo = now() - 7 * 86400000
  const attemptsWeek = (
    (await db
      .prepare(
        `SELECT COUNT(*) n FROM attempts WHERE finished_at > ? AND assignment_id IN
         (SELECT id FROM assignments WHERE group_id IN (${gids}))`,
      )
      .get(weekAgo)) as { n: number }
  ).n
  const avg = (await db
    .prepare(
      `SELECT AVG(CAST(grade AS REAL)) band FROM attempts WHERE grade GLOB '[0-9]*' AND finished_at > ? AND assignment_id IN
       (SELECT id FROM assignments WHERE group_id IN (${gids}))`,
    )
    .get(now() - 30 * 86400000)) as { band: number | null }
  const recent = (await db
    .prepare(
      `SELECT a.*, t.title test_title, t.exam, u.first_name, u.last_name FROM attempts a
       JOIN tests t ON t.id = a.test_id JOIN users u ON u.id = a.user_id
       WHERE a.finished_at IS NOT NULL AND a.assignment_id IN (SELECT id FROM assignments WHERE group_id IN (${gids}))
       ORDER BY a.finished_at DESC LIMIT 10`,
    )
    .all()) as (AttemptRow & { test_title: string; exam: string; first_name: string; last_name: string | null })[]

  res.json({
    center: {
      id: c.id,
      name: c.name,
      plan: c.plan,
      seats: c.seats,
      usedSeats: await centerStudentCount(c.id),
      expiresAt: iso(c.expires_at),
      active: centerIsActive(c),
    },
    stats: {
      groups: gids === '-1' ? 0 : gids.split(',').length,
      students,
      attemptsWeek,
      avgBand: avg.band ? Math.round(avg.band * 2) / 2 : null,
      teachers: ((await db.prepare(`SELECT COUNT(*) n FROM users WHERE center_id = ? AND role = 'TEACHER'`).get(c.id)) as { n: number }).n,
    },
    recent: recent.map((a) => ({ ...toSummary(a), studentName: fullName(a), userId: a.user_id })),
  })
})

/* ───────────── Guruhlar ───────────── */

r.get('/groups', async (req, res) => {
  const u = req.user!
  const rows = (await db
    .prepare(
      `SELECT g.*, u.first_name t_first, u.last_name t_last,
        (SELECT COUNT(*) FROM group_members WHERE group_id = g.id) members,
        (SELECT COUNT(*) FROM assignments WHERE group_id = g.id) assignments
       FROM study_groups g LEFT JOIN users u ON u.id = g.teacher_id
       WHERE g.id IN (${inList(await visibleGroupIds(u))}) ORDER BY g.created_at DESC`,
    )
    .all()) as {
    id: number
    name: string
    level: string | null
    invite_code: string
    teacher_id: number | null
    t_first: string | null
    t_last: string | null
    members: number
    assignments: number
    created_at: number
  }[]
  res.json(
    rows.map((g) => ({
      id: g.id,
      name: g.name,
      level: g.level,
      inviteCode: g.invite_code,
      teacherId: g.teacher_id,
      teacherName: g.t_first ? fullName({ first_name: g.t_first, last_name: g.t_last }) : null,
      members: g.members,
      assignments: g.assignments,
      createdAt: iso(g.created_at),
    })),
  )
})

const groupBody = z.object({
  name: z.string().trim().min(1).max(60),
  level: z.string().trim().max(30).nullable().optional(),
  teacherId: z.number().int().nullable().optional(),
})

const resolveTeacher = async (u: UserRow, teacherId: number | null | undefined, centerId: number) => {
  if (u.role === 'TEACHER') return u.id
  if (!teacherId) return null
  const t = await getUserById(teacherId)
  if (!t || t.center_id !== centerId || (t.role !== 'TEACHER' && t.role !== 'CENTER_ADMIN')) {
    throw new HttpError(400, 'O‘qituvchi shu markazga tegishli emas')
  }
  return t.id
}

r.post('/groups', requireActive, async (req, res) => {
  const u = req.user!
  const c = await centerOf(req)
  const body = groupBody.parse(req.body)
  const info = await db
    .prepare('INSERT INTO study_groups (center_id, name, level, invite_code, teacher_id, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(c.id, body.name, body.level ?? null, await makeInviteCode(), await resolveTeacher(u, body.teacherId, c.id), now())
  res.json({ id: info.lastInsertRowid })
})

const managedGroup = async (req: Request) => {
  const g = await getGroup(Number(req.params.id))
  if (!canManageGroup(req.user!, g)) throw new HttpError(404, 'Guruh topilmadi')
  return g
}

r.patch('/groups/:id', requireActive, async (req, res) => {
  const u = req.user!
  const g = await managedGroup(req)
  const body = groupBody.partial().parse(req.body)
  await db.prepare('UPDATE study_groups SET name = ?, level = ?, teacher_id = ? WHERE id = ?').run(
    body.name ?? g.name,
    body.level === undefined ? g.level : body.level,
    body.teacherId === undefined ? g.teacher_id : await resolveTeacher(u, body.teacherId, g.center_id),
    g.id,
  )
  res.json({ ok: true })
})

r.delete('/groups/:id', async (req, res) => {
  const g = await managedGroup(req)
  await db.prepare('DELETE FROM study_groups WHERE id = ?').run(g.id)
  res.json({ ok: true })
})

r.post('/groups/:id/invite', requireActive, async (req, res) => {
  const g = await managedGroup(req)
  const code = await makeInviteCode()
  await db.prepare('UPDATE study_groups SET invite_code = ? WHERE id = ?').run(code, g.id)
  res.json({ inviteCode: code })
})

r.get('/groups/:id', async (req, res) => {
  const g = await managedGroup(req)
  const members = (await db
    .prepare(
      `SELECT u.id, u.first_name, u.last_name, u.username, u.phone, gm.joined_at,
        (SELECT COUNT(*) FROM attempts a WHERE a.user_id = u.id AND a.finished_at IS NOT NULL
          AND a.assignment_id IN (SELECT id FROM assignments WHERE group_id = gm.group_id)) attempts,
        (SELECT a.grade FROM attempts a WHERE a.user_id = u.id AND a.finished_at IS NOT NULL
          AND a.assignment_id IN (SELECT id FROM assignments WHERE group_id = gm.group_id) ORDER BY a.finished_at DESC LIMIT 1) last_grade,
        (SELECT MAX(a.finished_at) FROM attempts a WHERE a.user_id = u.id
          AND a.assignment_id IN (SELECT id FROM assignments WHERE group_id = gm.group_id)) last_at
       FROM group_members gm JOIN users u ON u.id = gm.user_id
       WHERE gm.group_id = ? ORDER BY u.first_name`,
    )
    .all(g.id)) as {
    id: number
    first_name: string
    last_name: string | null
    username: string | null
    phone: string | null
    joined_at: number
    attempts: number
    last_grade: string | null
    last_at: number | null
  }[]
  const assignments = (await db
    .prepare(
      `SELECT a.*, t.title, t.exam,
        (SELECT COUNT(DISTINCT at.user_id) FROM attempts at WHERE at.assignment_id = a.id AND at.finished_at IS NOT NULL) done
       FROM assignments a JOIN tests t ON t.id = a.test_id WHERE a.group_id = ? ORDER BY a.created_at DESC`,
    )
    .all(g.id)) as { id: number; test_id: string; title: string; exam: string; due_at: number | null; created_at: number; done: number }[]
  const teacher = g.teacher_id ? await getUserById(g.teacher_id) : undefined
  res.json({
    id: g.id,
    name: g.name,
    level: g.level,
    inviteCode: g.invite_code,
    inviteLink: env.botUsername ? `https://t.me/${env.botUsername}?start=join_${g.invite_code}` : null,
    teacherId: g.teacher_id,
    teacherName: teacher ? fullName(teacher) : null,
    members: members.map((m) => ({
      id: m.id,
      name: fullName(m),
      username: m.username,
      phone: m.phone,
      joinedAt: iso(m.joined_at),
      attempts: m.attempts,
      lastGrade: m.last_grade,
      lastActivity: iso(m.last_at),
    })),
    assignments: assignments.map((a) => ({
      id: a.id,
      testId: a.test_id,
      testTitle: a.title,
      exam: a.exam,
      dueAt: iso(a.due_at),
      createdAt: iso(a.created_at),
      done: a.done,
      total: members.length,
    })),
  })
})

r.delete('/groups/:id/members/:userId', async (req, res) => {
  const g = await managedGroup(req)
  await db.prepare('DELETE FROM group_members WHERE group_id = ? AND user_id = ?').run(g.id, Number(req.params.userId))
  res.json({ ok: true })
})

/* ───────────── Testlar va topshiriqlar ───────────── */

r.get('/tests', async (_req, res) => {
  const rows = (await db.prepare('SELECT * FROM tests WHERE published = 1 AND archived = 0 ORDER BY exam, created_at').all()) as TestRow[]
  res.json(rows.map(toTestMeta))
})

r.post('/assignments', requireActive, async (req, res) => {
  const u = req.user!
  const body = z
    .object({
      groupId: z.number().int(),
      testId: z.string(),
      dueAt: z.string().datetime({ offset: true }).nullable().optional(),
      maxAttempts: z.number().int().min(1).max(20).nullable().optional(),
      allowLate: z.boolean().optional(),
    })
    .parse(req.body)
  const g = await getGroup(body.groupId)
  if (!canManageGroup(u, g)) throw new HttpError(404, 'Guruh topilmadi')
  const t = await getTestRow(body.testId)
  if (!t || !t.published || t.archived) throw new HttpError(404, 'Test topilmadi')

  // Takroriy topshiriqning oldini olish: shu guruh+test uchun hali muddati o'tmagan topshiriq bor bo'lsa, qayta yaratilmaydi
  const dup = (await db
    .prepare(`SELECT id FROM assignments WHERE group_id = ? AND test_id = ? AND (due_at IS NULL OR due_at > ?)`)
    .get(g.id, t.id, now())) as { id: number } | undefined
  if (dup) return res.json({ id: dup.id, duplicate: true, notified: 0 })

  const dueAt = body.dueAt ? new Date(body.dueAt).getTime() : null
  const info = await db
    .prepare('INSERT INTO assignments (group_id, test_id, due_at, max_attempts, allow_late, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(g.id, t.id, dueAt, body.maxAttempts ?? null, body.allowLate === false ? 0 : 1, u.id, now())

  // Guruh a'zolariga Telegram orqali xabar
  const chats = (
    (await db
      .prepare('SELECT u.telegram_id FROM group_members gm JOIN users u ON u.id = gm.user_id WHERE gm.group_id = ? AND u.blocked = 0')
      .all(g.id)) as { telegram_id: string }[]
  ).map((x) => x.telegram_id)
  const due = dueAt ? `\n⏰ Muddat: ${new Date(dueAt).toLocaleString('uz-UZ', { timeZone: 'Asia/Tashkent' })}` : ''
  void notifyMany(
    chats,
    `📝 <b>Yangi topshiriq</b> — ${escapeHtml(g.name)}\n${escapeHtml(t.title)} (${t.duration_min} daqiqa)${due}\n\n👉 ${env.webUrl}/app`,
  )
  res.json({ id: info.lastInsertRowid, notified: chats.length })
})

const managedAssignment = async (req: Request) => {
  const a = (await db.prepare('SELECT * FROM assignments WHERE id = ?').get(Number(req.params.id))) as
    | { id: number; group_id: number; test_id: string; due_at: number | null; max_attempts: number | null; allow_late: number; created_at: number }
    | undefined
  if (!a || !canManageGroup(req.user!, await getGroup(a.group_id))) throw new HttpError(404, 'Topshiriq topilmadi')
  return a
}

r.get('/assignments/:id', async (req, res) => {
  const a = await managedAssignment(req)
  const g = (await getGroup(a.group_id))!
  const t = (await getTestRow(a.test_id))!
  const rows = (await db
    .prepare(
      `SELECT u.id, u.first_name, u.last_name,
        at.id attempt_id, at.correct, at.total, at.grade, at.scaled, at.finished_at, at.time_spent_sec
       FROM group_members gm JOIN users u ON u.id = gm.user_id
       LEFT JOIN attempts at ON at.id = (
         SELECT id FROM attempts x WHERE x.assignment_id = @aid AND x.user_id = u.id AND x.finished_at IS NOT NULL
         ORDER BY x.finished_at DESC LIMIT 1)
       WHERE gm.group_id = @gid ORDER BY at.finished_at IS NULL, COALESCE(at.scaled, CAST(at.grade AS REAL)) DESC, u.first_name`,
    )
    .all({ aid: a.id, gid: g.id })) as {
    id: number
    first_name: string
    last_name: string | null
    attempt_id: string | null
    correct: number | null
    total: number | null
    grade: string | null
    scaled: number | null
    finished_at: number | null
    time_spent_sec: number | null
  }[]
  res.json({
    id: a.id,
    group: { id: g.id, name: g.name },
    test: toTestMeta(t),
    dueAt: iso(a.due_at),
    maxAttempts: a.max_attempts,
    allowLate: !!a.allow_late,
    createdAt: iso(a.created_at),
    rows: rows.map((row) => ({
      userId: row.id,
      name: fullName(row),
      attemptId: row.attempt_id,
      correct: row.correct,
      total: row.total,
      grade: row.grade,
      scaled: row.scaled,
      finishedAt: iso(row.finished_at),
      timeSpentSec: row.time_spent_sec,
      late: !!a.due_at && !!row.finished_at && row.finished_at > a.due_at,
    })),
  })
})

r.delete('/assignments/:id', async (req, res) => {
  const a = await managedAssignment(req)
  await db.prepare('DELETE FROM assignments WHERE id = ?').run(a.id)
  res.json({ ok: true })
})

/* ───────────── Talaba profili ───────────── */

r.get('/students/:id', async (req, res) => {
  const u = req.user!
  const sid = Number(req.params.id)
  const gids = await visibleGroupIds(u)
  const groups = (await db
    .prepare(
      `SELECT g.id, g.name FROM group_members gm JOIN study_groups g ON g.id = gm.group_id
       WHERE gm.user_id = ? AND g.id IN (${inList(gids)})`,
    )
    .all(sid)) as { id: number; name: string }[]
  if (!groups.length) throw new HttpError(404, 'Talaba topilmadi')
  const s = (await getUserById(sid))!
  const attempts = (await db
    .prepare(
      `SELECT a.*, t.title test_title, t.exam FROM attempts a JOIN tests t ON t.id = a.test_id
       WHERE a.user_id = ? AND a.finished_at IS NOT NULL AND a.assignment_id IN (SELECT id FROM assignments WHERE group_id IN (${inList(gids)}))
       ORDER BY a.finished_at DESC LIMIT 100`,
    )
    .all(sid)) as (AttemptRow & { test_title: string; exam: string })[]
  res.json({
    id: s.id,
    name: fullName(s),
    username: s.username,
    phone: s.phone,
    groups,
    attempts: attempts.map(toSummary),
  })
})

/* ───────────── O'qituvchilar (faqat markaz admini) ───────────── */

r.get('/teachers', ownerOnly, async (req, res) => {
  const c = await centerOf(req)
  const rows = (await db
    .prepare(
      `SELECT u.*, (SELECT COUNT(*) FROM study_groups g WHERE g.teacher_id = u.id) groups
       FROM users u WHERE u.center_id = ? AND u.role IN ('TEACHER','CENTER_ADMIN') ORDER BY u.role, u.first_name`,
    )
    .all(c.id)) as (UserRow & { groups: number })[]
  res.json(
    rows.map((t) => ({ id: t.id, name: fullName(t), username: t.username, phone: t.phone, role: t.role, groups: t.groups })),
  )
})

r.post('/teachers', ownerOnly, requireActive, async (req, res) => {
  const c = await centerOf(req)
  const { phone } = z.object({ phone: z.string().min(9) }).parse(req.body)
  const t = await getUserByPhone(phone)
  if (!t) throw new HttpError(404, 'Bu raqam bilan foydalanuvchi topilmadi. Avval botda ro‘yxatdan o‘tishi kerak.')
  if (t.role === 'ADMIN') throw new HttpError(400, 'Platforma administratorini qo‘shib bo‘lmaydi')
  if (t.center_id && t.center_id !== c.id && (t.role === 'TEACHER' || t.role === 'CENTER_ADMIN')) {
    throw new HttpError(409, 'Bu foydalanuvchi boshqa markazga biriktirilgan')
  }
  if (t.role === 'CENTER_ADMIN') throw new HttpError(409, 'Bu foydalanuvchi allaqachon markaz admini')
  await db.prepare(`UPDATE users SET role = 'TEACHER', center_id = ? WHERE id = ?`).run(c.id, t.id)
  void notifyMany([t.telegram_id], `👩‍🏫 Siz <b>${escapeHtml(c.name)}</b> markaziga o‘qituvchi sifatida qo‘shildingiz.\n👉 ${env.webUrl}/center`)
  res.json({ ok: true })
})

r.delete('/teachers/:id', ownerOnly, async (req, res) => {
  const c = await centerOf(req)
  const t = await getUserById(Number(req.params.id))
  if (!t || t.center_id !== c.id || t.role !== 'TEACHER') throw new HttpError(404, 'O‘qituvchi topilmadi')
  await db.prepare(`UPDATE users SET role = 'STUDENT', center_id = NULL WHERE id = ?`).run(t.id)
  await db.prepare('UPDATE study_groups SET teacher_id = NULL WHERE teacher_id = ?').run(t.id)
  res.json({ ok: true })
})

export default r
