import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="grid min-h-full place-items-center px-4 text-center">
      <div>
        <div className="text-6xl font-black text-ink-600">404</div>
        <p className="mt-2 text-slate-400">Sahifa topilmadi.</p>
        <Link to="/" className="mt-5 inline-block rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-ink-950 hover:bg-cyan-300">
          Bosh sahifa
        </Link>
      </div>
    </div>
  )
}
