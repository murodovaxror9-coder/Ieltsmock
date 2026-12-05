/**
 * Telegram orqali xabar yuborish. Bot ishga tushganda setSender() bilan ulanadi.
 * Bot bo'lmasa (BOT_TOKEN yo'q) — xabarlar shunchaki konsolga yoziladi.
 */
type Sender = (chatId: string, html: string) => Promise<unknown>

let sender: Sender | null = null

export const setSender = (s: Sender) => {
  sender = s
}

export const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export const notify = async (chatId: string, html: string) => {
  if (!sender) {
    console.log(`[notify → ${chatId}] ${html.replace(/<[^>]+>/g, '')}`)
    return false
  }
  try {
    await sender(chatId, html)
    return true
  } catch (e) {
    // Foydalanuvchi botni bloklagan bo'lishi mumkin — jim o'tkazib yuboramiz
    console.warn(`[notify] ${chatId}: ${(e as Error).message}`)
    return false
  }
}

/** Ko'p foydalanuvchiga navbat bilan yuborish (Telegram limiti ~30 xabar/soniya) */
export const notifyMany = async (chatIds: string[], html: string) => {
  let sent = 0
  for (const id of chatIds) {
    if (await notify(id, html)) sent++
    await new Promise((r) => setTimeout(r, 45))
  }
  return sent
}
