import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '../components/Header'
import { Reveal } from '../components/Reveal'
import { Marquee } from '../components/Marquee'
import {
  BookIcon,
  ChartIcon,
  CheckIcon,
  ClockIcon,
  GlobeIcon,
  HighlightIcon,
  MoonIcon,
  SaveIcon,
  SunIcon,
  TargetIcon,
  TelegramIcon,
  UsersIcon,
} from '../components/Icons'
import { homeFor, useAuth } from '../lib/auth'
import { useTheme } from '../lib/theme'
import { dict, useLang } from '../lib/i18n'
import { useMagnetic, useSpotlight } from '../lib/hover'

/* ───────────── Sozlanadigan kontakt ma'lumotlari ───────────── */
const CONTACT = { telegram: 'Murodov_777', phone: '+998 70 520 78 78' }

const FEATURE_ICONS = [ClockIcon, BookIcon, HighlightIcon, TargetIcon, SaveIcon, ChartIcon]

export default function Landing() {
  const { user } = useAuth()
  const cabinet = user ? homeFor(user.role) : '/login'
  const { theme, toggle: toggleTheme } = useTheme()
  const { lang, toggle: toggleLang } = useLang()
  const t = dict[lang]

  const magneticHero = useMagnetic(0.3)
  const magneticBottom = useMagnetic(0.3)
  const spotlight = useSpotlight()

  return (
    <div data-theme={theme} className="min-h-full overflow-x-clip bg-ink-950 text-slate-200 transition-colors duration-200 light:bg-white light:text-slate-700">
      <div className="grain-overlay" />

      {/* ── Navigatsiya ── */}
      <header className="sticky top-0 z-30 border-b border-ink-700/50 bg-ink-950/70 backdrop-blur-lg light:border-slate-200 light:bg-white/70">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <Logo />
          <nav className="hidden items-center gap-7 text-sm text-slate-400 md:flex light:text-slate-500">
            {[
              ['#features', t.nav.features],
              ['#centers', t.nav.centers],
              ['#faq', t.nav.faq],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="relative py-1 transition-colors hover:text-white light:hover:text-ink-950 after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-0 after:bg-cyan-400 after:transition-all after:duration-300 hover:after:w-full"
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLang}
              aria-label="Language"
              title={lang === 'uz' ? 'English' : 'O‘zbekcha'}
              className="flex h-9 items-center gap-1.5 rounded-xl border border-ink-600 px-2.5 text-xs font-bold text-slate-300 transition hover:bg-ink-800 light:border-slate-200 light:text-slate-500 light:hover:bg-slate-100"
            >
              <GlobeIcon width={15} height={15} /> {lang.toUpperCase()}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-ink-600 text-slate-300 transition hover:bg-ink-800 light:border-slate-200 light:text-slate-500 light:hover:bg-slate-100"
            >
              {theme === 'dark' ? <SunIcon width={17} height={17} /> : <MoonIcon width={17} height={17} />}
            </button>
            <Link to={cabinet} className="rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-ink-950 hover:bg-cyan-300">
              {user ? t.nav.cabinet : t.nav.login}
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative">
        <div className="animate-blob pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[1000px] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-3xl" />
        <div
          className="animate-blob pointer-events-none absolute -top-20 left-[65%] h-[380px] w-[700px] -translate-x-1/2 rounded-full bg-indigo-500/10 blur-3xl"
          style={{ animationDelay: '-4s' }}
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pt-16 pb-16 lg:grid-cols-[1.05fr_1fr] lg:pt-24">
          <div className="fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-ink-600 bg-ink-900 px-3 py-1 text-xs text-slate-300 light:border-slate-200 light:bg-slate-100 light:text-slate-600">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> {t.badge}
            </span>
            <h1 className="mt-5 text-4xl leading-[1.08] font-extrabold tracking-tight text-balance text-white sm:text-5xl light:text-ink-950">
              {t.heroPre}{' '}
              <span className="animate-gradient-text bg-gradient-to-r from-cyan-300 via-indigo-400 to-cyan-300 bg-clip-text text-transparent">
                {t.heroHighlight}
              </span>{' '}
              {t.heroPost}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-400 light:text-slate-600">{t.heroDesc}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to={cabinet}
                {...magneticHero}
                className="btn-shine inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 font-semibold text-ink-950 transition-transform duration-200 ease-out hover:bg-cyan-300"
              >
                <TelegramIcon /> {t.ctaTelegram}
              </Link>
              <a
                href="#centers"
                className="rounded-xl border border-ink-600 px-6 py-3 font-semibold text-slate-200 transition hover:bg-ink-800 light:border-slate-300 light:text-slate-700 light:hover:bg-slate-100"
              >
                {t.ctaCenters}
              </a>
            </div>
            <p className="mt-4 text-sm text-slate-500">{t.heroNote}</p>
          </div>
          <ExamMockup examBand={t.examBand} />
        </div>
        <Marquee items={t.ticker} />
      </section>

      {/* ── Qanday ishlaydi (timeline) ── */}
      <section className="border-y border-ink-700/60 bg-ink-900/40 light:border-slate-200 light:bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="relative grid gap-10 md:grid-cols-3">
            <div className="pointer-events-none absolute top-6 right-[16%] left-[16%] hidden h-px overflow-hidden md:block">
              <div className="animate-draw-line h-full w-full bg-gradient-to-r from-cyan-400 via-indigo-400 to-cyan-400" />
            </div>
            {t.steps.map(([title, desc], i) => (
              <Reveal key={title} delay={i * 120} className="relative flex flex-col items-center text-center">
                <span className="relative z-10 grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-cyan-400 to-indigo-500 text-lg font-bold text-ink-950 shadow-lg shadow-cyan-500/30 transition-transform duration-300 hover:scale-110">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-semibold text-white light:text-ink-950">{title}</h3>
                <p className="mt-1 max-w-[230px] text-sm leading-relaxed text-slate-400 light:text-slate-600">{desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Imkoniyatlar ── */}
      <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-24">
        <Reveal>
          <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-balance text-white light:text-ink-950">{t.featuresTitle}</h2>
          <p className="mt-3 max-w-2xl text-slate-400 light:text-slate-600">{t.featuresDesc}</p>
        </Reveal>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {t.features.map((f, i) => {
            const Icon = FEATURE_ICONS[i]
            return (
              <Reveal key={f.t} delay={i * 80}>
                <div
                  {...spotlight}
                  className="spotlight gradient-ring group h-full rounded-2xl border border-ink-700/70 bg-ink-900/60 p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-cyan-950/40 light:border-slate-200 light:bg-white light:shadow-sm light:hover:shadow-cyan-100"
                >
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-cyan-400/20 to-indigo-400/20 text-cyan-300 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6 light:text-cyan-600">
                    <Icon />
                  </div>
                  <h3 className="mt-4 font-semibold text-white light:text-ink-950">{f.t}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400 light:text-slate-600">{f.d}</p>
                </div>
              </Reveal>
            )
          })}
        </div>
      </section>

      {/* ── B2B ── */}
      <section id="centers" className="mx-auto mt-24 max-w-6xl scroll-mt-20 px-4">
        <Reveal
          {...spotlight}
          className="spotlight overflow-hidden rounded-3xl border border-ink-600 bg-gradient-to-br from-ink-900 to-ink-850 light:border-slate-200 light:from-slate-50 light:to-white"
        >
          <div className="grid gap-10 p-8 sm:p-12 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-bold text-indigo-300 light:bg-indigo-500/10 light:text-indigo-600">
                <UsersIcon width={14} height={14} /> {t.centersBadge}
              </span>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-balance text-white light:text-ink-950">{t.centersTitle}</h2>
              <p className="mt-3 text-slate-400 light:text-slate-600">{t.centersDesc}</p>
              <ul className="mt-6 space-y-3 text-sm text-slate-300 light:text-slate-700">
                {t.centersList.map((x) => (
                  <li key={x} className="flex gap-2.5">
                    <CheckIcon width={18} height={18} className="mt-px shrink-0 text-emerald-400" />
                    {x}
                  </li>
                ))}
              </ul>
              <a
                href="#contact"
                className="mt-8 inline-block rounded-xl bg-white px-6 py-3 font-semibold text-ink-950 transition hover:scale-105 hover:bg-slate-200 light:bg-ink-950 light:text-white light:hover:bg-ink-800"
              >
                {t.centersCta}
              </a>
            </div>
            <CenterMockup m={t.centerMockup} />
          </div>
        </Reveal>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 pt-24">
        <Reveal>
          <h2 className="text-center text-3xl font-bold tracking-tight text-white light:text-ink-950">{t.faqTitle}</h2>
        </Reveal>
        <div className="mt-8 space-y-3">
          {t.faq.map(([q, a], i) => (
            <Reveal key={q} delay={i * 60}>
              <FaqItem q={q} a={a} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Aloqa ── */}
      <section id="contact" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-24">
        <Reveal className="rounded-3xl bg-gradient-to-r from-cyan-500 to-indigo-500 p-px">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-ink-900 p-8 sm:p-12 md:flex-row md:items-center light:bg-white">
            <div>
              <h2 className="text-2xl font-bold text-white sm:text-3xl light:text-ink-950">{t.contactTitle}</h2>
              <p className="mt-2 text-slate-400 light:text-slate-600">
                Telegram: @{CONTACT.telegram} · Tel: <span className="whitespace-nowrap">{CONTACT.phone}</span>
              </p>
            </div>
            <a
              href={`https://t.me/${CONTACT.telegram}`}
              target="_blank"
              rel="noreferrer"
              className="btn-shine inline-flex shrink-0 items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 font-semibold text-ink-950 transition hover:scale-105 hover:bg-cyan-300"
            >
              <TelegramIcon /> {t.contactCta}
            </a>
          </div>
        </Reveal>
      </section>

      {/* ── Eng pastki CTA: Reading yechish ── */}
      <Reveal className="mx-auto mt-16 max-w-3xl px-4 text-center">
        <section>
          <h2 className="text-2xl font-bold tracking-tight text-balance text-white sm:text-3xl light:text-ink-950">{t.bottomCtaTitle}</h2>
          <p className="mt-3 text-slate-400 light:text-slate-600">{t.bottomCtaDesc}</p>
          <Link
            to={cabinet}
            {...magneticBottom}
            className="btn-shine mt-7 inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-8 py-3.5 text-base font-semibold text-ink-950 transition-transform duration-200 ease-out hover:bg-cyan-300"
          >
            <BookIcon width={20} height={20} /> {t.bottomCtaBtn}
          </Link>
        </section>
      </Reveal>

      {/* ── Footer ── */}
      <footer className="relative mt-24 overflow-hidden border-t border-ink-700/60 bg-ink-900/40 light:border-slate-200 light:bg-slate-50">
        <div className="animate-blob pointer-events-none absolute -bottom-32 left-1/2 h-72 w-[700px] -translate-x-1/2 rounded-full bg-indigo-500/10 blur-3xl" style={{ animationDelay: '-2s' }} />
        <div className="relative mx-auto max-w-6xl px-4 py-14">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <Logo />
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-400 light:text-slate-600">{t.footerTagline}</p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white light:text-ink-950">{t.footerLinks}</h4>
              <ul className="mt-3 space-y-2 text-sm text-slate-400 light:text-slate-600">
                <li>
                  <a href="#features" className="transition-colors hover:text-cyan-400">
                    {t.nav.features}
                  </a>
                </li>
                <li>
                  <a href="#centers" className="transition-colors hover:text-cyan-400">
                    {t.nav.centers}
                  </a>
                </li>
                <li>
                  <a href="#faq" className="transition-colors hover:text-cyan-400">
                    {t.nav.faq}
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white light:text-ink-950">{t.footerContact}</h4>
              <ul className="mt-3 space-y-2 text-sm text-slate-400 light:text-slate-600">
                <li>
                  <a
                    href={`https://t.me/${CONTACT.telegram}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-cyan-400"
                  >
                    <TelegramIcon width={14} height={14} /> @{CONTACT.telegram}
                  </a>
                </li>
                <li className="whitespace-nowrap">{CONTACT.phone}</li>
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-ink-700/60 pt-6 text-xs text-slate-500 sm:flex-row light:border-slate-200">
            <span>
              © {new Date().getFullYear()} MockRead · {t.footerTagline}
            </span>
            <a href="https://www.axrordev.uz" target="_blank" rel="noreferrer" className="transition-colors hover:text-cyan-400">
              murodov.dev
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="rounded-2xl border border-ink-700 bg-ink-900/60 transition-colors hover:border-cyan-400/30 light:border-slate-200 light:bg-white">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium text-white light:text-ink-950">
        {q}
        <span className={`text-xl text-cyan-400 transition-transform duration-300 ${open ? 'rotate-45' : ''}`}>+</span>
      </button>
      <div className={`grid transition-all duration-300 ease-out ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
        <p className="overflow-hidden px-5 pb-5 text-sm leading-relaxed text-slate-400 light:text-slate-600">{a}</p>
      </div>
    </div>
  )
}

function ExamMockup({ examBand }: { examBand: string }) {
  return (
    <div className="fade-up hidden lg:block" style={{ animationDelay: '0.1s' }}>
      <div className="animate-float rotate-1 rounded-2xl border border-ink-600 bg-ink-900 shadow-2xl shadow-cyan-950/40">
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
      <div className="animate-float-slow -mt-6 ml-10 w-64 -rotate-2 rounded-xl border border-ink-600 bg-ink-850 p-3 shadow-xl">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <TelegramIcon width={14} height={14} className="text-sky-400" /> MockRead bot
        </div>
        <div className="mt-1.5 text-sm text-white">
          ✅ IELTS Test 1 — Band <b>7.0</b>
        </div>
        <div className="text-xs text-slate-500">{examBand}</div>
      </div>
    </div>
  )
}

function CenterMockup({ m }: { m: { title: string; assignment: string; sample: string } }) {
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
          <div className="text-sm font-semibold text-white">{m.title}</div>
          <div className="text-xs text-slate-500">{m.assignment}</div>
        </div>
        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-300">3/4</span>
      </div>
      <div className="mt-4 space-y-2">
        {rows.map(([n, g, c]) => (
          <div key={n} className="flex items-center gap-3 rounded-lg bg-ink-900 px-3 py-2 text-sm transition-colors hover:bg-ink-850">
            <span className="w-24 shrink-0 text-slate-300">{n}</span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-700">
              <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-indigo-400 transition-all duration-1000 ease-out" style={{ width: `${(c / 40) * 100}%` }} />
            </div>
            <span className={`w-8 text-right font-bold ${g === '—' ? 'text-slate-600' : 'text-cyan-300'}`}>{g}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[11px] text-slate-600">{m.sample}</p>
    </div>
  )
}
