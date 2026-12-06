import { db, getUserById, now } from '../db.ts'
import { addXp } from './gamification.ts'

/**
 * Yangi foydalanuvchi referral havola orqali ro'yxatdan o'tganda chaqiriladi.
 * Noma'lum kod, o'zini-o'zi taklif qilish va takroriy referred-user avtomatik e'tiborsiz qoldiriladi
 * (oxirgisi `referrals.referred_user_id UNIQUE` orqali DB darajasida ham himoyalangan).
 */
export const recordReferral = async (referrerCode: string, referredUserId: number) => {
  const referrer = (await db.prepare('SELECT id FROM users WHERE referral_code = ?').get(referrerCode)) as { id: number } | undefined
  if (!referrer || referrer.id === referredUserId) return
  try {
    await db
      .prepare('INSERT INTO referrals (referrer_user_id, referred_user_id, status, created_at) VALUES (?, ?, ?, ?)')
      .run(referrer.id, referredUserId, 'pending', now())
  } catch {
    return // UNIQUE buzildi — bu foydalanuvchi allaqachon kimdir tomonidan taklif qilingan deb qayd etilgan
  }
  await rewardReferral(referrer.id, referredUserId)
}

const rewardReferral = async (referrerId: number, referredUserId: number) => {
  const cfg = (await db.prepare('SELECT * FROM referral_rewards WHERE id = 1').get()) as {
    bonus_xp: number
    bonus_premium_days: number
  }
  await addXp(referrerId, cfg.bonus_xp)
  if (cfg.bonus_premium_days > 0) {
    const referrer = await getUserById(referrerId)
    const base = Math.max(referrer?.premium_until ?? 0, now())
    await db.prepare('UPDATE users SET premium_until = ? WHERE id = ?').run(base + cfg.bonus_premium_days * 86400000, referrerId)
  }
  await db
    .prepare(`UPDATE referrals SET status = 'rewarded', rewarded_at = ? WHERE referrer_user_id = ? AND referred_user_id = ?`)
    .run(now(), referrerId, referredUserId)
}
