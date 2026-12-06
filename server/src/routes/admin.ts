import { Router } from 'express'
import { z } from 'zod'
import { HttpError, requireAuth, requireRole } from '../auth.ts'
import {
  archiveTest,
  centerIsActive,
  db,
  fullName,
  getCenter,
  getTestRow,
  getUserById,
  getUserByPhone,
  iso,
  now,
  parseTest,
  toTestMeta,
  toUser,
  upsertTest,
  type CenterRow,
  type TestRow,
  type UserRow,
} from '../db.ts'
import { toSummary, type AttemptRow } from '../lib/attempts.ts'
import { analyzeFeedback } from '../lib/gemini.ts'
import { centerStudentCount } from '../lib/groups.ts'
import { escapeHtml, notifyMany } from '../lib/notify.ts'
import { validateTest } from '../../../shared/scoring.ts'
import type { MockTest } from '../../../shared/types.ts'

const r = Router()
r.use(requireAuth, requireRole('ADMIN'))

const count = async (sql: string, ...args: unknown[]) => ((await db.prepare(sql).get(...args)) as { n: number }).n

/* ───────────── Statistika ───────────── */

r.get('/stats', async (_req, res) => {
  const day = 86400000
  const since = now() - 13 * day
  const perDay = (await db
    .prepare(
      `SELECT date(finished_at / 1000, 'unixepoch', '+5 hours') d, COUNT(*) n FROM attempts
       WHERE finished_at > ? GROUP BY d ORDER BY d`,
    )
    .all(since)) as { d: string; n: number }[]
  const signups = (await db
    .prepare(`SELECT date(created_at / 1000, 'unixepoch', '+5 hours') d, COUNT(*) n FROM users WHERE created_at > ? GROUP BY d`)
    .all(since)) as { d: string; n: number }[]
  const days = Array.from({ length: 14 }, (_, i) => new Date(now() + 5 * 3600000 - (13 - i) * day).toISOString().slice(0, 10))
  const centersAll = (await db.prepare('SELECT * FROM centers').all()) as CenterRow[]
  res.json({
    users: await count('SELECT COUNT(*) n FROM users'),
    usersToday: await count('SELECT COUNT(*) n FROM users WHERE created_at > ?', now() - day),
    students: await count(`SELECT COUNT(*) n FROM users WHERE role = 'STUDENT'`),
    premium: await count('SELECT COUNT(*) n FROM users WHERE premium_until > ?', now()),
    centers: await count('SELECT COUNT(*) n FROM centers'),
    activeCenters: centersAll.filter(centerIsActive).length,
    tests: await count('SELECT COUNT(*) n FROM tests'),
    attempts: await count('SELECT COUNT(*) n FROM attempts WHERE finished_at IS NOT NULL'),
    attemptsToday: await count('SELECT COUNT(*) n FROM attempts WHERE finished_at > ?', now() - day),
    chart: days.map((d) => ({
      date: d,
      attempts: perDay.find((x) => x.d === d)?.n ?? 0,
      signups: signups.find((x) => x.d === d)?.n ?? 0,
    })),
  })
})

/* ───────────── Foydalanuvchilar ───────────── */

r.get('/users', async (req, res) => {
  const q = String(req.query.q ?? '').trim()
  const role = String(req.query.role ?? '')
  const page = Math.max(1, Number(req.query.page ?? 1))
  const where: string[] = []
  const args: Record<string, unknown> = {}
  if (q) {
    where.push(`(u.first_name LIKE @q OR u.last_name LIKE @q OR u.username LIKE @q OR u.phone LIKE @q OR u.telegram_id = @raw)`)
    args.q = `%${q.replace(/^@/, '')}%`
    args.raw = q
  }
  if (role) {
    where.push('u.role = @role')
    args.role = role
  }
  const w = where.length ? `WHERE ${where.join(' AND ')}` : ''
  const total = ((await db.prepare(`SELECT COUNT(*) n FROM users u ${w}`).get(args)) as { n: number }).n
  const rows = (await db
    .prepare(
      `SELECT u.*, c.name center_name,
        (SELECT COUNT(*) FROM attempts a WHERE a.user_id = u.id AND a.finished_at IS NOT NULL) attempts
       FROM users u LEFT JOIN centers c ON c.id = u.center_id ${w}
       ORDER BY u.created_at DESC LIMIT 50 OFFSET @off`,
    )
    .all({ ...args, off: (page - 1) * 50 })) as (UserRow & { center_name: string | null; attempts: number })[]
  res.json({
    total,
    page,
    pages: Math.max(1, Math.ceil(total / 50)),
    items: rows.map((u) => ({ ...toUser(u), centerName: u.center_name, attempts: u.attempts })),
  })
})

r.patch('/users/:id', async (req, res) => {
  const u = await getUserById(Number(req.params.id))
  if (!u) throw new HttpError(404, 'Foydalanuvchi topilmadi')
  const body = z
    .object({
      role: z.enum(['ADMIN', 'CENTER_ADMIN', 'TEACHER', 'STUDENT']).optional(),
      blocked: z.boolean().optional(),
      /** Premiumni hozirgi muddatdan boshlab N kunga uzaytirish; 0 — bekor qilish */
      premiumDays: z.number().int().min(0).max(3650).optional(),
      centerId: z.number().int().nullable().optional(),
    })
    .parse(req.body)
  if (req.user!.id === u.id && (body.role && body.role !== 'ADMIN' || body.blocked)) {
    throw new HttpError(400, 'O‘zingizni admin rolidan chiqara yoki bloklay olmaysiz')
  }
  let premium = u.premium_until
  if (body.premiumDays !== undefined) {
    premium = body.premiumDays === 0 ? null : Math.max(now(), u.premium_until ?? 0) + body.premiumDays * 86400000
  }
  let centerId = body.centerId === undefined ? u.center_id : body.centerId
  if (centerId && !(await getCenter(centerId))) throw new HttpError(400, 'Markaz topilmadi')
  const role = body.role ?? u.role
  if (role === 'STUDENT' || role === 'ADMIN') centerId = null
  if ((role === 'TEACHER' || role === 'CENTER_ADMIN') && !centerId) throw new HttpError(400, 'Bu rol uchun markaz tanlang')
  await db.prepare('UPDATE users SET role = ?, blocked = ?, premium_until = ?, center_id = ? WHERE id = ?').run(
    role,
    body.blocked === undefined ? u.blocked : body.blocked ? 1 : 0,
    premium,
    centerId,
    u.id,
  )
  res.json(toUser((await getUserById(u.id))!))
})

/* ───────────── O'quv markazlari ───────────── */

const centerBody = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().max(30).nullable().optional(),
  plan: z.enum(['BASIC', 'PRO', 'ENTERPRISE']).default('BASIC'),
  seats: z.number().int().min(1).max(100000).default(50),
  expiresAt: z.string().datetime({ offset: true }).nullable().optional(),
  active: z.boolean().optional(),
  ownerPhone: z.string().trim().optional(),
})

const assignOwner = async (centerId: number, phone: string) => {
  const owner = await getUserByPhone(phone)
  if (!owner) throw new HttpError(404, `${phone} raqamli foydalanuvchi topilmadi. U avval botda ro‘yxatdan o‘tishi kerak.`)
  if (owner.role === 'ADMIN') throw new HttpError(400, 'Platforma adminini markaz egasi qilib bo‘lmaydi')
  if (owner.center_id && owner.center_id !== centerId && owner.role !== 'STUDENT') {
    throw new HttpError(409, 'Bu foydalanuvchi boshqa markazga biriktirilgan')
  }
  await db.prepare(`UPDATE users SET role = 'CENTER_ADMIN', center_id = ? WHERE id = ?`).run(centerId, owner.id)
  return owner
}

r.get('/centers', async (_req, res) => {
  const rows = (await db.prepare('SELECT * FROM centers ORDER BY created_at DESC').all()) as CenterRow[]
  const out = []
  for (const c of rows) {
    const owners = (await db.prepare(`SELECT * FROM users WHERE center_id = ? AND role = 'CENTER_ADMIN'`).all(c.id)) as UserRow[]
    out.push({
      id: c.id,
      name: c.name,
      phone: c.phone,
      plan: c.plan,
      seats: c.seats,
      usedSeats: await centerStudentCount(c.id),
      expiresAt: iso(c.expires_at),
      active: !!c.active,
      status: centerIsActive(c) ? 'active' : c.active ? 'expired' : 'disabled',
      owners: owners.map((o) => ({ id: o.id, name: fullName(o), phone: o.phone })),
      teachers: await count(`SELECT COUNT(*) n FROM users WHERE center_id = ? AND role = 'TEACHER'`, c.id),
      groups: await count('SELECT COUNT(*) n FROM study_groups WHERE center_id = ?', c.id),
      createdAt: iso(c.created_at),
    })
  }
  res.json(out)
})

r.post('/centers', async (req, res) => {
  const b = centerBody.parse(req.body)
  const info = await db
    .prepare('INSERT INTO centers (name, phone, plan, seats, expires_at, active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(b.name, b.phone ?? null, b.plan, b.seats, b.expiresAt ? new Date(b.expiresAt).getTime() : null, b.active === false ? 0 : 1, now())
  const id = info.lastInsertRowid
  if (b.ownerPhone) {
    const owner = await assignOwner(id, b.ownerPhone)
    void notifyMany(
      [owner.telegram_id],
      `🏫 Siz <b>${escapeHtml(b.name)}</b> o‘quv markazining administratori etib tayinlandingiz.\nPanel: sayt → «Markaz paneli».`,
    )
  }
  res.json({ id })
})

r.patch('/centers/:id', async (req, res) => {
  const c = await getCenter(Number(req.params.id))
  if (!c) throw new HttpError(404, 'Markaz topilmadi')
  const b = centerBody.partial().parse(req.body)
  await db.prepare('UPDATE centers SET name = ?, phone = ?, plan = ?, seats = ?, expires_at = ?, active = ? WHERE id = ?').run(
    b.name ?? c.name,
    b.phone === undefined ? c.phone : b.phone,
    b.plan ?? c.plan,
    b.seats ?? c.seats,
    b.expiresAt === undefined ? c.expires_at : b.expiresAt ? new Date(b.expiresAt).getTime() : null,
    b.active === undefined ? c.active : b.active ? 1 : 0,
    c.id,
  )
  if (b.ownerPhone) await assignOwner(c.id, b.ownerPhone)
  res.json({ ok: true })
})

r.delete('/centers/:id', async (req, res) => {
  const c = await getCenter(Number(req.params.id))
  if (!c) throw new HttpError(404, 'Markaz topilmadi')
  await db.prepare(`UPDATE users SET role = 'STUDENT', center_id = NULL WHERE center_id = ? AND role IN ('TEACHER','CENTER_ADMIN')`).run(c.id)
  await db.prepare('DELETE FROM centers WHERE id = ?').run(c.id)
  res.json({ ok: true })
})

/* ───────────── Testlar ───────────── */

r.get('/tests', async (_req, res) => {
  const rows = (await db
    .prepare(
      `SELECT t.*, (SELECT COUNT(*) FROM attempts a WHERE a.test_id = t.id AND a.finished_at IS NOT NULL) attempts
       FROM tests t ORDER BY t.exam, t.created_at`,
    )
    .all()) as (TestRow & { attempts: number })[]
  res.json(rows.map((t) => ({ ...toTestMeta(t), attemptsCount: t.attempts, updatedAt: iso(t.updated_at) })))
})

r.get('/tests/:id', async (req, res) => {
  const t = await getTestRow(req.params.id)
  if (!t) throw new HttpError(404, 'Test topilmadi')
  res.json({ meta: toTestMeta(t), test: parseTest(t) })
})

const testBody = z.object({
  test: z.unknown(),
  isFree: z.boolean().optional(),
  published: z.boolean().optional(),
})

const checkTest = (raw: unknown) => {
  const errors = validateTest(raw)
  if (errors.length) throw Object.assign(new HttpError(400, 'Test tuzilmasida xatolar bor'), { details: errors })
  return raw as MockTest
}

r.post('/tests', async (req, res) => {
  const b = testBody.parse(req.body)
  const t = checkTest(b.test)
  if (await getTestRow(t.id)) throw new HttpError(409, `«${t.id}» id li test allaqachon mavjud`)
  await upsertTest(t, { isFree: b.isFree ?? false, published: b.published ?? false })
  res.json({ id: t.id })
})

r.put('/tests/:id', async (req, res) => {
  const existing = await getTestRow(req.params.id)
  if (!existing) throw new HttpError(404, 'Test topilmadi')
  const b = testBody.parse(req.body)
  const t = checkTest(b.test)
  if (t.id !== existing.id) throw new HttpError(400, 'Test id sini o‘zgartirib bo‘lmaydi')
  await upsertTest(t, { isFree: b.isFree, published: b.published })
  res.json({ id: t.id })
})

r.patch('/tests/:id', async (req, res) => {
  const t = await getTestRow(req.params.id)
  if (!t) throw new HttpError(404, 'Test topilmadi')
  const b = z.object({ isFree: z.boolean().optional(), published: z.boolean().optional(), archived: z.boolean().optional() }).parse(req.body)
  if (b.archived !== undefined) await archiveTest(t.id, b.archived)
  const tt = await getTestRow(t.id)
  await db.prepare('UPDATE tests SET is_free = ?, published = ?, updated_at = ? WHERE id = ?').run(
    b.isFree === undefined ? tt!.is_free : b.isFree ? 1 : 0,
    b.published === undefined ? tt!.published : b.published ? 1 : 0,
    now(),
    t.id,
  )
  res.json({ ok: true })
})

/** Arxivlash — "o'chirish" tugmasining standart ma'nosi: talabalarga ko'rinmas bo'ladi,
 * lekin test qatori, urinishlar va natijalar bazada butunligicha qoladi. */
r.delete('/tests/:id', async (req, res) => {
  const t = await getTestRow(req.params.id)
  if (!t) throw new HttpError(404, 'Test topilmadi')
  await archiveTest(t.id, true)
  res.json({ ok: true, archived: true })
})

/** Haqiqiy (qaytarilmas) o'chirish — faqat hech qanday urinish bog'lanmagan testlar uchun */
r.delete('/tests/:id/purge', async (req, res) => {
  const t = await getTestRow(req.params.id)
  if (!t) throw new HttpError(404, 'Test topilmadi')
  const attemptsCount = await count('SELECT COUNT(*) n FROM attempts WHERE test_id = ?', t.id)
  if (attemptsCount > 0) {
    throw new HttpError(409, `Bu testda ${attemptsCount} ta urinish mavjud — butunlay o'chirib bo'lmaydi. Buning o'rniga arxivlang.`)
  }
  await db.prepare('DELETE FROM tests WHERE id = ?').run(t.id)
  res.json({ ok: true, deleted: true })
})

/* ───────────── Natijalar va xabarnoma ───────────── */

r.get('/attempts', async (_req, res) => {
  const rows = (await db
    .prepare(
      `SELECT a.*, t.title test_title, t.exam, u.first_name, u.last_name FROM attempts a
       JOIN tests t ON t.id = a.test_id JOIN users u ON u.id = a.user_id
       WHERE a.finished_at IS NOT NULL ORDER BY a.finished_at DESC LIMIT 100`,
    )
    .all()) as (AttemptRow & { test_title: string; exam: string; first_name: string; last_name: string | null })[]
  res.json(rows.map((a) => ({ ...toSummary(a), studentName: fullName(a), userId: a.user_id })))
})

r.post('/broadcast', async (req, res) => {
  const b = z
    .object({ text: z.string().trim().min(1).max(3500), target: z.enum(['all', 'students', 'staff']) })
    .parse(req.body)
  const where =
    b.target === 'students' ? `AND role = 'STUDENT'` : b.target === 'staff' ? `AND role IN ('TEACHER','CENTER_ADMIN')` : ''
  const chats = ((await db.prepare(`SELECT telegram_id FROM users WHERE blocked = 0 ${where}`).all()) as { telegram_id: string }[]).map(
    (x) => x.telegram_id,
  )
  // Fon rejimida yuboriladi — javobni kutib o'tirmaymiz
  void notifyMany(chats, escapeHtml(b.text))
  res.json({ queued: chats.length })
})

/* ───────────── Fikr-mulohaza ───────────── */

r.get('/feedback', async (_req, res) => {
  const rows = (await db
    .prepare(
      `SELECT f.id, f.type, f.message, f.created_at, u.first_name, u.last_name FROM feedback f
       JOIN users u ON u.id = f.user_id ORDER BY f.created_at DESC LIMIT 300`,
    )
    .all()) as { id: number; type: string; message: string; created_at: number; first_name: string; last_name: string | null }[]
  res.json(
    rows.map((row) => ({
      id: row.id,
      type: row.type,
      message: row.message,
      userName: fullName(row),
      createdAt: iso(row.created_at),
    })),
  )
})

r.post('/feedback/analyze', async (_req, res) => {
  const rows = (await db.prepare('SELECT type, message FROM feedback ORDER BY created_at DESC LIMIT 200').all()) as {
    type: string
    message: string
  }[]
  if (!rows.length) throw new HttpError(400, 'Hali fikr-mulohaza yo‘q')
  res.json(await analyzeFeedback(rows))
})

/* ───────────── Savol izohlari ───────────── */

r.get('/tests/:id/explanations', async (req, res) => {
  const t = await getTestRow(req.params.id)
  if (!t) throw new HttpError(404, 'Test topilmadi')
  const rows = (await db.prepare('SELECT * FROM question_explanations WHERE test_id = ?').all(t.id)) as {
    n: number
    explanation: string | null
    evidence: string | null
    difficulty: string | null
    tags: string
  }[]
  res.json(rows.map((r) => ({ n: r.n, explanation: r.explanation, evidence: r.evidence, difficulty: r.difficulty, tags: JSON.parse(r.tags || '[]') })))
})

r.put('/tests/:id/explanations', async (req, res) => {
  const t = await getTestRow(req.params.id)
  if (!t) throw new HttpError(404, 'Test topilmadi')
  const body = z
    .object({
      items: z.array(
        z.object({
          n: z.number().int().positive(),
          explanation: z.string().trim().max(2000).nullable().optional(),
          evidence: z.string().trim().max(1000).nullable().optional(),
          difficulty: z.enum(['easy', 'medium', 'hard']).nullable().optional(),
          tags: z.array(z.string().trim().max(30)).max(10).optional(),
        }),
      ),
    })
    .parse(req.body)
  for (const it of body.items) {
    await db
      .prepare(
        `INSERT INTO question_explanations (test_id, n, explanation, evidence, difficulty, tags, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(test_id, n) DO UPDATE SET explanation = ?, evidence = ?, difficulty = ?, tags = ?, updated_at = ?`,
      )
      .run(
        t.id,
        it.n,
        it.explanation ?? null,
        it.evidence ?? null,
        it.difficulty ?? null,
        JSON.stringify(it.tags ?? []),
        now(),
        it.explanation ?? null,
        it.evidence ?? null,
        it.difficulty ?? null,
        JSON.stringify(it.tags ?? []),
        now(),
      )
  }
  res.json({ ok: true })
})

/* ───────────── Promo kodlar ───────────── */

r.get('/promo-codes', async (_req, res) => {
  const rows = (await db.prepare('SELECT * FROM promo_codes ORDER BY created_at DESC').all()) as {
    id: number
    code: string
    discount_type: string
    discount_value: number
    max_uses: number | null
    used_count: number
    expires_at: number | null
    active: number
    created_at: number
  }[]
  res.json(
    rows.map((r) => ({
      id: r.id,
      code: r.code,
      discountType: r.discount_type,
      discountValue: r.discount_value,
      maxUses: r.max_uses,
      usedCount: r.used_count,
      expiresAt: iso(r.expires_at),
      active: !!r.active,
      createdAt: iso(r.created_at),
    })),
  )
})

r.post('/promo-codes', async (req, res) => {
  const body = z
    .object({
      code: z
        .string()
        .trim()
        .min(3)
        .max(30)
        .transform((s) => s.toUpperCase()),
      discountType: z.enum(['percent', 'fixed']),
      discountValue: z.number().int().positive(),
      maxUses: z.number().int().positive().nullable().optional(),
      expiresAt: z.string().datetime({ offset: true }).nullable().optional(),
    })
    .parse(req.body)
  const exists = await db.prepare('SELECT 1 FROM promo_codes WHERE code = ?').get(body.code)
  if (exists) throw new HttpError(409, 'Bu kod allaqachon mavjud')
  const info = await db
    .prepare('INSERT INTO promo_codes (code, discount_type, discount_value, max_uses, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(body.code, body.discountType, body.discountValue, body.maxUses ?? null, body.expiresAt ? new Date(body.expiresAt).getTime() : null, now())
  res.json({ id: info.lastInsertRowid })
})

r.patch('/promo-codes/:id', async (req, res) => {
  const id = Number(req.params.id)
  const body = z.object({ active: z.boolean() }).parse(req.body)
  await db.prepare('UPDATE promo_codes SET active = ? WHERE id = ?').run(body.active ? 1 : 0, id)
  res.json({ ok: true })
})

/* ───────────── Referral va leaderboard konfiguratsiyasi ───────────── */

r.get('/referral-rewards', async (_req, res) => {
  const cfg = (await db.prepare('SELECT * FROM referral_rewards WHERE id = 1').get()) as {
    bonus_xp: number
    bonus_premium_days: number
    promo_discount_percent: number
  }
  res.json({ bonusXp: cfg.bonus_xp, bonusPremiumDays: cfg.bonus_premium_days, promoDiscountPercent: cfg.promo_discount_percent })
})

r.patch('/referral-rewards', async (req, res) => {
  const body = z
    .object({ bonusXp: z.number().int().min(0), bonusPremiumDays: z.number().int().min(0), promoDiscountPercent: z.number().int().min(0).max(100) })
    .parse(req.body)
  await db
    .prepare('UPDATE referral_rewards SET bonus_xp = ?, bonus_premium_days = ?, promo_discount_percent = ?, updated_at = ? WHERE id = 1')
    .run(body.bonusXp, body.bonusPremiumDays, body.promoDiscountPercent, now())
  res.json({ ok: true })
})

r.get('/leaderboard-settings', async (_req, res) => {
  const cur = (await db.prepare('SELECT * FROM leaderboard_settings WHERE id = 1').get()) as { enabled: number; default_visible: number }
  res.json({ enabled: !!cur.enabled, defaultVisible: !!cur.default_visible })
})

r.patch('/leaderboard-settings', async (req, res) => {
  const body = z.object({ enabled: z.boolean().optional(), defaultVisible: z.boolean().optional() }).parse(req.body)
  const cur = (await db.prepare('SELECT * FROM leaderboard_settings WHERE id = 1').get()) as { enabled: number; default_visible: number }
  await db
    .prepare('UPDATE leaderboard_settings SET enabled = ?, default_visible = ?, updated_at = ? WHERE id = 1')
    .run((body.enabled ?? !!cur.enabled) ? 1 : 0, (body.defaultVisible ?? !!cur.default_visible) ? 1 : 0, now())
  res.json({ ok: true })
})

export default r
