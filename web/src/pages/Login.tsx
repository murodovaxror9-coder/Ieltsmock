import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Logo } from '../components/Header'
import { GlobeIcon, TelegramIcon } from '../components/Icons'
import { Button, Field, Input, errText, useApi } from '../components/ui'
import { api } from '../lib/api'
import { homeFor, useAuth } from '../lib/auth'
import { useLang } from '../lib/i18n'

interface Config {
  botUsername: string
  devLogin: boolean
}

const LEN = 6

export default function Login() {
  const { user, login } = useAuth()
  const { lang, toggle: toggleLang, t: tAll } = useLang()
  const t = tAll.login
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { data: config } = useApi<Config>('/config')
  const [digits, setDigits] = useState<string[]>(() => {
    const c = (params.get('code') ?? '').replace(/\D/g, '').slice(0, LEN)
    return Array.from({ length: LEN }, (_, i) => c[i] ?? '')
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const autoTried = useRef(false)

  const next = params.get('next')
  const go = (role: Parameters<typeof homeFor>[0]) => navigate(next && next.startsWith('/') ? next : homeFor(role), { replace: true })

  const submit = async (code = digits.join('')) => {
    if (code.length !== LEN || busy) return
    setBusy(true)
    setError('')
    try {
      const me = await login(code)
      go(me.role)
    } catch (e) {
      setError(errText(e))
      setDigits(Array(LEN).fill(''))
      refs.current[0]?.focus()
    } finally {
      setBusy(false)
    }
  }

  // Botdagi "Saytga kirish" tugmasi orqali ?code=123456 bilan kelinsa — avtomatik kirish
  useEffect(() => {
    if (autoTried.current) return
    autoTried.current = true
    const code = digits.join('')
    if (code.length === LEN) void submit(code)
    else refs.current[0]?.focus()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (user && !busy) return <Navigate to={homeFor(user.role)} replace />

  const setAt = (i: number, v: string) => {
    const clean = v.replace(/\D/g, '')
    if (clean.length > 1) {
      // Butun kodni joylash (paste)
      const arr = Array.from({ length: LEN }, (_, k) => clean[k] ?? '')
      setDigits(arr)
      refs.current[Math.min(clean.length, LEN - 1)]?.focus()
      if (clean.length >= LEN) void submit(clean.slice(0, LEN))
      return
    }
    const arr = [...digits]
    arr[i] = clean
    setDigits(arr)
    if (clean && i < LEN - 1) refs.current[i + 1]?.focus()
    if (arr.every(Boolean)) void submit(arr.join(''))
  }

  const bot = config?.botUsername
  const botUrl = bot ? `https://t.me/${bot}?start=login` : null

  return (
    <div className="relative grid min-h-full place-items-center px-4 py-12">
      <div className="pointer-events-none absolute top-0 left-1/2 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-3xl" />
      <div className="fade-up relative w-full max-w-md">
        <div className="mb-8 flex items-center justify-between">
          <div className="w-9" />
          <Logo />
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Language"
            title={lang === 'uz' ? 'English' : 'O‘zbekcha'}
            className="flex h-9 items-center gap-1.5 rounded-xl border border-ink-600 px-2.5 text-xs font-bold text-slate-300 transition hover:bg-ink-800"
          >
            <GlobeIcon width={15} height={15} /> {lang.toUpperCase()}
          </button>
        </div>
        <div className="rounded-2xl border border-ink-700 bg-ink-900 p-7 shadow-2xl shadow-black/40">
          <h1 className="text-center text-2xl font-bold text-white">{t.title}</h1>
          <p className="mt-2 text-center text-sm text-slate-400">{t.subtitle}</p>

          <ol className="mt-6 space-y-2.5 text-sm text-slate-300">
            <li className="flex gap-3">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink-700 text-xs font-bold">1</span>
              <span>
                {t.step1Pre}
                {bot && <b className="text-white"> @{bot}</b>} {t.step1Post}
              </span>
            </li>
            <li className="flex gap-3">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink-700 text-xs font-bold">2</span>
              <span>{t.step2}</span>
            </li>
            <li className="flex gap-3">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink-700 text-xs font-bold">3</span>
              <span>{t.step3}</span>
            </li>
          </ol>

          {botUrl && (
            <a
              href={botUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-[#229ED9] py-3 font-semibold text-white transition hover:bg-[#1c8dc2]"
            >
              <TelegramIcon /> {t.openBot}
            </a>
          )}

          <form
            className="mt-6"
            onSubmit={(e) => {
              e.preventDefault()
              void submit()
            }}
          >
            <div className="flex justify-center gap-2">
              {digits.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    refs.current[i] = el
                  }}
                  value={d}
                  inputMode="numeric"
                  autoComplete={i === 0 ? 'one-time-code' : 'off'}
                  maxLength={LEN}
                  aria-label={`${t.codeLabel} ${i + 1}`}
                  onChange={(e) => setAt(i, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Backspace' && !d && i > 0) refs.current[i - 1]?.focus()
                  }}
                  onFocus={(e) => e.target.select()}
                  className={`h-14 w-12 rounded-xl border bg-ink-950 text-center text-2xl font-bold text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 ${
                    error ? 'border-rose-500/60' : 'border-ink-600'
                  }`}
                />
              ))}
            </div>
            {error && <p className="mt-3 text-center text-sm text-rose-300">{error}</p>}
            <Button type="submit" className="mt-5 w-full" loading={busy} disabled={digits.join('').length !== LEN}>
              {t.submit}
            </Button>
          </form>
        </div>

        {config?.devLogin && <DevLogin onCode={(c) => void submit(c)} t={t} />}

        <p className="mt-6 text-center text-sm text-slate-500">
          <Link to="/" className="hover:text-slate-300">
            {t.backHome}
          </Link>
        </p>
      </div>
    </div>
  )
}

/** Faqat lokal ishlab chiqish uchun (server DEV_LOGIN=true bo'lganda ko'rinadi) */
function DevLogin({ onCode, t }: { onCode: (code: string) => void; t: ReturnType<typeof useLang>['t']['login'] }) {
  const [tg, setTg] = useState('1001')
  const [name, setName] = useState('Axror')
  const [phone, setPhone] = useState('998901112233')
  const [err, setErr] = useState('')
  return (
    <div className="mt-4 rounded-2xl border border-dashed border-amber-500/40 bg-amber-500/5 p-5">
      <div className="text-xs font-bold tracking-wider text-amber-300 uppercase">{t.devTitle}</div>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <Field label={t.devTelegramId}>
          <Input value={tg} onChange={(e) => setTg(e.target.value)} />
        </Field>
        <Field label={t.devName}>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label={t.devPhone}>
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
        </Field>
      </div>
      {err && <p className="mt-2 text-sm text-rose-300">{err}</p>}
      <Button
        variant="secondary"
        size="sm"
        className="mt-3"
        onClick={async () => {
          try {
            setErr('')
            const r = await api<{ code: string }>('/auth/dev-code', 'POST', { telegramId: tg, firstName: name, phone })
            onCode(r.code)
          } catch (e) {
            setErr(errText(e))
          }
        }}
      >
        {t.devSubmit}
      </Button>
    </div>
  )
}
