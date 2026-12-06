import { useState, type ComponentType, type SVGProps } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ROLE_LABEL, useAuth } from '../lib/auth'
import { fullName } from '../lib/format'
import { useLang } from '../lib/i18n'
import FeedbackWidget from './FeedbackWidget'
import { Logo } from './Header'
import { GlobeIcon, LogoutIcon, MenuIcon, XIcon } from './Icons'

export interface NavItem {
  to: string
  label: string
  icon: ComponentType<SVGProps<SVGSVGElement>>
  end?: boolean
}

export default function PanelLayout({ nav, title }: { nav: NavItem[]; title: string }) {
  const { user, logout } = useAuth()
  const { lang, toggle: toggleLang, t } = useLang()
  const navigate = useNavigate()
  const loc = useLocation()
  const [open, setOpen] = useState(false)
  const [lastPath, setLastPath] = useState(loc.pathname)
  if (lastPath !== loc.pathname) {
    setLastPath(loc.pathname)
    setOpen(false)
  }

  // Bir nechta panelga kira oladigan foydalanuvchilar uchun o'tish havolalari
  const switches = [
    { to: '/app', label: t.panel.switchStudent, show: true },
    { to: '/center', label: t.panel.switchCenter, show: user?.role === 'CENTER_ADMIN' || user?.role === 'TEACHER' },
    { to: '/admin', label: t.panel.switchAdmin, show: user?.role === 'ADMIN' },
  ].filter((s) => s.show && !loc.pathname.startsWith(s.to))

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-5">
        <Logo to="/" />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Language"
            title={lang === 'uz' ? 'English' : 'O‘zbekcha'}
            className="flex h-8 items-center gap-1 rounded-lg border border-ink-700 px-2 text-[11px] font-bold text-slate-400 transition hover:bg-ink-800 hover:text-white"
          >
            <GlobeIcon width={13} height={13} /> {lang.toUpperCase()}
          </button>
          <button onClick={() => setOpen(false)} className="rounded-lg p-1 text-slate-400 lg:hidden">
            <XIcon />
          </button>
        </div>
      </div>
      <div className="px-5 pb-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">{title}</div>
      <nav className="flex-1 space-y-1 px-3">
        {nav.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive ? 'bg-cyan-400/10 text-cyan-300' : 'text-slate-400 hover:bg-ink-800 hover:text-white'
              }`
            }
          >
            <n.icon width={18} height={18} />
            {n.label}
          </NavLink>
        ))}
        {switches.length > 0 && (
          <div className="mt-6 border-t border-ink-700 pt-4">
            {switches.map((s) => (
              <Link key={s.to} to={s.to} className="block rounded-xl px-3 py-2 text-sm text-slate-500 hover:bg-ink-800 hover:text-white">
                → {s.label}
              </Link>
            ))}
          </div>
        )}
      </nav>
      {user && (
        <div className="m-3 flex items-center gap-3 rounded-xl border border-ink-700 bg-ink-850 p-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-cyan-500 to-indigo-500 text-sm font-bold text-ink-950">
            {user.firstName[0]?.toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-white">{fullName(user)}</div>
            <div className="truncate text-xs text-slate-500">{user.center ? user.center.name : ROLE_LABEL[user.role]}</div>
          </div>
          <button
            title={t.panel.logout}
            onClick={() => {
              logout()
              navigate('/')
            }}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-ink-700 hover:text-rose-300"
          >
            <LogoutIcon width={17} height={17} />
          </button>
        </div>
      )}
    </div>
  )

  return (
    <div className="min-h-full lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-ink-700 bg-ink-900 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-ink-700 bg-ink-900">{sidebar}</aside>
        </div>
      )}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-ink-700 bg-ink-950/90 px-4 backdrop-blur lg:hidden">
        <button onClick={() => setOpen(true)} className="rounded-lg p-1.5 text-slate-300 hover:bg-ink-800">
          <MenuIcon />
        </button>
        <Logo to="/" />
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
      <FeedbackWidget />
    </div>
  )
}
