import { useState } from 'react'
import type { VocabularyWord } from '@shared/types'
import { TrashIcon } from '../../components/Icons'
import {
  Badge,
  Button,
  Card,
  Empty,
  ErrorBox,
  Field,
  FullSpinner,
  Input,
  Modal,
  PageHeader,
  Select,
  Toggle,
  errText,
  useApi,
  useConfirm,
  useToast,
} from '../../components/ui'
import { api } from '../../lib/api'
import { fmtDate } from '../../lib/format'

type Filter = '' | 'learned' | 'unlearned'

function EditModal({ word, onClose, onSaved }: { word: VocabularyWord; onClose: () => void; onSaved: () => void }) {
  const toast = useToast()
  const [translation, setTranslation] = useState(word.translation ?? '')
  const [definition, setDefinition] = useState(word.definition ?? '')
  const [note, setNote] = useState(word.note ?? '')
  const [difficulty, setDifficulty] = useState(word.difficulty ?? '')
  const [saving, setSaving] = useState(false)

  const save = async () => {
    setSaving(true)
    try {
      await api(`/me/vocabulary/${word.id}`, 'PATCH', {
        translation: translation || null,
        definition: definition || null,
        note: note || null,
        difficulty: difficulty || null,
      })
      toast('Saqlandi')
      onSaved()
      onClose()
    } catch (e) {
      toast(errText(e), 'err')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={word.word}>
      <div className="space-y-4">
        <Field label="Tarjima">
          <Input value={translation} onChange={(e) => setTranslation(e.target.value)} />
        </Field>
        <Field label="Ta'rif">
          <Input value={definition} onChange={(e) => setDefinition(e.target.value)} />
        </Field>
        <Field label="Shaxsiy izoh">
          <Input value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
        <Field label="Qiyinlik">
          <Select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="">—</option>
            <option value="easy">Oson</option>
            <option value="medium">O'rtacha</option>
            <option value="hard">Qiyin</option>
          </Select>
        </Field>
        <Button onClick={save} loading={saving} className="w-full">
          Saqlash
        </Button>
      </div>
    </Modal>
  )
}

function FlashcardMode() {
  const { data, error, loading, reload } = useApi<VocabularyWord[]>('/me/vocabulary/flashcards')
  const { data: stats, reload: reloadStats } = useApi<{ total: number; known: number; reviewLater: number }>('/me/vocabulary/stats')
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const toast = useToast()

  if (loading) return <FullSpinner />
  if (error) return <ErrorBox error={error} onRetry={reload} />
  if (!data?.length) return <Empty title="Lug'at bo'sh" text="Avval test o'qiyotganda so'z saqlang, keyin shu yerda flashcard orqali takrorlang." />
  if (i >= data.length) {
    return (
      <Empty
        title="Seans tugadi!"
        text={`${data.length} ta so'zni ko'rib chiqdingiz.`}
        action={
          <Button
            onClick={() => {
              setI(0)
              void reload()
              void reloadStats()
            }}
          >
            Yana boshlash
          </Button>
        }
      />
    )
  }
  const card = data[i]

  const answer = async (result: 'know' | 'review_later') => {
    try {
      await api(`/me/vocabulary/${card.id}/review`, 'POST', { result })
    } catch (e) {
      toast(errText(e), 'err')
    }
    setFlipped(false)
    setI((x) => x + 1)
  }

  return (
    <div>
      {stats && (
        <div className="mb-5 flex gap-4 text-sm text-slate-400">
          <span>
            Jami: <b className="text-white">{stats.total}</b>
          </span>
          <span>
            Bilaman: <b className="text-emerald-300">{stats.known}</b>
          </span>
          <span>
            Takrorlash kerak: <b className="text-amber-300">{stats.reviewLater}</b>
          </span>
        </div>
      )}
      <div className="mx-auto max-w-md text-center text-xs text-slate-500">
        {i + 1} / {data.length}
      </div>
      <button
        onClick={() => setFlipped((f) => !f)}
        className="mx-auto mt-3 flex min-h-48 w-full max-w-md flex-col items-center justify-center rounded-2xl border border-ink-600 bg-ink-900 p-8 text-center shadow-xl shadow-black/30"
      >
        {!flipped ? (
          <div className="text-3xl font-bold text-white">{card.word}</div>
        ) : (
          <div>
            <div className="text-xl font-semibold text-cyan-300">{card.translation ?? '—'}</div>
            {card.definition && <div className="mt-2 text-sm text-slate-400">{card.definition}</div>}
            {card.exampleSentence && <div className="mt-2 text-sm text-slate-500 italic">“{card.exampleSentence}”</div>}
          </div>
        )}
        <div className="mt-4 text-xs text-slate-600">{flipped ? 'Bosib yashiring' : "Bosib ma'nosini ko'ring"}</div>
      </button>
      <div className="mx-auto mt-5 flex max-w-md gap-3">
        <Button variant="secondary" className="flex-1" onClick={() => void answer('review_later')}>
          Takrorlash kerak
        </Button>
        <Button className="flex-1" onClick={() => void answer('know')}>
          Bilaman
        </Button>
      </div>
    </div>
  )
}

export default function StudentVocabulary() {
  const [tab, setTab] = useState<'list' | 'flashcards'>('list')
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<Filter>('')
  const [editing, setEditing] = useState<VocabularyWord | null>(null)
  const toast = useToast()
  const { confirm, dialog } = useConfirm()

  const path = `/me/vocabulary?q=${encodeURIComponent(q)}&filter=${filter}`
  const { data, error, loading, reload } = useApi<{ items: VocabularyWord[]; total: number }>(tab === 'list' ? path : null)

  const remove = async (w: VocabularyWord) => {
    if (!(await confirm(`«${w.word}» lug'atdan o'chirilsinmi?`))) return
    try {
      await api(`/me/vocabulary/${w.id}`, 'DELETE')
      void reload()
    } catch (e) {
      toast(errText(e), 'err')
    }
  }

  const toggleLearned = async (w: VocabularyWord) => {
    try {
      await api(`/me/vocabulary/${w.id}`, 'PATCH', { learned: !w.learned })
      void reload()
    } catch (e) {
      toast(errText(e), 'err')
    }
  }

  return (
    <div>
      <PageHeader
        title="Lug'at daftari"
        subtitle="Test o'qiyotganda saqlagan so'zlaringiz"
        actions={
          <div className="flex rounded-xl bg-ink-900 p-1 text-sm font-medium">
            {(['list', 'flashcards'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-lg px-4 py-1.5 transition ${tab === t ? 'bg-ink-700 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                {t === 'list' ? "Ro'yxat" : 'Flashcard'}
              </button>
            ))}
          </div>
        }
      />

      {tab === 'flashcards' ? (
        <FlashcardMode />
      ) : (
        <>
          <div className="mb-5 flex flex-wrap gap-3">
            <Input placeholder="Qidirish..." value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs" />
            <Select value={filter} onChange={(e) => setFilter(e.target.value as Filter)} className="max-w-[160px]">
              <option value="">Hammasi</option>
              <option value="learned">O'rganilgan</option>
              <option value="unlearned">O'rganilmagan</option>
            </Select>
          </div>
          <ErrorBox error={error} onRetry={reload} />
          {loading ? (
            <FullSpinner />
          ) : !data?.items.length ? (
            <Empty title="So'z topilmadi" text="Test o'qiyotganda matndan so'z belgilab, «So'z saqlash» tugmasini bosing." />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {data.items.map((w) => (
                <Card key={w.id} className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <button onClick={() => setEditing(w)} className="min-w-0 text-left">
                      <div className="truncate font-bold text-white">{w.word}</div>
                      <div className="truncate text-sm text-cyan-300">{w.translation || '—'}</div>
                    </button>
                    <button onClick={() => void remove(w)} className="shrink-0 rounded-lg p-1.5 text-slate-500 hover:bg-ink-800 hover:text-rose-300">
                      <TrashIcon width={15} height={15} />
                    </button>
                  </div>
                  {w.sourceTestTitle && <div className="mt-1.5 truncate text-xs text-slate-500">{w.sourceTestTitle}</div>}
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="flex gap-1.5">
                      {w.difficulty && <Badge tone={w.difficulty === 'hard' ? 'rose' : w.difficulty === 'easy' ? 'emerald' : 'amber'}>{w.difficulty}</Badge>}
                      <span className="text-xs text-slate-600">{fmtDate(w.createdAt)}</span>
                    </div>
                    <Toggle checked={w.learned} onChange={() => void toggleLearned(w)} />
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {editing && (
        <EditModal
          word={editing}
          onClose={() => setEditing(null)}
          onSaved={() => void reload()}
        />
      )}
      {dialog}
    </div>
  )
}
