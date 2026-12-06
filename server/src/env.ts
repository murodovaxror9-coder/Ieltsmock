import 'dotenv/config'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const isProd = process.env.NODE_ENV === 'production'
const jwtSecret = process.env.JWT_SECRET ?? ''

if (isProd && (jwtSecret.length < 32 || jwtSecret.startsWith('change-me'))) {
  throw new Error('JWT_SECRET production uchun kamida 32 belgili tasodifiy satr bo‘lishi kerak')
}

const tursoUrl = process.env.TURSO_DATABASE_URL ?? ''
if (isProd && !tursoUrl) {
  throw new Error('TURSO_DATABASE_URL o‘rnatilmagan')
}

export const env = {
  isProd,
  port: Number(process.env.PORT ?? 4000),
  webUrl: (process.env.WEB_URL ?? 'http://localhost:5173').replace(/\/$/, ''),
  jwtSecret: jwtSecret || 'dev-only-secret-do-not-use-in-production',
  /** Turso (libSQL) — doimiy, bulutli SQLite-mos baza. Mahalliyda ham shu bazaga ulanadi. */
  tursoUrl: tursoUrl || 'file:' + path.resolve(root, process.env.DB_FILE ?? 'data/mockread.db'),
  tursoAuthToken: process.env.TURSO_AUTH_TOKEN,
  botToken: process.env.BOT_TOKEN ?? '',
  botUsername: (process.env.BOT_USERNAME ?? '').replace(/^@/, ''),
  adminPhones: (process.env.ADMIN_PHONES ?? '')
    .split(',')
    .map((p) => p.replace(/\D/g, ''))
    .filter(Boolean),
  devLogin: !isProd && process.env.DEV_LOGIN === 'true',
  webDist: path.resolve(root, '../web/dist'),
  /** Admin panelidagi fikr-mulohazalarni AI bilan tahlil qilish uchun (ixtiyoriy) */
  geminiApiKey: process.env.GEMINI_API_KEY ?? '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-flash-latest',
}
