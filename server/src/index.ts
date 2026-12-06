import cors from 'cors'
import express, { type NextFunction, type Request, type Response } from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { ZodError } from 'zod'
import { HttpError } from './auth.ts'
import { startBot } from './bot.ts'
import { migrate, seedTests } from './db.ts'
import { env } from './env.ts'
import { startDailyReminders } from './lib/reminders.ts'
import adminRoutes from './routes/admin.ts'
import authRoutes from './routes/auth.ts'
import centerRoutes from './routes/center.ts'
import billingRoutes from './routes/billing.ts'
import practiceRoutes from './routes/practice.ts'
import progressRoutes from './routes/progress.ts'
import referralRoutes from './routes/referral.ts'
import studentRoutes from './routes/student.ts'
import vocabularyRoutes from './routes/vocabulary.ts'

await migrate()
const seededCount = await seedTests()
if (seededCount > 0) console.log(`📚 ${seededCount} ta yangi namunaviy test bazaga qo‘shildi`)

const app = express()
app.set('trust proxy', 1)
app.use(cors({ origin: env.isProd ? env.webUrl : true }))
app.use(express.json({ limit: '2mb' }))

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})
app.get('/api/version', (_req, res) => {
  // Render har bir deployga avtomatik shu env'larni beradi — qaysi commit ishlab turganini
  // tezda aniqlash uchun (masalan eski/yangi deploy farqini tekshirishda)
  res.json({
    commit: process.env.RENDER_GIT_COMMIT ?? null,
    branch: process.env.RENDER_GIT_BRANCH ?? null,
    bootedAt: new Date().toISOString(),
  })
})
app.use('/api', authRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/center', centerRoutes)
app.use('/api', studentRoutes)
app.use('/api', practiceRoutes)
app.use('/api', vocabularyRoutes)
app.use('/api', progressRoutes)
app.use('/api', referralRoutes)
app.use('/api', billingRoutes)

app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Endpoint topilmadi')))

// Production: web build'ni ham shu server beradi (bitta domen, bitta port)
if (fs.existsSync(path.join(env.webDist, 'index.html'))) {
  app.use(express.static(env.webDist, { index: false, maxAge: '7d' }))
  app.get(/^\/(?!api\/).*/, (_req, res) => {
    res.sendFile(path.join(env.webDist, 'index.html'))
  })
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ZodError) {
    return res.status(400).json({ error: 'Ma’lumotlar noto‘g‘ri', details: err.issues.map((i) => `${i.path.join('.')}: ${i.message}`) })
  }
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, details: (err as HttpError & { details?: string[] }).details })
  }
  if (err instanceof SyntaxError) return res.status(400).json({ error: 'JSON noto‘g‘ri' })
  console.error(err)
  res.status(500).json({ error: 'Serverda xatolik' })
})

app.listen(env.port, () => {
  console.log(`🚀 API: http://localhost:${env.port}/api`)
  if (env.devLogin) console.log('🧪 DEV_LOGIN yoqilgan — bot’siz sinov login ishlaydi')
})

startBot()
startDailyReminders()


