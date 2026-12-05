import Database from 'better-sqlite3'
import fs from 'node:fs'
import path from 'node:path'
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

fs.mkdirSync(path.dirname(env.dbFile), { recursive: true })

export const db = new Database(env.dbFile)
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

db.exec(`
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
  question_count  INTEGER NOT NULL,
  part_count      INTEGER NOT NULL,
  data            TEXT NOT NULL,
  created_at      INTEGER NOT NULL,
  updated_at      INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS assignments (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  group_id    INTEGER NOT NULL REFERENCES study_groups(id) ON DELETE CASCADE,
  test_id     TEXT NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  due_at      INTEGER,
  created_by  INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at  INTEGER NOT NULL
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
`)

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
})

export const getUserById = (id: number) => db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined
export const getUserByTelegram = (tgId: string) =>
  db.prepare('SELECT * FROM users WHERE telegram_id = ?').get(tgId) as UserRow | undefined
export const getUserByPhone = (phone: string) =>
  db.prepare('SELECT * FROM users WHERE phone = ?').get(normalizePhone(phone)) as UserRow | undefined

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

export const getCenter = (id: number) => db.prepare('SELECT * FROM centers WHERE id = ?').get(id) as CenterRow | undefined

export const centerIsActive = (c: CenterRow | undefined) => !!c && !!c.active && (!c.expires_at || c.expires_at > now())

/** Foydalanuvchi barcha (pullik) testlarga kira oladimi */
export const hasFullAccess = (u: UserRow) => {
  if (u.role === 'ADMIN') return true
  if (u.premium_until && u.premium_until > now()) return true
  if (u.center_id && centerIsActive(getCenter(u.center_id))) return true
  const rows = db
    .prepare(
      `SELECT c.* FROM group_members gm
       JOIN study_groups g ON g.id = gm.group_id
       JOIN centers c ON c.id = g.center_id
       WHERE gm.user_id = ?`,
    )
    .all(u.id) as CenterRow[]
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
  questionCount: r.question_count,
  partCount: r.part_count,
})

export const getTestRow = (id: string) => db.prepare('SELECT * FROM tests WHERE id = ?').get(id) as TestRow | undefined
export const parseTest = (r: TestRow) => JSON.parse(r.data) as MockTest

export const upsertTest = (t: MockTest, opts: { isFree?: boolean; published?: boolean } = {}) => {
  const existing = getTestRow(t.id)
  const ts = now()
  db.prepare(
    `INSERT INTO tests (id, exam, title, description, duration_min, level, is_free, published, question_count, part_count, data, created_at, updated_at)
     VALUES (@id, @exam, @title, @description, @duration_min, @level, @is_free, @published, @question_count, @part_count, @data, @ts, @ts)
     ON CONFLICT(id) DO UPDATE SET exam=@exam, title=@title, description=@description, duration_min=@duration_min, level=@level,
       is_free=@is_free, published=@published, question_count=@question_count, part_count=@part_count, data=@data, updated_at=@ts`,
  ).run({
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

/** Birinchi ishga tushishda namunaviy testlarni qo'shish */
export const seedIfEmpty = () => {
  const { c } = db.prepare('SELECT COUNT(*) c FROM tests').get() as { c: number }
  if (c > 0) return false
  upsertTest(ielts1, { isFree: true, published: true })
  upsertTest(cefr1, { isFree: true, published: true })
  for (const test of [cefrA2, cefrB1, cefrB2, cefrC1, cefrC2, ielts2, ...cefrAdditional, ...ieltsAdditional]) {
    upsertTest(test, { isFree: true, published: true })
  }
  return true
}

/** 6 belgili guruh taklif kodi (adashtiradigan 0/O, 1/I yo'q) */
export const makeInviteCode = () => {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  for (;;) {
    const code = Array.from({ length: 6 }, () => abc[Math.floor(Math.random() * abc.length)]).join('')
    if (!db.prepare('SELECT 1 FROM study_groups WHERE invite_code = ?').get(code)) return code
  }
}
