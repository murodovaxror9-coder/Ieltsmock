import { memo, useEffect, useRef, useState } from 'react'
import type { Passage } from '@shared/types'
import { HighlightIcon, SaveIcon } from './Icons'
import { errText, useToast } from './ui'
import { api } from '../lib/api'

/** Range ichidagi barcha matn bo'laklarini <mark> bilan o'raydi (paragraflar oralig'ida ham ishlaydi) */
function highlightRange(range: Range, root: HTMLElement) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const nodes: Text[] = []
  while (walker.nextNode()) {
    const node = walker.currentNode as Text
    if (range.intersectsNode(node) && node.textContent?.trim()) nodes.push(node)
  }
  nodes.forEach((node) => {
    if (node.parentElement?.closest('mark.hl')) return
    let start = 0
    let end = node.length
    if (node === range.startContainer) start = range.startOffset
    if (node === range.endContainer) end = range.endOffset
    if (start >= end) return
    let target = node
    if (start > 0) target = target.splitText(start)
    if (end - start < target.length) target.splitText(end - start)
    const mark = document.createElement('mark')
    mark.className = 'hl'
    target.parentNode?.insertBefore(mark, target)
    mark.appendChild(target)
  })
}

const unwrap = (mark: HTMLElement) => {
  const parent = mark.parentNode
  if (!parent) return
  while (mark.firstChild) parent.insertBefore(mark.firstChild, mark)
  parent.removeChild(mark)
  parent.normalize()
}

/** Matn qismi memo — React uni qayta chizmaydi, shuning uchun highlightlar saqlanib qoladi */
const PassageBody = memo(function PassageBody({ passage }: { passage: Passage }) {
  return (
    <article>
      {passage.title && <h2 className="mb-1 text-[1.35em] font-bold leading-tight text-white">{passage.title}</h2>}
      {passage.subtitle && <p className="mb-6 italic text-slate-400">{passage.subtitle}</p>}
      <div className="space-y-4">
        {passage.paragraphs.map((p, i) => (
          <div key={i} className="flex gap-3">
            {p.label && (
              <span className="mt-0.5 shrink-0 select-none font-bold text-cyan-400" style={{ minWidth: '1.4em' }}>
                {p.label}
              </span>
            )}
            <div className="min-w-0">
              {p.heading && <h3 className="mb-0.5 font-semibold text-white">{p.heading}</h3>}
              <p className="leading-[1.75] text-slate-300">{p.text}</p>
            </div>
          </div>
        ))}
      </div>
    </article>
  )
})

interface Pop {
  x: number
  y: number
}

export default function PassageView({ passage, testId }: { passage: Passage; testId?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const rangeRef = useRef<Range | null>(null)
  const [pop, setPop] = useState<Pop | null>(null)
  const [saving, setSaving] = useState(false)
  const toast = useToast()

  useEffect(() => {
    const hide = () => setPop(null)
    window.addEventListener('resize', hide)
    window.addEventListener('scroll', hide, true)
    return () => {
      window.removeEventListener('resize', hide)
      window.removeEventListener('scroll', hide, true)
    }
  }, [])

  const onMouseUp = () => {
    const sel = window.getSelection()
    const root = ref.current
    if (!sel || sel.isCollapsed || !root || sel.rangeCount === 0) return setPop(null)
    const range = sel.getRangeAt(0)
    if (!root.contains(range.commonAncestorContainer)) return setPop(null)
    const rect = range.getBoundingClientRect()
    rangeRef.current = range.cloneRange()
    setPop({ x: rect.left + rect.width / 2, y: rect.top })
  }

  const onClick = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement
    if (t.tagName === 'MARK' && t.classList.contains('hl') && window.getSelection()?.isCollapsed) unwrap(t)
  }

  const apply = () => {
    if (rangeRef.current && ref.current) highlightRange(rangeRef.current, ref.current)
    window.getSelection()?.removeAllRanges()
    rangeRef.current = null
    setPop(null)
  }

  const clearAll = () => ref.current?.querySelectorAll<HTMLElement>('mark.hl').forEach(unwrap)

  const saveWord = async () => {
    const word = rangeRef.current?.toString().trim().replace(/\s+/g, ' ').slice(0, 100)
    if (!word) return
    setSaving(true)
    try {
      await api('/me/vocabulary', 'POST', { word, sourceTestId: testId })
      toast(`«${word}» lug'atga saqlandi`)
    } catch (e) {
      toast(errText(e), 'err')
    } finally {
      setSaving(false)
      window.getSelection()?.removeAllRanges()
      rangeRef.current = null
      setPop(null)
    }
  }

  return (
    <div className="relative">
      <div className="mb-4 flex items-center justify-between gap-2 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <HighlightIcon width={14} height={14} /> Matnni belgilang → «Belgilash». O'chirish uchun belgiga bosing.
        </span>
        <button onClick={clearAll} className="shrink-0 rounded-md px-2 py-1 hover:bg-ink-700 hover:text-slate-300">
          Tozalash
        </button>
      </div>
      <div ref={ref} onMouseUp={onMouseUp} onTouchEnd={() => setTimeout(onMouseUp, 10)} onClick={onClick}>
        <PassageBody passage={passage} />
      </div>
      {pop && (
        <div
          className="fixed z-50 flex -translate-x-1/2 -translate-y-[calc(100%+8px)] gap-1 rounded-lg bg-ink-900 p-1 shadow-lg shadow-black/40 ring-1 ring-ink-600"
          style={{ left: pop.x, top: pop.y }}
        >
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={apply}
            className="flex items-center gap-1.5 rounded-md bg-yellow-400 px-3 py-1.5 text-xs font-semibold text-ink-950 hover:bg-yellow-300"
          >
            <HighlightIcon width={14} height={14} /> Belgilash
          </button>
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => void saveWord()}
            disabled={saving}
            className="flex items-center gap-1.5 rounded-md bg-cyan-400 px-3 py-1.5 text-xs font-semibold text-ink-950 hover:bg-cyan-300 disabled:opacity-50"
          >
            <SaveIcon width={14} height={14} /> So'z saqlash
          </button>
        </div>
      )}
    </div>
  )
}
