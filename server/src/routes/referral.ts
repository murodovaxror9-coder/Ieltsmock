import { Router } from 'express'
import { requireAuth } from '../auth.ts'
import { db, ensureReferralCode, fullName, iso } from '../db.ts'
import { env } from '../env.ts'
import type { ReferralInfo } from '../../../shared/types.ts'

const r = Router()
r.use(requireAuth)

r.get('/me/referral', async (req, res) => {
  const u = req.user!
  const code = await ensureReferralCode(u)
  const cfg = (await db.prepare('SELECT * FROM referral_rewards WHERE id = 1').get()) as {
    bonus_xp: number
    bonus_premium_days: number
  }
  const history = (await db
    .prepare(
      `SELECT u2.first_name, u2.last_name, r.status, r.created_at FROM referrals r
       JOIN users u2 ON u2.id = r.referred_user_id WHERE r.referrer_user_id = ? ORDER BY r.created_at DESC LIMIT 100`,
    )
    .all(u.id)) as { first_name: string; last_name: string | null; status: string; created_at: number }[]

  const info: ReferralInfo = {
    code,
    link: env.botUsername ? `https://t.me/${env.botUsername}?start=ref_${code}` : '',
    invitedCount: history.length,
    rewardedCount: history.filter((h) => h.status === 'rewarded').length,
    bonusXp: cfg.bonus_xp,
    bonusPremiumDays: cfg.bonus_premium_days,
    history: history.map((h) => ({ name: fullName(h), status: h.status, createdAt: iso(h.created_at)! })),
  }
  res.json(info)
})

export default r
