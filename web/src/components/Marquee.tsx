/** Cheksiz aylanadigan feature-lenta. Hover qilganda to'xtaydi. */
export function Marquee({ items }: { items: readonly string[] }) {
  const loop = [...items, ...items]
  return (
    <div className="group relative overflow-hidden py-4 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      <div className="animate-marquee flex w-max gap-10 group-hover:[animation-play-state:paused]">
        {loop.map((it, i) => (
          <span
            key={i}
            className="flex shrink-0 items-center gap-2 text-sm font-medium whitespace-nowrap text-slate-400 light:text-slate-500"
          >
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-br from-cyan-400 to-indigo-400" />
            {it}
          </span>
        ))}
      </div>
    </div>
  )
}
