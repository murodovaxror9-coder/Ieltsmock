import { Link } from 'react-router-dom'

export function Logo({ to = '/' }: { to?: string }) {
  return (
    <Link to={to} className="flex items-center gap-2.5">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-cyan-400 to-indigo-500 text-sm font-black text-ink-950">
        M
      </span>
      <span className="text-lg font-bold tracking-tight text-white light:text-ink-950">
        Mock<span className="text-cyan-400">Read</span>
      </span>
    </Link>
  )
}
