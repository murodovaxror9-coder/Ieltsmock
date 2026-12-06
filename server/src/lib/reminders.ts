import { db, now } from '../db.ts'
import { todayStr } from './gamification.ts'
import { notify } from './notify.ts'

const ASIA_OFFSET = 5 * 3600000
const REMINDER_HOUR = 18 // 18:00 (Toshkent) — kunlik mashqni eslatish vaqti
const CHECK_INTERVAL_MS = 15 * 60 * 1000

/** Hozirgi soat Toshkent vaqti bo'yicha eslatish soatiga yetdimi */
const isReminderHour = () => new Date(now() + ASIA_OFFSET).getUTCHours() === REMINDER_HOUR

const sendReminders = async () => {
  const today = todayStr()
  const rows = (await db
    .prepare(
      `SELECT u.id, u.telegram_id FROM users u
       LEFT JOIN user_privacy_settings p ON p.user_id = u.id
       WHERE u.role = 'STUDENT' AND u.blocked = 0
         AND (p.daily_practice_reminders IS NULL OR p.daily_practice_reminders = 1)
         AND (u.last_practice_date IS NULL OR u.last_practice_date != @today)
         AND (u.last_reminder_date IS NULL OR u.last_reminder_date != @today)`,
    )
    .all({ today })) as { id: number; telegram_id: string }[]
  if (!rows.length) return
  for (const u of rows) {
    void notify(u.telegram_id, '📚 Bugun hali kunlik mashqni bajarmagansiz! 5-10 daqiqa ajratib, streak’ingizni davom ettiring.')
  }
  const ids = rows.map((u) => u.id)
  await db.prepare(`UPDATE users SET last_reminder_date = ? WHERE id IN (${ids.map(() => '?').join(',')})`).run(today, ...ids)
}

/** Server ishga tushganda bir marta chaqiriladi — davriy ravishda eslatish soatini tekshiradi */
export const startDailyReminders = () => {
  setInterval(() => void sendReminders().catch((err) => console.error('reminder xatosi:', err)), CHECK_INTERVAL_MS)
  if (isReminderHour()) void sendReminders().catch((err) => console.error('reminder xatosi:', err))
}
