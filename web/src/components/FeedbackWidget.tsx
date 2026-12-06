import { useState } from 'react'
import type { FeedbackType } from '@shared/types'
import { MessageIcon } from './Icons'
import { Button, Modal, errText, useToast } from './ui'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'

const OPTIONS: { value: FeedbackType; emoji: string; label: string }[] = [
  { value: 'boring', emoji: '😐', label: 'Qiziqarli emas' },
  { value: 'suggestion', emoji: '💡', label: 'Taklif' },
  { value: 'bug', emoji: '🐞', label: 'Muammo' },
]

export default function FeedbackWidget() {
  const { user } = useAuth()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<FeedbackType>('suggestion')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)

  if (user?.role !== 'STUDENT') return null

  const close = () => {
    setOpen(false)
    setType('suggestion')
    setMessage('')
  }

  const submit = async () => {
    if (message.trim().length < 3) return
    setSending(true)
    try {
      await api('/me/feedback', 'POST', { type, message: message.trim() })
      toast('Rahmat! Fikringiz yuborildi.')
      close()
    } catch (e) {
      toast(errText(e), 'err')
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed right-5 bottom-5 z-30 flex items-center gap-2 rounded-full bg-cyan-400 px-4 py-3 text-sm font-semibold text-ink-950 shadow-xl shadow-cyan-500/20 transition hover:bg-cyan-300 hover:shadow-cyan-500/30"
      >
        <MessageIcon width={18} height={18} />
        <span className="hidden sm:inline">Fikr bildirish</span>
      </button>

      <Modal open={open} onClose={close} title="Fikringizni ayting">
        <p className="mb-4 text-sm text-slate-400">Reading qiziqarli emasmi? Taklif yoki muammo bormi — bemalol yozing.</p>
        <div className="grid grid-cols-3 gap-2">
          {OPTIONS.map((o) => (
            <button
              key={o.value}
              type="button"
              onClick={() => setType(o.value)}
              className={`flex flex-col items-center gap-1.5 rounded-xl border px-3 py-3 text-xs font-medium transition ${
                type === o.value ? 'border-cyan-400 bg-cyan-400/10 text-cyan-200' : 'border-ink-600 text-slate-400 hover:bg-ink-800'
              }`}
            >
              <span className="text-xl">{o.emoji}</span>
              {o.label}
            </button>
          ))}
        </div>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={4}
          maxLength={1000}
          placeholder="Masalan: matnlar juda uzun, zeriktiryapti..."
          className="mt-4 w-full resize-none rounded-xl border border-ink-600 bg-ink-950 px-3.5 py-2.5 text-[15px] text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
        />
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={close}>
            Bekor qilish
          </Button>
          <Button onClick={submit} loading={sending} disabled={message.trim().length < 3}>
            Yuborish
          </Button>
        </div>
      </Modal>
    </>
  )
}
