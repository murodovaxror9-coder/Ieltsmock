import { ACHIEVEMENTS, db, now, type UserRow } from '../db.ts'

const ASIA_OFFSET = 5 * 3600000
export const todayStr = (ms = Date.now()) => new Date(ms + ASIA_OFFSET).toISOString().slice(0, 10)
const addDays = (date: string, n: number) => new Date(new Date(date + 'T00:00:00Z').getTime() + n * 86400000).toISOString().slice(0, 10)

export const addXp = async (userId: number, amount: number) => {
  if (amount === 0) return
  await db.prepare('UPDATE users SET xp = xp + ? WHERE id = ?').run(amount, userId)
}

export const grantAchievement = async (userId: number, achievementId: string) => {
  if (!ACHIEVEMENTS.some((a) => a.id === achievementId)) return
  await db
    .prepare('INSERT INTO user_achievements (user_id, achievement_id, earned_at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING')
    .run(userId, achievementId, now())
}

/** Mock-test (full attempt) yakunlanganda chaqiriladi — yutuqlarni tekshiradi, kichik XP beradi */
export const onAttemptFinished = async (userId: number, testId: string, correct: number, total: number) => {
  await addXp(userId, 15)
  const { c: totalAttempts } = (await db
    .prepare('SELECT COUNT(*) c FROM attempts WHERE user_id = ? AND finished_at IS NOT NULL')
    .get(userId)) as { c: number }
  if (totalAttempts >= 1) await grantAchievement(userId, 'first_test')
  if (totalAttempts >= 10) await grantAchievement(userId, 'ten_tests')
  if (total > 0 && correct === total) await grantAchievement(userId, 'perfect_score')

  const prev = (await db
    .prepare(
      `SELECT correct, total FROM attempts WHERE user_id = ? AND test_id = ? AND finished_at IS NOT NULL
       ORDER BY finished_at DESC LIMIT 1 OFFSET 1`,
    )
    .get(userId, testId)) as { correct: number; total: number } | undefined
  if (prev && prev.total > 0 && total > 0 && correct / total > prev.correct / prev.total) {
    await grantAchievement(userId, 'improvement')
  }
}

/**
 * Kunlik mashq bajarilganda streak'ni yangilaydi (bir kunda faqat bir marta hisoblanadi).
 * Qaytaradi: { current, longest, changed } — `changed` false bo'lsa, bugun allaqachon hisoblangan.
 */
export const bumpStreak = async (u: UserRow): Promise<{ current: number; longest: number; changed: boolean }> => {
  const today = todayStr()
  if (u.last_practice_date === today) return { current: u.streak_current, longest: u.streak_longest, changed: false }
  const yesterday = addDays(today, -1)
  const current = u.last_practice_date === yesterday ? u.streak_current + 1 : 1
  const longest = Math.max(u.streak_longest, current)
  await db.prepare('UPDATE users SET streak_current = ?, streak_longest = ?, last_practice_date = ? WHERE id = ?').run(current, longest, today, u.id)
  if (current >= 7) await grantAchievement(u.id, 'streak_7')
  return { current, longest, changed: true }
}
