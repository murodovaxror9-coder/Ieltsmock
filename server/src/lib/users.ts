import { centerIsActive, db, getCenter, getUserByTelegram, hasFullAccess, iso, normalizePhone, now, toUser, type UserRow } from '../db.ts'
import { env } from '../env.ts'
import type { Me } from '../../../shared/types.ts'

interface TgProfile {
  telegramId: string
  firstName: string
  lastName?: string | null
  username?: string | null
  phone?: string | null
}

/** Botdan kelgan foydalanuvchini yaratadi yoki yangilaydi */
export const upsertTelegramUser = (p: TgProfile): UserRow => {
  const phone = p.phone ? normalizePhone(p.phone) : null
  const existing = getUserByTelegram(p.telegramId)
  const isAdminPhone = !!phone && env.adminPhones.includes(phone)

  if (existing) {
    // Telefon boshqa hisobga bog'langan bo'lsa — uni bo'shatamiz (raqam yangi egasiga o'tdi)
    if (phone && phone !== existing.phone) {
      db.prepare('UPDATE users SET phone = NULL WHERE phone = ? AND id != ?').run(phone, existing.id)
    }
    db.prepare(
      `UPDATE users SET first_name = ?, last_name = ?, username = ?, phone = COALESCE(?, phone),
       role = CASE WHEN ? THEN 'ADMIN' ELSE role END WHERE id = ?`,
    ).run(p.firstName, p.lastName ?? null, p.username ?? null, phone, isAdminPhone ? 1 : 0, existing.id)
    return getUserByTelegram(p.telegramId)!
  }

  if (phone) db.prepare('UPDATE users SET phone = NULL WHERE phone = ?').run(phone)
  db.prepare(
    `INSERT INTO users (telegram_id, username, first_name, last_name, phone, role, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(p.telegramId, p.username ?? null, p.firstName, p.lastName ?? null, phone, isAdminPhone ? 'ADMIN' : 'STUDENT', now())
  return getUserByTelegram(p.telegramId)!
}

export const buildMe = (u: UserRow): Me => {
  const c = u.center_id ? getCenter(u.center_id) : undefined
  return {
    ...toUser(u),
    center: c ? { id: c.id, name: c.name, active: centerIsActive(c), expiresAt: iso(c.expires_at) } : null,
    fullAccess: hasFullAccess(u),
  }
}
