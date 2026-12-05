import { Link } from 'react-router-dom'

export function Logo({ to = '/' }: { to?: string }) {
  return (
    <Link to={to} className="flex items-center gap-2.5">
      <img src="/logo.png" alt="MockRead" className="h-8 w-8 rounded-lg" />
      <span className="text-lg font-bold tracking-tight text-white light:text-ink-950">
        Mock<span className="text-cyan-400">Read</span>
      </span>
    </Link>
  )
}
