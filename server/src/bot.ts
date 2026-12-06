import { Bot, InlineKeyboard, Keyboard, type BotConfig, type Context } from 'grammy'
import { createLoginCode, CODE_TTL_MS, HttpError } from './auth.ts'
import { db, getUserByTelegram, type UserRow } from './db.ts'
import { env } from './env.ts'
import { joinGroupByCode } from './lib/groups.ts'
import { escapeHtml, setSender } from './lib/notify.ts'
import { recordReferral } from './lib/referrals.ts'
import { upsertTelegramUser } from './lib/users.ts'

const BTN = {
  code: '🔑 Kirish kodi',
  results: '📊 Natijalarim',
  join: '👥 Guruhga qo‘shilish',
  help: 'ℹ️ Yordam',
}

const menu = () =>
  new Keyboard().text(BTN.code).text(BTN.results).row().text(BTN.join).text(BTN.help).resized().persistent()

const contactKeyboard = () => new Keyboard().requestContact('📱 Telefon raqamni yuborish').resized().oneTime()

/** Telegram https bo'lmagan (localhost) havolali tugmalarni qabul qilmaydi */
const canLink = env.webUrl.startsWith('https://')

const ROLE_LABEL: Record<string, string> = {
  ADMIN: 'Administrator',
  CENTER_ADMIN: 'Markaz administratori',
  TEACHER: 'O‘qituvchi',
  STUDENT: 'Talaba',
}

/** Bot va barcha handlerlarni yaratadi (ishga tushirmaydi) */
export const createBot = (token: string, botInfo?: BotConfig<Context>['botInfo']) => {
  const bot = new Bot(token, botInfo ? { botInfo } : undefined)
  const pm = bot.chatType('private')

  setSender((chatId, html) =>
    bot.api.sendMessage(chatId, html, { parse_mode: 'HTML', link_preview_options: { is_disabled: true } }),
  )

  /** Ro'yxatdan o'tgandan keyin bajariladigan guruhga qo'shilish so'rovlari */
  const pendingJoin = new Map<string, string>()
  /** Ro'yxatdan o'tgandan keyin qayd etiladigan referral kodi (kim taklif qilgani) */
  const pendingRef = new Map<string, string>()
  /** "Guruh kodini yuboring" holatidagi foydalanuvchilar */
  const awaitingJoin = new Set<string>()

  const registered = async (ctx: Context): Promise<UserRow | undefined> => {
    const u = await getUserByTelegram(String(ctx.from!.id))
    return u?.phone ? u : undefined
  }

  const askContact = (ctx: Context) =>
    ctx.reply(
      'Assalomu alaykum! 👋\n\n<b>MockRead</b> — IELTS va CEFR Reading mock testlari platformasi.\n\nRo‘yxatdan o‘tish uchun pastdagi tugma orqali telefon raqamingizni yuboring.',
      { parse_mode: 'HTML', reply_markup: contactKeyboard() },
    )

  const doJoin = async (ctx: Context, user: UserRow, code: string) => {
    try {
      const { group, center } = await joinGroupByCode(user, code)
      await ctx.reply(`✅ Siz <b>${escapeHtml(center.name)}</b> markazining «${escapeHtml(group.name)}» guruhiga qo‘shildingiz!`, {
        parse_mode: 'HTML',
        reply_markup: menu(),
      })
    } catch (e) {
      await ctx.reply(`❌ ${e instanceof HttpError ? e.message : 'Xatolik yuz berdi'}`, { reply_markup: menu() })
    }
  }

  const sendCode = async (ctx: Context) => {
    const user = await registered(ctx)
    if (!user) return askContact(ctx)
    if (user.blocked) return ctx.reply('⛔ Hisobingiz bloklangan.')
    const out = await createLoginCode(user.id)
    if ('waitSec' in out) return ctx.reply(`⏳ Yangi kodni ${out.waitSec} soniyadan keyin olishingiz mumkin.`)
    const kb = canLink ? new InlineKeyboard().url('🌐 Saytga kirish', `${env.webUrl}/login?code=${out.code}`) : undefined
    await ctx.reply(
      `🔑 Kirish kodingiz:\n\n<code>${out.code}</code>\n\n⏱ ${CODE_TTL_MS / 60000} daqiqa amal qiladi. Kodni hech kimga bermang!\n🌐 ${env.webUrl}/login`,
      { parse_mode: 'HTML', reply_markup: kb, link_preview_options: { is_disabled: true } },
    )
  }

  pm.command('start', async (ctx) => {
    const payload = ctx.match?.trim() ?? ''
    const joinCode = payload.startsWith('join_') ? payload.slice(5) : ''
    const refCode = payload.startsWith('ref_') ? payload.slice(4) : ''
    const user = await registered(ctx)
    if (!user) {
      if (joinCode) pendingJoin.set(String(ctx.from.id), joinCode)
      if (refCode) pendingRef.set(String(ctx.from.id), refCode)
      return askContact(ctx)
    }
    if (joinCode) return doJoin(ctx, user, joinCode)
    if (payload === 'login') return sendCode(ctx)
    await ctx.reply(
      `Xush kelibsiz, <b>${escapeHtml(user.first_name)}</b>! (${ROLE_LABEL[user.role]})\n\nSaytga kirish uchun «${BTN.code}» tugmasini bosing.`,
      { parse_mode: 'HTML', reply_markup: menu() },
    )
  })

  pm.on('message:contact', async (ctx) => {
    const c = ctx.message.contact
    // Faqat o'z raqamini yuborishga ruxsat (boshqa odamning kontaktini emas)
    if (c.user_id !== ctx.from.id) {
      return ctx.reply('Iltimos, pastdagi tugma orqali o‘zingizning raqamingizni yuboring.', { reply_markup: contactKeyboard() })
    }
    const user = await upsertTelegramUser({
      telegramId: String(ctx.from.id),
      firstName: ctx.from.first_name,
      lastName: ctx.from.last_name,
      username: ctx.from.username,
      phone: c.phone_number,
    })
    await ctx.reply(`✅ Ro‘yxatdan o‘tdingiz! Rolingiz: <b>${ROLE_LABEL[user.role]}</b>`, {
      parse_mode: 'HTML',
      reply_markup: menu(),
    })
    const pending = pendingJoin.get(String(ctx.from.id))
    if (pending) {
      pendingJoin.delete(String(ctx.from.id))
      await doJoin(ctx, user, pending)
    }
    const ref = pendingRef.get(String(ctx.from.id))
    if (ref) {
      pendingRef.delete(String(ctx.from.id))
      void recordReferral(ref, user.id)
    }
    await sendCode(ctx)
  })

  pm.command(['code', 'login'], sendCode)
  pm.hears(BTN.code, sendCode)

  const showResults = async (ctx: Context) => {
    const user = await registered(ctx)
    if (!user) return askContact(ctx)
    const rows = (await db
      .prepare(
        `SELECT a.grade, a.correct, a.total, a.finished_at, t.title FROM attempts a JOIN tests t ON t.id = a.test_id
         WHERE a.user_id = ? AND a.finished_at IS NOT NULL ORDER BY a.finished_at DESC LIMIT 8`,
      )
      .all(user.id)) as { grade: string; correct: number; total: number; finished_at: number; title: string }[]
    if (!rows.length) return ctx.reply('Hali birorta test ishlamagansiz. Saytga kirib birinchi testni boshlang! 🚀')
    const lines = rows.map(
      (r) =>
        `• <b>${escapeHtml(r.grade)}</b> — ${escapeHtml(r.title)} (${r.correct}/${r.total})\n   <i>${new Date(r.finished_at).toLocaleDateString('uz-UZ', { timeZone: 'Asia/Tashkent' })}</i>`,
    )
    await ctx.reply(`📊 <b>Oxirgi natijalaringiz</b>\n\n${lines.join('\n')}`, { parse_mode: 'HTML' })
  }
  pm.command('results', showResults)
  pm.hears(BTN.results, showResults)

  const askJoin = async (ctx: Context) => {
    if (!(await registered(ctx))) return askContact(ctx)
    awaitingJoin.add(String(ctx.from!.id))
    await ctx.reply('Guruh kodini yuboring (masalan: <code>K7QH2M</code>). Kodni o‘qituvchingizdan oling.', { parse_mode: 'HTML' })
  }
  pm.hears(BTN.join, askJoin)
  pm.command('join', async (ctx) => {
    const code = ctx.match?.trim()
    const user = await registered(ctx)
    if (!user) return askContact(ctx)
    if (!code) return askJoin(ctx)
    await doJoin(ctx, user, code)
  })

  const help = (ctx: Context) =>
    ctx.reply(
      [
        '<b>MockRead bot</b>',
        '',
        `${BTN.code} — saytga kirish uchun bir martalik kod`,
        `${BTN.results} — oxirgi test natijalari`,
        `${BTN.join} — o‘quv markazi guruhiga kod bilan qo‘shilish`,
        '',
        `🌐 Sayt: ${env.webUrl}`,
      ].join('\n'),
      { parse_mode: 'HTML', link_preview_options: { is_disabled: true } },
    )
  pm.command('help', help)
  pm.hears(BTN.help, help)

  pm.on('message:text', async (ctx) => {
    const id = String(ctx.from.id)
    const text = ctx.message.text.trim()
    const user = await registered(ctx)
    if (!user) return askContact(ctx)
    if (awaitingJoin.has(id) || /^[A-Za-z0-9]{6}$/.test(text)) {
      awaitingJoin.delete(id)
      return doJoin(ctx, user, text)
    }
    await ctx.reply('Kerakli bo‘limni pastdagi menyudan tanlang 👇', { reply_markup: menu() })
  })

  bot.catch((err) => console.error('[bot]', err.message))
  return bot
}

export const startBot = () => {
  if (!env.botToken) {
    console.log('⚠️  BOT_TOKEN berilmagan — Telegram bot ishga tushmadi (xabarlar konsolga yoziladi)')
    return null
  }
  const bot = createBot(env.botToken)

  void bot.api
    .setMyCommands([
      { command: 'code', description: 'Saytga kirish kodi' },
      { command: 'results', description: 'Natijalarim' },
      { command: 'join', description: 'Guruhga qo‘shilish' },
      { command: 'help', description: 'Yordam' },
    ])
    .catch(() => {})

  // Diqqat: `bot.start()` qaytargan promise polling tsikli davomida (masalan boshqa joyda bot
  // ishga tushgan bo'lsa, Telegram 409 "Conflict" xatosi bilan) rad etilishi mumkin. `.catch` bo'lmasa
  // bu "unhandled rejection" sifatida butun Node jarayonini o'chirib qo'yardi — shu sababli ushlab olinadi.
  void bot
    .start({
      drop_pending_updates: true,
      onStart: (me) => console.log(`🤖 Bot ishga tushdi: @${me.username}`),
    })
    .catch((err) => console.error('[bot] polling xatosi (server ishlashda davom etadi):', err instanceof Error ? err.message : err))
  return bot
}
