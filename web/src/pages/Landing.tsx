import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '../components/Header'
import { BookIcon, ChartIcon, CheckIcon, ClockIcon, HighlightIcon, MoonIcon, SaveIcon, SunIcon, TargetIcon, TelegramIcon, UsersIcon } from '../components/Icons'
import { homeFor, useAuth } from '../lib/auth'
import { useTheme } from '../lib/theme'

/* ───────────── Sozlanadigan matnlar (narxlarni shu yerda o'zgartiring) ───────────── */

const PLANS = [
  {
    name: 'Talaba',
    price: 'Bepul',
    period: '',
    text: 'Mustaqil tayyorlanuvchilar uchun',
    features: ['Bepul mock testlar', 'Avtomatik band / daraja hisobi', 'Javoblar tahlili', 'Natijalar tarixi va Telegram xabari'],
    cta: 'Boshlash',
    href: '/login',
  },
  {
    name: 'Markaz BASIC',
    price: '300 000',
    period: 'so‘m / oy',
    text: '50 tagacha talaba',
    features: ['Barcha mock testlar', 'Cheksiz guruhlar', 'Topshiriq va muddat belgilash', 'Natijalar jadvali + CSV eksport', 'Telegram bildirishnomalar'],
    cta: 'Ariza qoldirish',
    href: '#contact',
    featured: true,
  },
  {
    name: 'Markaz PRO',
    price: '700 000',
    period: 'so‘m / oy',
    text: '200 tagacha talaba',
    features: ['BASIC dagi hamma narsa', 'Bir nechta o‘qituvchi', 'Har bir talaba profili va dinamikasi', 'Ustuvor yordam'],
    cta: 'Ariza qoldirish',
    href: '#contact',
  },
]

const CONTACT = { telegram: 'murodov_dev', phone: '+998 90 000 00 00' }

const FAQ = [
  ['Ro‘yxatdan o‘tish qanday?', 'Parol yo‘q. Telegram botimizga kirib telefon raqamingizni yuborasiz, bot 6 xonali kod beradi — uni saytga kiritasiz. Hammasi 20 soniya.'],
  ['Testlar haqiqiy imtihonga o‘xshaydimi?', 'Ha. IELTS Academic (3 passage, 40 savol) va CEFR Multilevel (5 qism, 35 savol) formatlari, 60 daqiqalik taymer, matnni belgilash va kompyuterdagi imtihon interfeysi.'],
  ['Natija qanchalik aniq?', 'Ball rasmiy band jadvallari asosida hisoblanadi, lekin bu taxminiy natija — rasmiy sertifikat o‘rnini bosmaydi.'],
  ['O‘quv markazi qanday ulanadi?', 'Ariza qoldiring — markazingiz uchun hisob ochamiz. Siz guruh yaratasiz, talabalar guruh kodi yoki bot havolasi orqali qo‘shiladi.'],
  ['Javoblarni ko‘chirib olsa bo‘ladimi?', 'Yo‘q. To‘g‘ri javoblar faqat test topshirilgandan keyin serverdan keladi, vaqt ham serverda nazorat qilinadi.'],
]

export default function Landing() {
  const { user } = useAuth()
  const cabinet = user ? homeFor(user.role) : '/login'
  const { theme, toggle } = useTheme()

  return (
    <div data-theme={theme} className="min-h-full overflow-x-clip bg-ink-950 text-slate-200 transition-colors duration-200 light:bg-white light:text-slate-700">
      {/* ── Navigatsiya ── */}
      <header className="sticky top-0 z-30 border-b border-ink-700/50 bg-ink-950/80 backdrop-blur light:border-slate-200 light:bg-white/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <Logo />
          <nav className="hidden items-center gap-7 text-sm text-slate-400 md:flex light:text-slate-500">
            <a href="#features" className="hover:text-white light:hover:text-ink-950">Imkoniyatlar</a>
            <a href="#centers" className="hover:text-white light:hover:text-ink-950">Markazlar uchun</a>
            <a href="#pricing" className="hover:text-white light:hover:text-ink-950">Narxlar</a>
            <a href="#faq" className="hover:text-white light:hover:text-ink-950">Savollar</a>
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggle}
              aria-label={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-ink-600 text-slate-300 transition hover:bg-ink-800 light:border-slate-200 light:text-slate-500 light:hover:bg-slate-100"
            >
              {theme === 'dark' ? <SunIcon width={17} height={17} /> : <MoonIcon width={17} height={17} />}
            </button>
            <Link to={cabinet} className="rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-ink-950 hover:bg-cyan-300">
              {user ? 'Kabinet' : 'Kirish'}
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[1000px] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pt-16 pb-20 lg:grid-cols-[1.05fr_1fr] lg:pt-24">
          <div className="fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-ink-600 bg-ink-900 px-3 py-1 text-xs text-slate-300 light:border-slate-200 light:bg-slate-100 light:text-slate-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> IELTS Academic · CEFR Multilevel
            </span>
            <h1 className="mt-5 text-4xl leading-[1.08] font-extrabold tracking-tight text-balance text-white sm:text-5xl light:text-ink-950">
              Reading’ni haqiqiy imtihon <span className="bg-gradient-to-r from-cyan-300 to-indigo-400 bg-clip-text text-transparent">formatida</span> mashq qiling
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-400 light:text-slate-600">
              Taymer, matnni belgilash, avtomatik tekshiruv va band/daraja hisobi. O‘quv markazlari uchun — guruhlar, topshiriqlar va natijalar jadvali.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={cabinet} className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 font-semibold text-ink-950 transition hover:bg-cyan-300">
                <TelegramIcon /> Telegram orqali kirish
              </Link>
              <a href="#centers" className="rounded-xl border border-ink-600 px-6 py-3 font-semibold text-slate-200 transition hover:bg-ink-800 light:border-slate-300 light:text-slate-700 light:hover:bg-slate-100">
                O‘quv markazlar uchun
              </a>
            </div>
            <p className="mt-4 text-sm text-slate-500">Parol yo‘q · Bepul testlar · 20 soniyada ro‘yxatdan o‘tish</p>
          </div>
          <ExamMockup />
        </div>
      </section>

      {/* ── Qanday ishlaydi ── */}
      <section className="border-y border-ink-700/60 bg-ink-900/40 light:border-slate-200 light:bg-slate-50">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-14 md:grid-cols-3">
          {[
            ['1', 'Botni oching', 'Telegram botga /start bosing va telefon raqamingizni yuboring.'],
            ['2', 'Kod oling', '«🔑 Kirish kodi» tugmasi — bot 6 xonali bir martalik kod yuboradi.'],
            ['3', 'Kodni kiriting', 'Saytda kodni kiriting — hisobingiz tayyor. Natijalar ham botga keladi.'],
          ].map(([n, t, d]) => (
            <div key={n} className="flex gap-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cyan-400/10 text-lg font-bold text-cyan-300 light:bg-cyan-500/10 light:text-cyan-600">{n}</span>
              <div>
                <h3 className="font-semibold text-white light:text-ink-950">{t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-400 light:text-slate-600">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Imkoniyatlar ── */}
      <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-24">
        <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-balance text-white light:text-ink-950">Imtihon kunida hech narsa yangilik bo‘lmasin</h2>
        <p className="mt-3 max-w-2xl text-slate-400 light:text-slate-600">Interfeys kompyuterdagi IELTS va Multilevel imtihoniga imkon qadar yaqin qilingan.</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: ClockIcon, t: 'Server nazoratidagi taymer', d: '60 daqiqa. Vaqt tugasa test avtomatik topshiriladi — sahifani yangilash yordam bermaydi.' },
            { icon: BookIcon, t: 'Split-screen', d: 'Chapda matn, o‘ngda savollar. Ajratgichni sudrab kenglikni o‘zgartirish mumkin.' },
            { icon: HighlightIcon, t: 'Matnni belgilash', d: 'Kalit so‘zlarni highlight qiling — qismlar orasida o‘tganda ham saqlanadi.' },
            { icon: TargetIcon, t: 'Band va CEFR daraja', d: 'IELTS band jadvali va Multilevel 75 ballik shkalasi bo‘yicha natija.' },
            { icon: SaveIcon, t: 'Avto-saqlash', d: 'Internet uzilsa yoki brauzer yopilsa — javoblar serverda saqlanib turadi.' },
            { icon: ChartIcon, t: 'To‘liq tahlil', d: 'Har bir savol bo‘yicha sizning va to‘g‘ri javob, qismlar kesimida statistika.' },
          ].map((f) => (
            <div key={f.t} className="rounded-2xl border border-ink-700/70 bg-ink-900/60 p-6 light:border-slate-200 light:bg-white light:shadow-sm">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-400/10 text-cyan-300 light:bg-cyan-500/10 light:text-cyan-600">
                <f.icon />
              </div>
              <h3 className="mt-4 font-semibold text-white light:text-ink-950">{f.t}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400 light:text-slate-600">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── B2B ── */}
      <section id="centers" className="mx-auto mt-24 max-w-6xl scroll-mt-20 px-4">
        <div className="overflow-hidden rounded-3xl border border-ink-600 bg-gradient-to-br from-ink-900 to-ink-850 light:border-slate-200 light:from-slate-50 light:to-white">
          <div className="grid gap-10 p-8 sm:p-12 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-bold text-indigo-300 light:bg-indigo-500/10 light:text-indigo-600">
                <UsersIcon width={14} height={14} /> O‘quv markazlari uchun
              </span>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-balance text-white light:text-ink-950">Mock testlarni qog‘ozsiz va avtomatik o‘tkazing</h2>
              <p className="mt-3 text-slate-400 light:text-slate-600">Tekshirish, hisoblash va jadval yuritishga ketadigan soatlarni tejang.</p>
              <ul className="mt-6 space-y-3 text-sm text-slate-300 light:text-slate-700">
                {[
                  'Guruh yarating — talabalar kod yoki bot havolasi orqali qo‘shiladi',
                  'Testni topshiriq qilib bering va muddat belgilang',
                  'Talabalarga Telegram orqali avtomatik eslatma boradi',
                  'Natijalar jadvali, har bir talaba dinamikasi, CSV eksport',
                  'Bir nechta o‘qituvchi — har biri o‘z guruhlarini boshqaradi',
                ].map((x) => (
                  <li key={x} className="flex gap-2.5">
                    <CheckIcon width={18} height={18} className="mt-px shrink-0 text-emerald-400" />
                    {x}
                  </li>
                ))}
              </ul>
              <a href="#contact" className="mt-8 inline-block rounded-xl bg-white px-6 py-3 font-semibold text-ink-950 hover:bg-slate-200 light:bg-ink-950 light:text-white light:hover:bg-ink-800">
                Markazni ulash
              </a>
            </div>
            <CenterMockup />
          </div>
        </div>
      </section>

      {/* ── Narxlar ── */}
      <section id="pricing" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-24">
        <h2 className="text-center text-3xl font-bold tracking-tight text-white light:text-ink-950">Narxlar</h2>
        <p className="mt-2 text-center text-slate-400 light:text-slate-600">Talabalar uchun bepul. Markazlar uchun — oylik obuna.</p>
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {PLANS.map((p) => (
            <div
              key={p.name}
              className={`flex flex-col rounded-2xl border p-7 ${p.featured ? 'border-cyan-400/60 bg-ink-900 shadow-xl shadow-cyan-950/50 light:bg-white light:shadow-cyan-100' : 'border-ink-700 bg-ink-900/60 light:border-slate-200 light:bg-white'}`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-white light:text-ink-950">{p.name}</h3>
                {p.featured && <span className="rounded-full bg-cyan-400/15 px-2.5 py-0.5 text-[11px] font-bold text-cyan-300 light:bg-cyan-500/10 light:text-cyan-600">Ommabop</span>}
              </div>
              <p className="mt-1 text-sm text-slate-500">{p.text}</p>
              <div className="mt-5 flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold text-white light:text-ink-950">{p.price}</span>
                <span className="text-sm text-slate-500">{p.period}</span>
              </div>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm text-slate-300 light:text-slate-700">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <CheckIcon width={16} height={16} className="mt-0.5 shrink-0 text-cyan-400" />
                    {f}
                  </li>
                ))}
              </ul>
              {p.href.startsWith('#') ? (
                <a href={p.href} className={`mt-7 rounded-xl py-3 text-center text-sm font-semibold ${p.featured ? 'bg-cyan-400 text-ink-950 hover:bg-cyan-300' : 'border border-ink-600 text-slate-200 hover:bg-ink-800 light:border-slate-300 light:text-slate-700 light:hover:bg-slate-100'}`}>
                  {p.cta}
                </a>
              ) : (
                <Link to={p.href} className="mt-7 rounded-xl border border-ink-600 py-3 text-center text-sm font-semibold text-slate-200 hover:bg-ink-800 light:border-slate-300 light:text-slate-700 light:hover:bg-slate-100">
                  {p.cta}
                </Link>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 pt-24">
        <h2 className="text-center text-3xl font-bold tracking-tight text-white light:text-ink-950">Ko‘p beriladigan savollar</h2>
        <div className="mt-8 space-y-3">
          {FAQ.map(([q, a]) => (
            <FaqItem key={q} q={q} a={a} />
          ))}
        </div>
      </section>

      {/* ── Aloqa ── */}
      <section id="contact" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-24">
        <div className="rounded-3xl bg-gradient-to-r from-cyan-500 to-indigo-500 p-px">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-ink-900 p-8 sm:p-12 md:flex-row md:items-center light:bg-white">
            <div>
              <h2 className="text-2xl font-bold text-white sm:text-3xl light:text-ink-950">Markazingizni ulashga tayyormisiz?</h2>
              <p className="mt-2 text-slate-400 light:text-slate-600">
                Telegram: @{CONTACT.telegram} · Tel: <span className="whitespace-nowrap">{CONTACT.phone}</span>
              </p>
            </div>
            <a
              href={`https://t.me/${CONTACT.telegram}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 font-semibold text-ink-950 hover:bg-cyan-300"
            >
              <TelegramIcon /> Telegramda yozish
            </a>
          </div>
        </div>
      </section>

      {/* ── Eng pastki CTA: Reading yechish ── */}
      <section className="mx-auto mt-16 max-w-3xl px-4 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-balance text-white sm:text-3xl light:text-ink-950">
          Hoziroq birinchi reading testingizni yeching
        </h2>
        <p className="mt-3 text-slate-400 light:text-slate-600">
          Ro‘yxatdan o‘tish shart emas — Telegram orqali 20 soniyada kirasiz va bepul test bilan boshlaysiz.
        </p>
        <Link
          to={cabinet}
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-8 py-3.5 text-base font-semibold text-ink-950 transition hover:bg-cyan-300"
        >
          <BookIcon width={20} height={20} /> Reading yechish
        </Link>
      </section>

      <footer className="mt-16 border-t border-ink-700/60 light:border-slate-200">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-slate-500 sm:flex-row">
          <Logo />
          <span>© {new Date().getFullYear()} MockRead · IELTS & CEFR Reading mock platformasi</span>
          <a href="https://www.axrordev.uz" target="_blank" rel="noreferrer" className="hover:text-cyan-400">
            murodov.dev
          </a>
        </div>
      </footer>
    </div>
  )
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="rounded-2xl border border-ink-700 bg-ink-900/60 light:border-slate-200 light:bg-white">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium text-white light:text-ink-950">
        {q}
        <span className={`text-xl text-slate-500 transition ${open ? 'rotate-45' : ''}`}>+</span>
      </button>
      {open && <p className="px-5 pb-5 text-sm leading-relaxed text-slate-400 light:text-slate-600">{a}</p>}
    </div>
  )
}

function ExamMockup() {
  return (
    <div className="fade-up hidden lg:block" style={{ animationDelay: '0.1s' }}>
      <div className="rotate-1 rounded-2xl border border-ink-600 bg-ink-900 shadow-2xl shadow-cyan-950/40">
        <div className="flex items-center justify-between border-b border-ink-700 px-4 py-2.5">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
          </div>
          <span className="rounded-md bg-ink-800 px-2 py-0.5 font-mono text-xs text-white">42:17</span>
        </div>
        <div className="grid grid-cols-2 text-[11px]">
          <div className="space-y-2 border-r border-ink-700 p-4 leading-relaxed text-slate-400">
            <div className="text-sm font-bold text-white">Reading the Ocean</div>
            <p>
              <b className="text-cyan-400">A</b> When European explorers reached the islands of the central Pacific, they were{' '}
              <mark className="hl">astonished to find them already inhabited</mark>…
            </p>
            <p>
              <b className="text-cyan-400">B</b> That theory has since been abandoned. Archaeological and genetic evidence shows…
            </p>
            <div className="h-2 w-4/5 rounded bg-ink-700" />
            <div className="h-2 w-3/5 rounded bg-ink-700" />
          </div>
          <div className="space-y-2.5 p-4">
            <div className="text-[10px] font-bold tracking-wider text-cyan-400 uppercase">Questions 1–7</div>
            {['TRUE', 'FALSE', 'NOT GIVEN'].map((o, i) => (
              <div key={o} className="flex items-center gap-2">
                <span className="grid h-5 w-5 place-items-center rounded bg-ink-700 text-[9px] font-bold text-white">{i + 1}</span>
                <span className={`rounded border px-2 py-0.5 text-[9px] font-semibold ${i === 1 ? 'border-cyan-400 text-cyan-300' : 'border-ink-600 text-slate-500'}`}>{o}</span>
              </div>
            ))}
            <div className="rounded-lg border border-ink-700 p-2 text-slate-400">
              Crops can be harvested all through the <span className="rounded border border-cyan-500/60 px-3 text-white">year</span>.
            </div>
          </div>
        </div>
      </div>
      <div className="-mt-6 ml-10 w-64 -rotate-2 rounded-xl border border-ink-600 bg-ink-850 p-3 shadow-xl">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <TelegramIcon width={14} height={14} className="text-sky-400" /> MockRead bot
        </div>
        <div className="mt-1.5 text-sm text-white">
          ✅ IELTS Test 1 — Band <b>7.0</b>
        </div>
        <div className="text-xs text-slate-500">31/40 to‘g‘ri · 54 daqiqa</div>
      </div>
    </div>
  )
}

function CenterMockup() {
  const rows = [
    ['Dilnoza R.', '7.5', 33],
    ['Javohir T.', '6.5', 28],
    ['Malika S.', '6.0', 25],
    ['Sardor A.', '—', 0],
  ] as const
  return (
    <div className="self-center rounded-2xl border border-ink-600 bg-ink-950/70 p-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold text-white">IELTS 7+ kechki guruh</div>
          <div className="text-xs text-slate-500">Topshiriq: IELTS Test 1 · muddat 31.12</div>
        </div>
        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-300">3/4</span>
      </div>
      <div className="mt-4 space-y-2">
        {rows.map(([n, g, c]) => (
          <div key={n} className="flex items-center gap-3 rounded-lg bg-ink-900 px-3 py-2 text-sm">
            <span className="w-24 shrink-0 text-slate-300">{n}</span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-700">
              <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-indigo-400" style={{ width: `${(c / 40) * 100}%` }} />
            </div>
            <span className={`w-8 text-right font-bold ${g === '—' ? 'text-slate-600' : 'text-cyan-300'}`}>{g}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[11px] text-slate-600">Namuna ma’lumotlar</p>
    </div>
  )
}
