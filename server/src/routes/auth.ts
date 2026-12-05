import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { z } from 'zod'
import { consumeLoginCode, createLoginCode, HttpError, requireAuth, signToken } from '../auth.ts'
import { env } from '../env.ts'
import { buildMe, upsertTelegramUser } from '../lib/users.ts'

const r = Router()

r.get('/config', (_req, res) => {
  res.json({ botUsername: env.botUsername, devLogin: env.devLogin })
})

// Kodni taxmin qilishga urinishlarning oldini olish: IP bo'yicha 10 daqiqada 15 ta xato urinish
const verifyLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 15,
  // Muvaffaqiyatli kirishlar hisoblanmaydi (bir IP ortida ko'p foydalanuvchi bo'lishi mumkin)
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Juda ko‘p urinish. 10 daqiqadan keyin qayta urinib ko‘ring.' },
})

r.post('/auth/verify', verifyLimiter, async (req, res) => {
  const { code } = z.object({ code: z.string().min(6).max(12) }).parse(req.body)
  const user = await consumeLoginCode(code)
  if (!user) throw new HttpError(400, 'Kod noto‘g‘ri yoki muddati o‘tgan. Botdan yangi kod oling.')
  if (user.blocked) throw new HttpError(403, 'Hisobingiz bloklangan')
  res.json({ token: signToken(user.id), user: await buildMe(user) })
})

/**
 * Faqat lokal sinov uchun (DEV_LOGIN=true): bot'siz foydalanuvchi yaratib, kod qaytaradi.
 * Production'da bu endpoint umuman mavjud emas.
 */
if (env.devLogin) {
  r.post('/auth/dev-code', async (req, res) => {
    const body = z
      .object({ telegramId: z.string().min(1), firstName: z.string().min(1), phone: z.string().optional() })
      .parse(req.body)
    const user = await upsertTelegramUser(body)
    const out = await createLoginCode(user.id)
    if ('waitSec' in out) throw new HttpError(429, `${out.waitSec} soniyadan keyin urinib ko‘ring`)
    res.json({ code: out.code })
  })
}

r.get('/auth/me', requireAuth, async (req, res) => {
  res.json(await buildMe(req.user!))
})

export default r
