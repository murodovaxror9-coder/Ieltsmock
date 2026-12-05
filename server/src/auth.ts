import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'
import type { NextFunction, Request, Response } from 'express'
import { db, getUserById, now, type UserRow } from './db.ts'
import { env } from './env.ts'
import type { Role } from '../../shared/types.ts'

declare module 'express-serve-static-core' {
  interface Request {
    user?: UserRow
  }
}

export class HttpError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

/* ───────────── JWT ───────────── */

export const signToken = (userId: number) => jwt.sign({ uid: userId }, env.jwtSecret, { expiresIn: '30d' })

export const requireAuth = async (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization ?? ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!token) return next(new HttpError(401, 'Avval tizimga kiring'))
  try {
    const { uid } = jwt.verify(token, env.jwtSecret) as { uid: number }
    const user = await getUserById(uid)
    if (!user) return next(new HttpError(401, 'Foydalanuvchi topilmadi'))
    if (user.blocked) return next(new HttpError(403, 'Hisobingiz bloklangan'))
    req.user = user
    next()
  } catch {
    next(new HttpError(401, 'Sessiya muddati tugagan, qaytadan kiring'))
  }
}

export const requireRole =
  (...roles: Role[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) return next(new HttpError(403, 'Bu bo‘limga ruxsat yo‘q'))
    next()
  }

/* ───────────── Telegram login kodlari ───────────── */

export const CODE_TTL_MS = 5 * 60 * 1000
const CODE_COOLDOWN_MS = 30 * 1000

const hashCode = (code: string) => crypto.createHash('sha256').update(`${env.jwtSecret}:${code}`).digest('hex')

/**
 * Foydalanuvchi uchun yangi 6 xonali kod yaratadi.
 * Eski ishlatilmagan kodlar bekor qilinadi. 30 soniyada bir martadan ko'p berilmaydi.
 */
export const createLoginCode = async (userId: number): Promise<{ code: string } | { waitSec: number }> => {
  const last = (await db
    .prepare('SELECT created_at FROM login_codes WHERE user_id = ? ORDER BY created_at DESC LIMIT 1')
    .get(userId)) as { created_at: number } | undefined
  if (last && now() - last.created_at < CODE_COOLDOWN_MS) {
    return { waitSec: Math.ceil((CODE_COOLDOWN_MS - (now() - last.created_at)) / 1000) }
  }
  await db.prepare('UPDATE login_codes SET used_at = ? WHERE user_id = ? AND used_at IS NULL').run(now(), userId)

  let code = ''
  for (let i = 0; i < 20; i++) {
    code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0')
    const clash = await db
      .prepare('SELECT 1 FROM login_codes WHERE code_hash = ? AND used_at IS NULL AND expires_at > ?')
      .get(hashCode(code), now())
    if (!clash) break
  }
  await db.prepare('INSERT INTO login_codes (code_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)').run(
    hashCode(code),
    userId,
    now() + CODE_TTL_MS,
    now(),
  )
  // Eski yozuvlarni tozalash
  await db.prepare('DELETE FROM login_codes WHERE expires_at < ?').run(now() - 24 * 3600 * 1000)
  return { code }
}

/** Kodni tekshiradi va bir martalik qilib "ishlatilgan" deb belgilaydi */
export const consumeLoginCode = async (code: string): Promise<UserRow | null> => {
  const clean = code.replace(/\D/g, '')
  if (clean.length !== 6) return null
  const row = (await db
    .prepare('SELECT * FROM login_codes WHERE code_hash = ? AND used_at IS NULL AND expires_at > ? ORDER BY id DESC LIMIT 1')
    .get(hashCode(clean), now())) as { id: number; user_id: number } | undefined
  if (!row) return null
  await db.prepare('UPDATE login_codes SET used_at = ? WHERE id = ?').run(now(), row.id)
  await db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').run(now(), row.user_id)
  return (await getUserById(row.user_id)) ?? null
}
