import { createClient, type InArgs, type Row } from '@libsql/client'
import { env } from './env.ts'
import type { MockTest, Role, TestMeta, User } from '../../shared/types.ts'
import { getKeys } from '../../shared/scoring.ts'
import ielts1 from '../../shared/tests/ielts-1.ts'
import cefr1 from '../../shared/tests/cefr-1.ts'
import ielts2 from '../../shared/tests/ielts-2.ts'
import cefrA2 from '../../shared/tests/cefr-a2-1.ts'
import cefrB1 from '../../shared/tests/cefr-b1-1.ts'
import cefrB2 from '../../shared/tests/cefr-b2-1.ts'
import cefrC1 from '../../shared/tests/cefr-c1-1.ts'
import cefrC2 from '../../shared/tests/cefr-c2-1.ts'
import cefrAdditional from '../../shared/tests/cefr-additional.ts'
import ieltsAdditional from '../../shared/tests/ielts-additional.ts'

const client = createClient({ url: env.tursoUrl, authToken: env.tursoAuthToken })

/**
 * better-sqlite3'ning `db.prepare(sql).get/all/run(...)` uslubini saqlab qolish uchun yupqa
 * moslashtiruvchi (adapter) — lekin tarmoq orqali ishlagani uchun natijalar Promise qaytaradi.
 * Shu tufayli barcha chaqiruv joylarida oldiga `await` qo'yilgan, xolos — SQL va parametrlar
 * aynan bir xil qolgan.
 */
function toArgs(params: unknown[]): InArgs | undefined {
  if (params.length === 0) return undefined
  if (params.length === 1 && params[0] !== null && typeof params[0] === 'object' && !Array.isArray(params[0])) {
    return params[0] as Record<string, never>
  }
  return params as InArgs
}

function rowToObject(row: Row, columns: readonly string[]): Record<string, unknown> {
  const obj: Record<string, unknown> = {}
  for (const col of columns) obj[col] = row[col]
  return obj
}

interface Executor {
  execute(stmt: { sql: string; args?: InArgs }): Promise<{ rows: Row[]; columns: readonly string[]; rowsAffected: number; lastInsertRowid?: bigint }>
}

/** `exec` ustida better-sqlite3 uslubidagi `db.prepare(sql).get/all/run(...)` moslashtiruvchisini quradi */
function makeDb(exec: Executor) {
  return {
    prepare(sql: string) {
      return {
        // Natija turi chaqiruv joylarida `as Foo[]` bilan aniqlashtiriladi (better-sqlite3'dagidek)
        async get(...params: unknown[]): Promise<any> {
          const rs = await exec.execute({ sql, args: toArgs(params) })
          return rs.rows[0] ? rowToObject(rs.rows[0], rs.columns) : undefined
        },
        async all(...params: unknown[]): Promise<any[]> {
          const rs = await exec.execute({ sql, args: toArgs(params) })
          return rs.rows.map((r) => rowToObject(r, rs.columns))
        },
        async run(...params: unknown[]) {
          const rs = await exec.execute({ sql, args: toArgs(params) })
          return { changes: rs.rowsAffected, lastInsertRowid: Number(rs.lastInsertRowid ?? 0) }
        },
      }
    },
  }
}

export const db = {
  ...makeDb(client),
  /**
   * Haqiqiy atomik tranzaksiya: `client.transaction('write')` libSQL serverida
   * serializatsiya qilinadi, shu bilan race-condition (masalan, guruhga qo'shilishda
   * o'rin tekshirish + INSERT) oldini oladi. `fn` ichida shu tranzaksiyaga bog'langan
   * `db`-shakldagi obyekt beriladi — chaqiruv joylari oddiy `db.prepare(...)` kabi ishlatadi.
   */
  async transaction<T>(fn: (tx: ReturnType<typeof makeDb>) => Promise<T>): Promise<T> {
    const tx = await client.transaction('write')
    try {
      const result = await fn(makeDb(tx))
      await tx.commit()
      return result
    } catch (err) {
      await tx.rollback().catch(() => {})
      throw err
    } finally {
      tx.close()
    }
  },
}

/* ───────────── Sxema ───────────── */

/** Eski bazalarda mavjud bo'lmagan ustunlarni qo'shadi (CREATE TABLE IF NOT EXISTS buni qilmaydi) */
const addColumnIfMissing = async (table: string, columnDef: string) => {
  try {
    await client.execute(`ALTER TABLE ${table} ADD COLUMN ${columnDef}`)
  } catch (err) {
    if (!(err instanceof Error) || !/duplicate column/i.test(err.message)) throw err
  }
}

export const migrate = async () => {
  await client.executeMultiple(`
CREATE TABLE IF NOT EXISTS centers (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT NOT NULL,
  phone       TEXT,
  plan        TEXT NOT NULL DEFAULT 'BASIC',
  seats       INTEGER NOT NULL DEFAULT 50,
  expires_at  INTEGER,
  active      INTEGER NOT NULL DEFAULT 1,
  created_at  INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  telegram_id    TEXT NOT NULL UNIQUE,
  username       TEXT,
  first_name     TEXT NOT NULL,
  last_name      TEXT,
  phone          TEXT UNIQUE,
  role           TEXT NOT NULL DEFAULT 'STUDENT',
  center_id      INTEGER REFERENCES centers(id) ON DELETE SET NULL,
  premium_until  INTEGER,
  blocked        INTEGER NOT NULL DEFAULT 0,
  created_at     INTEGER NOT NULL,
  last_login_at  INTEGER
);

CREATE TABLE IF NOT EXISTS login_codes (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  code_hash   TEXT NOT NULL,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at  INTEGER NOT NULL,
  used_at     INTEGER,
  created_at  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_login_codes_hash ON login_codes(code_hash);

CREATE TABLE IF NOT EXISTS study_groups (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  center_id    INTEGER NOT NULL REFERENCES centers(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  level        TEXT,
  invite_code  TEXT NOT NULL UNIQUE,
  teacher_id   INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at   INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS group_members (
  group_id   INTEGER NOT NULL REFERENCES study_groups(id) ON DELETE CASCADE,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  joined_at  INTEGER NOT NULL,
  PRIMARY KEY (group_id, user_id)
);

CREATE TABLE IF NOT EXISTS tests (
  id              TEXT PRIMARY KEY,
  exam            TEXT NOT NULL,
  title           TEXT NOT NULL,
  description     TEXT NOT NULL DEFAULT '',
  duration_min    INTEGER NOT NULL,
  level           TEXT,
  is_free         INTEGER NOT NULL DEFAULT 0,
  published       INTEGER NOT NULL DEFAULT 1,
  archived        INTEGER NOT NULL DEFAULT 0,
  question_count  INTEGER NOT NULL,
  part_count      INTEGER NOT NULL,
  data            TEXT NOT NULL,
  created_at      INTEGER NOT NULL,
  updated_at      INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS assignments (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  group_id      INTEGER NOT NULL REFERENCES study_groups(id) ON DELETE CASCADE,
  test_id       TEXT NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  due_at        INTEGER,
  max_attempts  INTEGER,
  allow_late    INTEGER NOT NULL DEFAULT 1,
  created_by    INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at    INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS attempts (
  id              TEXT PRIMARY KEY,
  user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  test_id         TEXT NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  assignment_id   INTEGER REFERENCES assignments(id) ON DELETE SET NULL,
  started_at      INTEGER NOT NULL,
  finished_at     INTEGER,
  answers         TEXT NOT NULL DEFAULT '{}',
  correct         INTEGER,
  total           INTEGER,
  grade           TEXT,
  scaled          INTEGER,
  time_spent_sec  INTEGER
);
CREATE INDEX IF NOT EXISTS idx_attempts_user ON attempts(user_id, finished_at);
CREATE INDEX IF NOT EXISTS idx_attempts_assignment ON attempts(assignment_id);

CREATE TABLE IF NOT EXISTS admin_logs (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_id    INTEGER REFERENCES users(id) ON DELETE SET NULL,
  action      TEXT NOT NULL,
  details     TEXT,
  created_at  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_admin_logs_created ON admin_logs(created_at);

CREATE TABLE IF NOT EXISTS notification_log (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  chat_id     TEXT NOT NULL,
  text        TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'pending',
  error       TEXT,
  attempts    INTEGER NOT NULL DEFAULT 0,
  created_at  INTEGER NOT NULL,
  sent_at     INTEGER
);
CREATE INDEX IF NOT EXISTS idx_notification_log_status ON notification_log(status);

CREATE TABLE IF NOT EXISTS feedback (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        TEXT NOT NULL,
  message     TEXT NOT NULL,
  created_at  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_feedback_created ON feedback(created_at);

/* ───────────── Savol izohlari (explanation/evidence/difficulty/tags) ─────────────
   Testlar JSON blob (tests.data) ichida saqlanadi, shu sababli izohlar alohida
   "yon jadval" sifatida qo'shiladi — 61 ta mavjud test faylini o'zgartirish shart emas. */
CREATE TABLE IF NOT EXISTS question_explanations (
  test_id      TEXT NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  n            INTEGER NOT NULL,
  explanation  TEXT,
  evidence     TEXT,
  difficulty   TEXT,
  tags         TEXT NOT NULL DEFAULT '[]',
  updated_at   INTEGER NOT NULL,
  PRIMARY KEY (test_id, n)
);

/* ───────────── Daily practice ───────────── */
CREATE TABLE IF NOT EXISTS daily_practices (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date          TEXT NOT NULL,
  items         TEXT NOT NULL,
  created_at    INTEGER NOT NULL,
  UNIQUE (user_id, date)
);

CREATE TABLE IF NOT EXISTS practice_attempts (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  daily_practice_id  INTEGER NOT NULL REFERENCES daily_practices(id) ON DELETE CASCADE,
  user_id            INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  answers            TEXT NOT NULL DEFAULT '{}',
  correct            INTEGER,
  total              INTEGER,
  xp_earned          INTEGER NOT NULL DEFAULT 0,
  finished_at        INTEGER,
  created_at         INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_practice_attempts_user ON practice_attempts(user_id, created_at);

/* ───────────── Gamifikatsiya ───────────── */
CREATE TABLE IF NOT EXISTS achievements (
  id           TEXT PRIMARY KEY,
  title        TEXT NOT NULL,
  description  TEXT NOT NULL,
  icon         TEXT NOT NULL DEFAULT '🏆'
);

CREATE TABLE IF NOT EXISTS user_achievements (
  user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  achievement_id  TEXT NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
  earned_at       INTEGER NOT NULL,
  PRIMARY KEY (user_id, achievement_id)
);

/* ───────────── Lug'at daftari ───────────── */
CREATE TABLE IF NOT EXISTS vocabulary_words (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id          INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  word             TEXT NOT NULL,
  translation      TEXT,
  definition       TEXT,
  example_sentence TEXT,
  source_test_id   TEXT REFERENCES tests(id) ON DELETE SET NULL,
  note             TEXT,
  difficulty       TEXT,
  learned          INTEGER NOT NULL DEFAULT 0,
  created_at       INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_vocabulary_words_user ON vocabulary_words(user_id, created_at);

CREATE TABLE IF NOT EXISTS vocabulary_reviews (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  word_id      INTEGER NOT NULL REFERENCES vocabulary_words(id) ON DELETE CASCADE,
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  result       TEXT NOT NULL,
  reviewed_at  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_vocabulary_reviews_word ON vocabulary_reviews(word_id);

/* ───────────── Reyting (leaderboard) ───────────── */
CREATE TABLE IF NOT EXISTS leaderboard_settings (
  id               INTEGER PRIMARY KEY CHECK (id = 1),
  enabled          INTEGER NOT NULL DEFAULT 1,
  default_visible  INTEGER NOT NULL DEFAULT 1,
  updated_at       INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS user_privacy_settings (
  user_id                   INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  show_on_leaderboard       INTEGER NOT NULL DEFAULT 1,
  daily_practice_reminders  INTEGER NOT NULL DEFAULT 1
);

/* ───────────── Referral ───────────── */
CREATE TABLE IF NOT EXISTS referrals (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  referrer_user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  referred_user_id    INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  status              TEXT NOT NULL DEFAULT 'pending',
  created_at          INTEGER NOT NULL,
  rewarded_at         INTEGER
);
CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON referrals(referrer_user_id);

CREATE TABLE IF NOT EXISTS referral_rewards (
  id                     INTEGER PRIMARY KEY CHECK (id = 1),
  bonus_xp               INTEGER NOT NULL DEFAULT 200,
  bonus_premium_days     INTEGER NOT NULL DEFAULT 7,
  promo_discount_percent INTEGER NOT NULL DEFAULT 0,
  updated_at             INTEGER NOT NULL
);

/* ───────────── Promo kodlar va obuna ───────────── */
CREATE TABLE IF NOT EXISTS promo_codes (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  code            TEXT NOT NULL UNIQUE,
  discount_type   TEXT NOT NULL,
  discount_value  INTEGER NOT NULL,
  max_uses        INTEGER,
  used_count      INTEGER NOT NULL DEFAULT 0,
  expires_at      INTEGER,
  active          INTEGER NOT NULL DEFAULT 1,
  created_at      INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS promo_code_usages (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  promo_code_id  INTEGER NOT NULL REFERENCES promo_codes(id) ON DELETE CASCADE,
  user_id        INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  used_at        INTEGER NOT NULL,
  UNIQUE (promo_code_id, user_id)
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id             INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan                TEXT NOT NULL,
  status              TEXT NOT NULL DEFAULT 'active',
  started_at          INTEGER NOT NULL,
  current_period_end  INTEGER,
  created_at          INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON subscriptions(user_id, created_at);

CREATE TABLE IF NOT EXISTS payment_transactions (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id          INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subscription_id  INTEGER REFERENCES subscriptions(id) ON DELETE SET NULL,
  provider         TEXT NOT NULL,
  amount           INTEGER NOT NULL DEFAULT 0,
  currency         TEXT NOT NULL DEFAULT 'UZS',
  status           TEXT NOT NULL DEFAULT 'pending',
  external_ref     TEXT,
  created_at       INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_payment_transactions_user ON payment_transactions(user_id, created_at);
`)
  // Eski (migratsiyadan oldingi) bazalarda yetishmayotgan ustunlarni qo'shish — idempotent, parallel
  await Promise.all([
    addColumnIfMissing('tests', 'archived INTEGER NOT NULL DEFAULT 0'),
    addColumnIfMissing('assignments', 'max_attempts INTEGER'),
    addColumnIfMissing('assignments', 'allow_late INTEGER NOT NULL DEFAULT 1'),
    addColumnIfMissing('users', 'xp INTEGER NOT NULL DEFAULT 0'),
    addColumnIfMissing('users', 'streak_current INTEGER NOT NULL DEFAULT 0'),
    addColumnIfMissing('users', 'streak_longest INTEGER NOT NULL DEFAULT 0'),
    addColumnIfMissing('users', 'last_practice_date TEXT'),
    addColumnIfMissing('users', 'last_reminder_date TEXT'),
    addColumnIfMissing('users', 'daily_goal INTEGER NOT NULL DEFAULT 5'),
    addColumnIfMissing('users', 'referral_code TEXT'),
  ])
  // referral_code ustuni ALTER orqali qo'shilgani uchun UNIQUE'ni alohida (qisman) indeks sifatida qo'yamiz
  await client.execute(
    `CREATE UNIQUE INDEX IF NOT EXISTS idx_users_referral_code ON users(referral_code) WHERE referral_code IS NOT NULL`,
  )

  // Boshlang'ich konfiguratsiya qatorlari — idempotent (mavjud bo'lsa teginilmaydi)
  await client.execute(
    `INSERT INTO leaderboard_settings (id, enabled, default_visible, updated_at) VALUES (1, 1, 1, ${now()}) ON CONFLICT(id) DO NOTHING`,
  )
  await client.execute(
    `INSERT INTO referral_rewards (id, bonus_xp, bonus_premium_days, promo_discount_percent, updated_at)
     VALUES (1, 200, 7, 0, ${now()}) ON CONFLICT(id) DO NOTHING`,
  )

  await seedAchievements()
}

export interface AchievementDef {
  id: string
  title: string
  description: string
  icon: string
}

/** Tizimdagi barcha mumkin bo'lgan yutuqlar katalogi (kod ichida — bitta manba) */
export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_test', title: 'Birinchi qadam', description: 'Birinchi testingizni yakunladingiz', icon: '🎯' },
  { id: 'streak_7', title: '7 kunlik seriya', description: '7 kun ketma-ket mashq qildingiz', icon: '🔥' },
  { id: 'perfect_score', title: 'Mukammal natija', description: 'Testni 100% to‘g‘ri topshirdingiz', icon: '💯' },
  { id: 'ten_tests', title: 'Barqaror talaba', description: '10 ta testni yakunladingiz', icon: '📚' },
  { id: 'improvement', title: 'O‘sish', description: 'Oldingi natijangizdan yaxshiroq natija ko‘rsatdingiz', icon: '📈' },
]

const seedAchievements = async () => {
  await Promise.all(
    ACHIEVEMENTS.map((a) =>
      db
        .prepare(
          `INSERT INTO achievements (id, title, description, icon) VALUES (?, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET title = ?, description = ?, icon = ?`,
        )
        .run(a.id, a.title, a.description, a.icon, a.title, a.description, a.icon),
    ),
  )
}

/* ───────────── Yordamchi funksiyalar ───────────── */

export const now = () => Date.now()
export const iso = (ms: number | null | undefined) => (ms ? new Date(ms).toISOString() : null)

export interface UserRow {
  id: number
  telegram_id: string
  username: string | null
  first_name: string
  last_name: string | null
  phone: string | null
  role: Role
  center_id: number | null
  premium_until: number | null
  blocked: number
  created_at: number
  last_login_at: number | null
  xp: number
  streak_current: number
  streak_longest: number
  last_practice_date: string | null
  last_reminder_date: string | null
  daily_goal: number
  referral_code: string | null
}

export const toUser = (r: UserRow): User => ({
  id: r.id,
  telegramId: r.telegram_id,
  username: r.username,
  firstName: r.first_name,
  lastName: r.last_name,
  phone: r.phone,
  role: r.role,
  centerId: r.center_id,
  premiumUntil: iso(r.premium_until),
  blocked: !!r.blocked,
  createdAt: iso(r.created_at)!,
  lastLoginAt: iso(r.last_login_at),
  xp: r.xp,
  streakCurrent: r.streak_current,
  streakLongest: r.streak_longest,
  dailyGoal: r.daily_goal,
})

/** Referral kodi hali yo'q bo'lsa, yaratib beradi (lazy — faqat birinchi so'ralganda) */
export const ensureReferralCode = async (u: UserRow): Promise<string> => {
  if (u.referral_code) return u.referral_code
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  for (;;) {
    const code = Array.from({ length: 7 }, () => abc[Math.floor(Math.random() * abc.length)]).join('')
    try {
      await db.prepare('UPDATE users SET referral_code = ? WHERE id = ?').run(code, u.id)
      return code
    } catch (err) {
      if (!(err instanceof Error) || !/UNIQUE/i.test(err.message)) throw err
      // kod band ekan — qayta urinib ko'ramiz
    }
  }
}

export const getUserById = async (id: number) => (await db.prepare('SELECT * FROM users WHERE id = ?').get(id)) as UserRow | undefined
export const getUserByTelegram = async (tgId: string) =>
  (await db.prepare('SELECT * FROM users WHERE telegram_id = ?').get(tgId)) as UserRow | undefined
export const getUserByPhone = async (phone: string) =>
  (await db.prepare('SELECT * FROM users WHERE phone = ?').get(normalizePhone(phone))) as UserRow | undefined

export const normalizePhone = (p: string) => p.replace(/\D/g, '')

export const fullName = (u: { first_name: string; last_name: string | null }) =>
  [u.first_name, u.last_name].filter(Boolean).join(' ')

export interface CenterRow {
  id: number
  name: string
  phone: string | null
  plan: string
  seats: number
  expires_at: number | null
  active: number
  created_at: number
}

export const getCenter = async (id: number) => (await db.prepare('SELECT * FROM centers WHERE id = ?').get(id)) as CenterRow | undefined

export const centerIsActive = (c: CenterRow | undefined) => !!c && !!c.active && (!c.expires_at || c.expires_at > now())

/** Foydalanuvchi barcha (pullik) testlarga kira oladimi */
export const hasFullAccess = async (u: UserRow) => {
  if (u.role === 'ADMIN') return true
  if (u.premium_until && u.premium_until > now()) return true
  if (u.center_id && centerIsActive(await getCenter(u.center_id))) return true
  const rows = (await db
    .prepare(
      `SELECT c.* FROM group_members gm
       JOIN study_groups g ON g.id = gm.group_id
       JOIN centers c ON c.id = g.center_id
       WHERE gm.user_id = ?`,
    )
    .all(u.id)) as CenterRow[]
  return rows.some(centerIsActive)
}

/* ───────────── Testlar ───────────── */

export interface TestRow {
  id: string
  exam: 'IELTS' | 'CEFR'
  title: string
  description: string
  duration_min: number
  level: string | null
  is_free: number
  published: number
  archived: number
  question_count: number
  part_count: number
  data: string
  created_at: number
  updated_at: number
}

export const toTestMeta = (r: TestRow): TestMeta => ({
  id: r.id,
  exam: r.exam,
  title: r.title,
  description: r.description,
  durationMin: r.duration_min,
  level: r.level,
  isFree: !!r.is_free,
  published: !!r.published,
  archived: !!r.archived,
  questionCount: r.question_count,
  partCount: r.part_count,
})

export const getTestRow = async (id: string) => (await db.prepare('SELECT * FROM tests WHERE id = ?').get(id)) as TestRow | undefined
export const parseTest = (r: TestRow) => JSON.parse(r.data) as MockTest

export const upsertTest = async (t: MockTest, opts: { isFree?: boolean; published?: boolean } = {}) => {
  const existing = await getTestRow(t.id)
  const ts = now()
  await db
    .prepare(
      `INSERT INTO tests (id, exam, title, description, duration_min, level, is_free, published, archived, question_count, part_count, data, created_at, updated_at)
     VALUES (@id, @exam, @title, @description, @duration_min, @level, @is_free, @published, 0, @question_count, @part_count, @data, @ts, @ts)
     ON CONFLICT(id) DO UPDATE SET exam=@exam, title=@title, description=@description, duration_min=@duration_min, level=@level,
       is_free=@is_free, published=@published, question_count=@question_count, part_count=@part_count, data=@data, updated_at=@ts`,
    )
    .run({
      id: t.id,
      exam: t.exam,
      title: t.title,
      description: t.description ?? '',
      duration_min: t.durationMin,
      level: t.level ?? null,
      is_free: (opts.isFree ?? !!existing?.is_free) ? 1 : 0,
      published: (opts.published ?? (existing ? !!existing.published : true)) ? 1 : 0,
      question_count: getKeys(t).length,
      part_count: t.parts.length,
      data: JSON.stringify(t),
      ts,
    })
}

/**
 * Barcha quruvdagi (kod ichidagi) namunaviy testlarni bazaga idempotent qo'shish/yangilash.
 * Diqqat: bu har bir server ishga tushishida chaqiriladi, shuning uchun barcha testlar
 * UCHUN so'rovlar PARALLEL (Promise.all) yuboriladi — aks holda 60+ testni ketma-ket,
 * har biriga tarmoq orqali 1-2 so'rov bilan tekshirish o'nlab soniya/daqiqa olib, serverning
 * ishga tushishini (app.listen) bloklab qo'yadi.
 */
export const seedTests = async () => {
  const builtIn = [ielts1, cefr1, cefrA2, cefrB1, cefrB2, cefrC1, cefrC2, ielts2, ...cefrAdditional, ...ieltsAdditional]
  const existingIds = new Set(((await db.prepare('SELECT id FROM tests').all()) as { id: string }[]).map((r) => r.id))
  await Promise.all(builtIn.map((t) => upsertTest(t, existingIds.has(t.id) ? {} : { isFree: true, published: true })))
  return builtIn.filter((t) => !existingIds.has(t.id)).length
}

/** Testni arxivlash (talabalarga ko'rinmas bo'ladi, lekin natijalar/urinishlar saqlanadi) */
export const archiveTest = async (id: string, archived: boolean) =>
  db.prepare('UPDATE tests SET archived = ?, published = ?, updated_at = ? WHERE id = ?').run(
    archived ? 1 : 0,
    archived ? 0 : 1,
    now(),
    id,
  )

/** 6 belgili guruh taklif kodi (adashtiradigan 0/O, 1/I yo'q) */
export const makeInviteCode = async () => {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  for (;;) {
    const code = Array.from({ length: 6 }, () => abc[Math.floor(Math.random() * abc.length)]).join('')
    if (!(await db.prepare('SELECT 1 FROM study_groups WHERE invite_code = ?').get(code))) return code
  }
}
