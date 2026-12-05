import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react'

/**
 * Scroll ro'yxatiga kirganda pastdan suzib chiqadigan konteyner.
 * Faqat bir marta ishga tushadi (qayta scroll qilganda takrorlanmaydi).
 * Qolgan barcha div-propslar (onMouseMove, style va h.k.) ichki elementga uzatiladi.
 */
export function Reveal({
  children,
  delay = 0,
  className = '',
  style,
  ...rest
}: { children: ReactNode; delay?: number; className?: string } & HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // Agar brauzer IntersectionObserver'ni qo'llamasa — darhol ko'rsatamiz
    if (typeof IntersectionObserver === 'undefined') {
      setShown(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${shown ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'} ${className}`}
      style={{ ...style, transitionDelay: shown ? `${delay}ms` : '0ms' }}
      {...rest}
    >
      {children}
    </div>
  )
}
