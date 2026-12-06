import { Router } from 'express'
import { z } from 'zod'
import { HttpError, requireAuth } from '../auth.ts'
import { db, iso, now } from '../db.ts'
import { getPaymentProvider } from '../lib/payments.ts'
import type { SubscriptionPlan, SubscriptionStatus } from '../../../shared/types.ts'

const r = Router()
r.use(requireAuth)

/** Hozircha kod ichida qattiq yozilgan (admin panelda tahrirlash keyingi bosqich) */
export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  { id: '1m', title: '1 oy', days: 30, priceUzs: 49000 },
  { id: '3m', title: '3 oy', days: 90, priceUzs: 129000 },
  { id: '12m', title: '12 oy', days: 365, priceUzs: 399000 },
]

r.get('/me/subscription', async (req, res) => {
  const u = req.user!
  const payments = (await db
    .prepare(
      `SELECT pt.id, pt.provider, pt.amount, pt.status, pt.created_at, s.plan FROM payment_transactions pt
       LEFT JOIN subscriptions s ON s.id = pt.subscription_id WHERE pt.user_id = ? ORDER BY pt.created_at DESC LIMIT 50`,
    )
    .all(u.id)) as { id: number; provider: string; amount: number; status: string; created_at: number; plan: string | null }[]

  const status: SubscriptionStatus = {
    premiumUntil: iso(u.premium_until),
    active: !!u.premium_until && u.premium_until > now(),
    plans: SUBSCRIPTION_PLANS,
    payments: payments.map((p) => ({
      id: p.id,
      provider: p.provider,
      amount: p.amount,
      status: p.status,
      createdAt: iso(p.created_at)!,
      plan: p.plan ?? '—',
    })),
  }
  res.json(status)
})

r.post('/me/subscription/checkout', async (req, res) => {
  const u = req.user!
  const body = z.object({ planId: z.string(), promoCode: z.string().trim().max(40).optional() }).parse(req.body)
  const plan = SUBSCRIPTION_PLANS.find((p) => p.id === body.planId)
  if (!plan) throw new HttpError(404, 'Reja topilmadi')

  let amount = plan.priceUzs
  let promoId: number | null = null
  if (body.promoCode) {
    const promo = (await db.prepare('SELECT * FROM promo_codes WHERE code = ?').get(body.promoCode.toUpperCase())) as
      | { id: number; discount_type: string; discount_value: number; max_uses: number | null; used_count: number; expires_at: number | null; active: number }
      | undefined
    if (!promo || !promo.active) throw new HttpError(404, 'Promo kod topilmadi yoki faol emas')
    if (promo.expires_at && promo.expires_at < now()) throw new HttpError(400, 'Promo kod muddati tugagan')
    if (promo.max_uses !== null && promo.used_count >= promo.max_uses) throw new HttpError(400, 'Promo kod limiti tugagan')
    const already = await db.prepare('SELECT 1 FROM promo_code_usages WHERE promo_code_id = ? AND user_id = ?').get(promo.id, u.id)
    if (already) throw new HttpError(409, 'Siz bu promo koddan allaqachon foydalangansiz')
    amount =
      promo.discount_type === 'percent'
        ? Math.max(0, Math.round(amount * (1 - promo.discount_value / 100)))
        : Math.max(0, amount - promo.discount_value)
    promoId = promo.id
  }

  let provider: ReturnType<typeof getPaymentProvider>
  try {
    provider = getPaymentProvider()
  } catch {
    throw new HttpError(501, "To'lov tizimi hali ulanmagan. Administratorga murojaat qiling.")
  }
  const charge = await provider.charge({ userId: u.id, amountUzs: amount, description: `MockRead ${plan.title}` })

  const periodEnd = now() + plan.days * 86400000
  const subInfo = await db
    .prepare('INSERT INTO subscriptions (user_id, plan, status, started_at, current_period_end, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(u.id, plan.id, charge.status === 'completed' ? 'active' : 'pending', now(), periodEnd, now())
  await db
    .prepare('INSERT INTO payment_transactions (user_id, subscription_id, provider, amount, status, external_ref, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(u.id, subInfo.lastInsertRowid, provider.id, amount, charge.status, charge.externalRef, now())

  if (charge.status === 'completed') {
    const base = Math.max(u.premium_until ?? 0, now())
    await db.prepare('UPDATE users SET premium_until = ? WHERE id = ?').run(base + plan.days * 86400000, u.id)
    if (promoId) await db.prepare('INSERT INTO promo_code_usages (promo_code_id, user_id, used_at) VALUES (?, ?, ?)').run(promoId, u.id, now())
    if (promoId) await db.prepare('UPDATE promo_codes SET used_count = used_count + 1 WHERE id = ?').run(promoId)
  }

  const fresh = (await db.prepare('SELECT premium_until FROM users WHERE id = ?').get(u.id)) as { premium_until: number | null }
  res.json({ ok: true, status: charge.status, amountUzs: amount, premiumUntil: iso(fresh.premium_until) })
})

export default r
