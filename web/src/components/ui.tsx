import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from 'react'
import { api, ApiError } from '../lib/api'
import { XIcon } from './Icons'

/* ───────────── Ma'lumot yuklash hook'i ───────────── */

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
/** Vaqtinchalik tarmoq/server uzilishlarida foydalanuvchiga xato ko'rsatishdan oldin qayta urinadi */
const RETRY_DELAYS_MS = [500, 1500]

export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<ApiError | null>(null)
  const [loading, setLoading] = useState(!!path)
  const seq = useRef(0)

  const reload = useCallback(async () => {
    if (!path) return
    const id = ++seq.current
    setLoading(true)
    let lastErr: unknown
    for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
      if (attempt > 0) await sleep(RETRY_DELAYS_MS[attempt - 1])
      if (id !== seq.current) return
      try {
        const d = await api<T>(path)
        if (id === seq.current) {
          setData(d)
          setError(null)
          setLoading(false)
        }
        return
      } catch (e) {
        lastErr = e
        // 401/403 — hisob holatiga oid, qayta urinish bilan tuzatilmaydi; darhol xato ko'rsatiladi
        const status = (e as ApiError).status
        if (status === 401 || status === 403) break
      }
    }
    if (id === seq.current) {
      setError(lastErr as ApiError)
      setLoading(false)
    }
  }, [path])

  useEffect(() => {
    void reload()
  }, [reload])

  return { data, error, loading, reload, setData }
}

/* ───────────── Toast ───────────── */

interface Toast {
  id: number
  text: string
  tone: 'ok' | 'err'
}
const ToastCtx = createContext<(text: string, tone?: 'ok' | 'err') => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([])
  const push = useCallback((text: string, tone: 'ok' | 'err' = 'ok') => {
    const id = Date.now() + Math.random()
    setItems((x) => [...x, { id, text, tone }])
    setTimeout(() => setItems((x) => x.filter((t) => t.id !== id)), 3500)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-4 z-[100] flex flex-col gap-2">
        {items.map((t) => (
          <div
            key={t.id}
            className={`fade-up pointer-events-auto max-w-sm rounded-xl border px-4 py-3 text-sm font-medium shadow-xl shadow-black/40 ${
              t.tone === 'ok' ? 'border-emerald-500/30 bg-ink-800 text-emerald-200' : 'border-rose-500/30 bg-ink-800 text-rose-200'
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

export const useToast = () => useContext(ToastCtx)

/** Xatoni toast sifatida ko'rsatuvchi yordamchi */
export const errText = (e: unknown) => (e instanceof Error ? e.message : 'Xatolik yuz berdi')

/* ───────────── Asosiy komponentlar ───────────── */

type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
const BTN: Record<BtnVariant, string> = {
  primary: 'bg-cyan-400 text-ink-950 hover:bg-cyan-300 font-semibold',
  secondary: 'border border-ink-600 text-slate-200 hover:bg-ink-800 font-medium',
  ghost: 'text-slate-400 hover:text-white hover:bg-ink-800 font-medium',
  danger: 'border border-rose-500/40 text-rose-300 hover:bg-rose-500/10 font-medium',
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading,
  className = '',
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: 'sm' | 'md'; loading?: boolean }) {
  return (
    <button
      {...rest}
      disabled={rest.disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl transition disabled:cursor-not-allowed disabled:opacity-50 ${
        size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2.5 text-sm'
      } ${BTN[variant]} ${className}`}
    >
      {loading && <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {children}
    </button>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-ink-700 bg-ink-900 ${className}`}>{children}</div>
}

export function Badge({ children, tone = 'slate' }: { children: ReactNode; tone?: 'slate' | 'cyan' | 'emerald' | 'amber' | 'rose' | 'indigo' }) {
  const t = {
    slate: 'bg-ink-700 text-slate-300',
    cyan: 'bg-cyan-400/15 text-cyan-300',
    emerald: 'bg-emerald-500/15 text-emerald-300',
    amber: 'bg-amber-500/15 text-amber-300',
    rose: 'bg-rose-500/15 text-rose-300',
    indigo: 'bg-indigo-500/15 text-indigo-300',
  }[tone]
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold whitespace-nowrap ${t}`}>{children}</span>
}

export const ExamBadge = ({ exam }: { exam: string }) => (
  <Badge tone={exam === 'IELTS' ? 'rose' : 'emerald'}>{exam === 'IELTS' ? 'IELTS' : 'CEFR'}</Badge>
)

export function Spinner({ className = '' }: { className?: string }) {
  return <span className={`inline-block h-5 w-5 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent ${className}`} />
}

export function FullSpinner() {
  return (
    <div className="grid min-h-[50vh] place-items-center">
      <Spinner className="h-7 w-7" />
    </div>
  )
}

export function Empty({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-ink-600 px-6 py-12 text-center">
      <p className="font-semibold text-slate-200">{title}</p>
      {text && <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function ErrorBox({ error, onRetry }: { error: { message: string } | null; onRetry?: () => void }) {
  if (!error) return null
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
      <span>{error.message}</span>
      {onRetry && (
        <button onClick={onRetry} className="shrink-0 font-semibold underline">
          Qayta urinish
        </button>
      )}
    </div>
  )
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold text-white">{title}</h1>
        {subtitle && <div className="mt-1 text-sm text-slate-400">{subtitle}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <Card className="p-5">
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className="mt-1.5 text-2xl font-bold text-white tabular-nums">{value}</div>
      {hint && <div className="mt-1 text-xs text-slate-500">{hint}</div>}
    </Card>
  )
}

const inputCls =
  'w-full rounded-xl border border-ink-600 bg-ink-950 px-3.5 py-2.5 text-[15px] text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20'

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-300">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  )
}

export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={`${inputCls} ${p.className ?? ''}`} />

export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={`${inputCls} ${p.className ?? ''}`} />

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="inline-flex items-center gap-2 text-sm text-slate-300">
      <span className={`relative h-5 w-9 rounded-full transition ${checked ? 'bg-cyan-400' : 'bg-ink-600'}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition ${checked ? 'left-[18px]' : 'left-0.5'}`} />
      </span>
      {label}
    </button>
  )
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm" onMouseDown={onClose}>
      <div
        className={`fade-up w-full ${wide ? 'max-w-2xl' : 'max-w-md'} rounded-2xl border border-ink-600 bg-ink-900 shadow-2xl`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-ink-700 px-6 py-4">
          <h3 className="text-lg font-bold text-white">{title}</h3>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-ink-800 hover:text-white">
            <XIcon />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

/** Tasdiqlash oynasi (window.confirm o'rniga) */
export function useConfirm() {
  const [state, setState] = useState<{ text: string; resolve: (v: boolean) => void } | null>(null)
  const confirm = (text: string) => new Promise<boolean>((resolve) => setState({ text, resolve }))
  const close = (v: boolean) => {
    state?.resolve(v)
    setState(null)
  }
  const dialog = (
    <Modal open={!!state} onClose={() => close(false)} title="Tasdiqlang">
      <p className="text-sm text-slate-300">{state?.text}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" onClick={() => close(false)}>
          Bekor qilish
        </Button>
        <Button variant="danger" onClick={() => close(true)}>
          Ha, davom etish
        </Button>
      </div>
    </Modal>
  )
  return { confirm, dialog }
}

export function Table({ head, children, empty }: { head: ReactNode[]; children: ReactNode; empty?: boolean }) {
  return (
    <div className="scroll-thin overflow-x-auto rounded-2xl border border-ink-700">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-ink-850 text-left text-xs text-slate-500">
          <tr>
            {head.map((h, i) => (
              <th key={i} className="px-4 py-3 font-semibold whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-700/70 bg-ink-900">{children}</tbody>
      </table>
      {empty && <div className="bg-ink-900 px-4 py-10 text-center text-sm text-slate-500">Ma’lumot yo‘q</div>}
    </div>
  )
}

export const Td = ({ children, className = '' }: { children?: ReactNode; className?: string }) => (
  <td className={`px-4 py-3 align-middle ${className}`}>{children}</td>
)

export function CopyButton({ text, label = 'Nusxa' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false)
  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
          setDone(true)
          setTimeout(() => setDone(false), 1500)
        } catch {
          /* clipboard ruxsat bermadi */
        }
      }}
    >
      {done ? 'Nusxalandi ✓' : label}
    </Button>
  )
}
