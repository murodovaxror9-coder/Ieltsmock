import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type Lang = 'uz' | 'en'

const KEY = 'mockread-lang'

function readInitial(): Lang {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'uz' || saved === 'en') return saved
  } catch {
    /* xomush */
  }
  return 'uz'
}

interface LangValue {
  lang: Lang
  toggle: () => void
  t: (typeof dict)[Lang]
}

const LangContext = createContext<LangValue | null>(null)

/** Butun ilova bo'ylab umumiy til holati — Landing, Login va panel chrome'da ishlatiladi. */
export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(readInitial)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, lang)
    } catch {
      /* xomush */
    }
  }, [lang])

  const value: LangValue = { lang, toggle: () => setLang((l) => (l === 'uz' ? 'en' : 'uz')), t: dict[lang] }
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang() {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang() LangProvider ichida chaqirilishi kerak')
  return ctx
}

export const dict = {
  uz: {
    nav: { features: 'Imkoniyatlar', centers: 'Markazlar uchun', faq: 'Savollar', login: 'Kirish', cabinet: 'Kabinet' },
    badge: 'IELTS Academic · CEFR Multilevel',
    heroPre: 'Reading’ni haqiqiy imtihon',
    heroHighlight: 'formatida',
    heroPost: 'mashq qiling',
    heroDesc: 'Taymer, matnni belgilash, avtomatik tekshiruv va band/daraja hisobi. O‘quv markazlari uchun — guruhlar, topshiriqlar va natijalar jadvali.',
    ctaTelegram: 'Telegram orqali kirish',
    ctaCenters: 'O‘quv markazlar uchun',
    heroNote: 'Parol yo‘q · Bepul testlar · 20 soniyada ro‘yxatdan o‘tish',
    ticker: [
      'IELTS Academic · 3 passage',
      'CEFR Multilevel · 5 qism',
      '60 daqiqa server taymeri',
      'Split-screen interfeys',
      'Matnni highlight qilish',
      'Band 1.0–9.0 hisob-kitobi',
      'Avtomatik saqlash',
      'Telegram orqali natijalar',
    ],
    steps: [
      ['Botni oching', 'Telegram botga /start bosing va telefon raqamingizni yuboring.'],
      ['Kod oling', '«🔑 Kirish kodi» tugmasi — bot 6 xonali bir martalik kod yuboradi.'],
      ['Kodni kiriting', 'Saytda kodni kiriting — hisobingiz tayyor. Natijalar ham botga keladi.'],
    ],
    featuresTitle: 'Imtihon kunida hech narsa yangilik bo‘lmasin',
    featuresDesc: 'Interfeys kompyuterdagi IELTS va Multilevel imtihoniga imkon qadar yaqin qilingan.',
    features: [
      { t: 'Server nazoratidagi taymer', d: '60 daqiqa. Vaqt tugasa test avtomatik topshiriladi — sahifani yangilash yordam bermaydi.' },
      { t: 'Split-screen', d: 'Chapda matn, o‘ngda savollar. Ajratgichni sudrab kenglikni o‘zgartirish mumkin.' },
      { t: 'Matnni belgilash', d: 'Kalit so‘zlarni highlight qiling — qismlar orasida o‘tganda ham saqlanadi.' },
      { t: 'Band va CEFR daraja', d: 'IELTS band jadvali va Multilevel 75 ballik shkalasi bo‘yicha natija.' },
      { t: 'Avto-saqlash', d: 'Internet uzilsa yoki brauzer yopilsa — javoblar serverda saqlanib turadi.' },
      { t: 'To‘liq tahlil', d: 'Har bir savol bo‘yicha sizning va to‘g‘ri javob, qismlar kesimida statistika.' },
    ],
    centersBadge: 'O‘quv markazlari uchun',
    centersTitle: 'Mock testlarni qog‘ozsiz va avtomatik o‘tkazing',
    centersDesc: 'Tekshirish, hisoblash va jadval yuritishga ketadigan soatlarni tejang.',
    centersList: [
      'Guruh yarating — talabalar kod yoki bot havolasi orqali qo‘shiladi',
      'Testni topshiriq qilib bering va muddat belgilang',
      'Talabalarga Telegram orqali avtomatik eslatma boradi',
      'Natijalar jadvali, har bir talaba dinamikasi, CSV eksport',
      'Bir nechta o‘qituvchi — har biri o‘z guruhlarini boshqaradi',
    ],
    centersCta: 'Markazni ulash',
    centerMockup: { title: 'IELTS 7+ kechki guruh', assignment: 'Topshiriq: IELTS Test 1 · muddat 31.12', sample: 'Namuna ma’lumotlar' },
    faqTitle: 'Ko‘p beriladigan savollar',
    faq: [
      ['Ro‘yxatdan o‘tish qanday?', 'Parol yo‘q. Telegram botimizga kirib telefon raqamingizni yuborasiz, bot 6 xonali kod beradi — uni saytga kiritasiz. Hammasi 20 soniya.'],
      ['Testlar haqiqiy imtihonga o‘xshaydimi?', 'Ha. IELTS Academic (3 passage, 40 savol) va CEFR Multilevel (5 qism, 35 savol) formatlari, 60 daqiqalik taymer, matnni belgilash va kompyuterdagi imtihon interfeysi.'],
      ['Natija qanchalik aniq?', 'Ball rasmiy band jadvallari asosida hisoblanadi, lekin bu taxminiy natija — rasmiy sertifikat o‘rnini bosmaydi.'],
      ['O‘quv markazi qanday ulanadi?', 'Ariza qoldiring — markazingiz uchun hisob ochamiz. Siz guruh yaratasiz, talabalar guruh kodi yoki bot havolasi orqali qo‘shiladi.'],
      ['Javoblarni ko‘chirib olsa bo‘ladimi?', 'Yo‘q. To‘g‘ri javoblar faqat test topshirilgandan keyin serverdan keladi, vaqt ham serverda nazorat qilinadi.'],
    ],
    contactTitle: 'Markazingizni ulashga tayyormisiz?',
    contactCta: 'Telegramda yozish',
    bottomCtaTitle: 'Hoziroq birinchi reading testingizni yeching',
    bottomCtaDesc: 'Ro‘yxatdan o‘tish shart emas — Telegram orqali 20 soniyada kirasiz va bepul test bilan boshlaysiz.',
    bottomCtaBtn: 'Reading yechish',
    footerTagline: 'IELTS & CEFR Reading mock platformasi',
    footerLinks: 'Havolalar',
    footerContact: 'Aloqa',
    examBand: '31/40 to‘g‘ri · 54 daqiqa',

    /* ── Login sahifasi ── */
    login: {
      title: 'Tizimga kirish',
      subtitle: 'Telegram botdan olingan 6 xonali kodni kiriting',
      step1Pre: 'Botni oching',
      step1Post: 'va telefon raqamingizni yuboring',
      step2: '«🔑 Kirish kodi» tugmasini bosing',
      step3: 'Kelgan kodni pastga kiriting',
      openBot: 'Botni ochish',
      codeLabel: 'Kod raqami',
      submit: 'Kirish',
      backHome: '← Bosh sahifaga qaytish',
      devTitle: 'Dev login (bot’siz sinov)',
      devTelegramId: 'Telegram ID',
      devName: 'Ism',
      devPhone: 'Telefon',
      devSubmit: 'Kod olish va kirish',
    },
    /* ── Panel chrome (sidebar) ── */
    panel: {
      switchStudent: 'Talaba paneli',
      switchCenter: 'Markaz paneli',
      switchAdmin: 'Admin panel',
      logout: 'Chiqish',
    },
  },
  en: {
    nav: { features: 'Features', centers: 'For centers', faq: 'FAQ', login: 'Log in', cabinet: 'Dashboard' },
    badge: 'IELTS Academic · CEFR Multilevel',
    heroPre: 'Practice Reading in a real',
    heroHighlight: 'exam format',
    heroPost: '',
    heroDesc: 'A timer, text highlighting, automatic scoring, and band/CEFR level calculation. For learning centers — groups, assignments, and a results table.',
    ctaTelegram: 'Log in with Telegram',
    ctaCenters: 'For learning centers',
    heroNote: 'No password · Free tests · Sign up in 20 seconds',
    ticker: [
      'IELTS Academic · 3 passages',
      'CEFR Multilevel · 5 parts',
      '60-minute server timer',
      'Split-screen interface',
      'Text highlighting',
      'Band 1.0–9.0 scoring',
      'Auto-save',
      'Results via Telegram',
    ],
    steps: [
      ['Open the bot', 'Tap /start in our Telegram bot and send your phone number.'],
      ['Get a code', 'Tap "🔑 Login code" — the bot sends a one-time 6-digit code.'],
      ['Enter the code', 'Enter it on the site — your account is ready. Results are sent to the bot too.'],
    ],
    featuresTitle: 'Nothing should feel new on exam day',
    featuresDesc: 'The interface is built to closely match the real computer-based IELTS and Multilevel exam.',
    features: [
      { t: 'Server-controlled timer', d: '60 minutes. When time is up the test submits automatically — refreshing the page won’t help.' },
      { t: 'Split-screen', d: 'Passage on the left, questions on the right. Drag the divider to resize.' },
      { t: 'Text highlighting', d: 'Highlight key words — it stays even when you switch between passages.' },
      { t: 'Band & CEFR score', d: 'Results based on the official IELTS band table and the Multilevel 75-point scale.' },
      { t: 'Auto-save', d: 'If your connection drops or the browser closes, your answers stay saved on the server.' },
      { t: 'Full analysis', d: 'See your answer vs. the correct one for every question, plus per-section stats.' },
    ],
    centersBadge: 'For learning centers',
    centersTitle: 'Run mock tests paperless and automatically',
    centersDesc: 'Save the hours spent grading, scoring, and keeping spreadsheets.',
    centersList: [
      'Create a group — students join via a code or bot link',
      'Assign a test and set a deadline',
      'Students get automatic Telegram reminders',
      'Results table, per-student progress, CSV export',
      'Multiple teachers — each manages their own groups',
    ],
    centersCta: 'Connect your center',
    centerMockup: { title: 'IELTS 7+ evening group', assignment: 'Assignment: IELTS Test 1 · due Dec 31', sample: 'Sample data' },
    faqTitle: 'Frequently asked questions',
    faq: [
      ['How do I sign up?', 'No password. Open our Telegram bot and send your phone number — it gives you a 6-digit code to enter on the site. Takes about 20 seconds.'],
      ['Do the tests feel like the real exam?', 'Yes. IELTS Academic (3 passages, 40 questions) and CEFR Multilevel (5 parts, 35 questions) formats, a 60-minute timer, text highlighting, and a computer-based exam interface.'],
      ['How accurate is the score?', 'The score is calculated from official band conversion tables, but it’s an estimate — it doesn’t replace an official certificate.'],
      ['How does a learning center connect?', 'Leave a request — we’ll set up an account for your center. You create groups, and students join via a group code or bot link.'],
      ['Can the answers be copied in advance?', 'No. Correct answers are only sent from the server after the test is submitted, and timing is controlled server-side too.'],
    ],
    contactTitle: 'Ready to connect your center?',
    contactCta: 'Message on Telegram',
    bottomCtaTitle: 'Take your first reading test right now',
    bottomCtaDesc: 'No sign-up needed — log in via Telegram in 20 seconds and start with a free test.',
    bottomCtaBtn: 'Start a reading test',
    footerTagline: 'IELTS & CEFR Reading mock platform',
    footerLinks: 'Links',
    footerContact: 'Contact',
    examBand: '31/40 correct · 54 min',

    /* ── Login page ── */
    login: {
      title: 'Log in',
      subtitle: 'Enter the 6-digit code from the Telegram bot',
      step1Pre: 'Open the bot',
      step1Post: 'and send your phone number',
      step2: 'Tap the "🔑 Login code" button',
      step3: 'Enter the code you receive below',
      openBot: 'Open the bot',
      codeLabel: 'Code digit',
      submit: 'Log in',
      backHome: '← Back to home',
      devTitle: 'Dev login (test without the bot)',
      devTelegramId: 'Telegram ID',
      devName: 'Name',
      devPhone: 'Phone',
      devSubmit: 'Get code & log in',
    },
    /* ── Panel chrome (sidebar) ── */
    panel: {
      switchStudent: 'Student panel',
      switchCenter: 'Center panel',
      switchAdmin: 'Admin panel',
      logout: 'Log out',
    },
  },
} as const
