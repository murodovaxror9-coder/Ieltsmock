import { Router } from 'express'
import { z } from 'zod'
import { HttpError, requireAuth } from '../auth.ts'
import { db, now } from '../db.ts'
import type { VocabularyWord } from '../../../shared/types.ts'

const r = Router()
r.use(requireAuth)

interface VocabRow {
  id: number
  word: string
  translation: string | null
  definition: string | null
  example_sentence: string | null
  source_test_id: string | null
  test_title: string | null
  note: string | null
  difficulty: string | null
  learned: number
  created_at: number
}

const toWord = (r: VocabRow): VocabularyWord => ({
  id: r.id,
  word: r.word,
  translation: r.translation,
  definition: r.definition,
  exampleSentence: r.example_sentence,
  sourceTestId: r.source_test_id,
  sourceTestTitle: r.test_title,
  note: r.note,
  difficulty: r.difficulty,
  learned: !!r.learned,
  createdAt: new Date(r.created_at).toISOString(),
})

const own = async (id: number, userId: number) => {
  const w = (await db.prepare('SELECT * FROM vocabulary_words WHERE id = ? AND user_id = ?').get(id, userId)) as VocabRow | undefined
  if (!w) throw new HttpError(404, 'So‘z topilmadi')
  return w
}

r.get('/me/vocabulary', async (req, res) => {
  const u = req.user!
  const q = String(req.query.q ?? '').trim()
  const filter = String(req.query.filter ?? '') // 'learned' | 'unlearned' | ''
  const page = Math.max(1, Number(req.query.page ?? 1))
  const pageSize = 20
  const where = ['v.user_id = @uid']
  const args: Record<string, unknown> = { uid: u.id }
  if (q) {
    where.push('(v.word LIKE @q OR v.translation LIKE @q)')
    args.q = `%${q}%`
  }
  if (filter === 'learned') where.push('v.learned = 1')
  if (filter === 'unlearned') where.push('v.learned = 0')
  const w = where.join(' AND ')
  const total = ((await db.prepare(`SELECT COUNT(*) n FROM vocabulary_words v WHERE ${w}`).get(args)) as { n: number }).n
  const rows = (await db
    .prepare(
      `SELECT v.*, t.title test_title FROM vocabulary_words v LEFT JOIN tests t ON t.id = v.source_test_id
       WHERE ${w} ORDER BY v.created_at DESC LIMIT ${pageSize} OFFSET ${(page - 1) * pageSize}`,
    )
    .all(args)) as VocabRow[]
  res.json({ items: rows.map(toWord), total, page, pageSize })
})

r.post('/me/vocabulary', async (req, res) => {
  const u = req.user!
  const body = z
    .object({
      word: z.string().trim().min(1).max(100),
      translation: z.string().trim().max(200).optional(),
      definition: z.string().trim().max(500).optional(),
      exampleSentence: z.string().trim().max(500).optional(),
      sourceTestId: z.string().optional(),
      note: z.string().trim().max(500).optional(),
      difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
    })
    .parse(req.body)
  const info = await db
    .prepare(
      `INSERT INTO vocabulary_words (user_id, word, translation, definition, example_sentence, source_test_id, note, difficulty, learned, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
    )
    .run(
      u.id,
      body.word,
      body.translation ?? null,
      body.definition ?? null,
      body.exampleSentence ?? null,
      body.sourceTestId ?? null,
      body.note ?? null,
      body.difficulty ?? null,
      now(),
    )
  res.json({ id: info.lastInsertRowid })
})

r.patch('/me/vocabulary/:id', async (req, res) => {
  const u = req.user!
  const w = await own(Number(req.params.id), u.id)
  const body = z
    .object({
      translation: z.string().trim().max(200).nullable().optional(),
      definition: z.string().trim().max(500).nullable().optional(),
      note: z.string().trim().max(500).nullable().optional(),
      difficulty: z.enum(['easy', 'medium', 'hard']).nullable().optional(),
      learned: z.boolean().optional(),
    })
    .parse(req.body)
  await db
    .prepare(
      `UPDATE vocabulary_words SET translation = ?, definition = ?, note = ?, difficulty = ?, learned = ? WHERE id = ?`,
    )
    .run(
      body.translation !== undefined ? body.translation : w.translation,
      body.definition !== undefined ? body.definition : w.definition,
      body.note !== undefined ? body.note : w.note,
      body.difficulty !== undefined ? body.difficulty : w.difficulty,
      body.learned !== undefined ? (body.learned ? 1 : 0) : w.learned,
      w.id,
    )
  res.json({ ok: true })
})

r.delete('/me/vocabulary/:id', async (req, res) => {
  const u = req.user!
  await own(Number(req.params.id), u.id)
  await db.prepare('DELETE FROM vocabulary_words WHERE id = ? AND user_id = ?').run(Number(req.params.id), u.id)
  res.json({ ok: true })
})

/** Flashcard seansi uchun: o'rganilmaganlar ustuvor, tasodifiy tartibda */
r.get('/me/vocabulary/flashcards', async (req, res) => {
  const u = req.user!
  const limit = Math.min(30, Math.max(5, Number(req.query.limit ?? 15)))
  const rows = (await db
    .prepare(
      `SELECT v.*, t.title test_title FROM vocabulary_words v LEFT JOIN tests t ON t.id = v.source_test_id
       WHERE v.user_id = ? ORDER BY v.learned ASC, RANDOM() LIMIT ?`,
    )
    .all(u.id, limit)) as VocabRow[]
  res.json(rows.map(toWord))
})

r.post('/me/vocabulary/:id/review', async (req, res) => {
  const u = req.user!
  const w = await own(Number(req.params.id), u.id)
  const body = z.object({ result: z.enum(['know', 'review_later']) }).parse(req.body)
  await db.prepare('INSERT INTO vocabulary_reviews (word_id, user_id, result, reviewed_at) VALUES (?, ?, ?, ?)').run(w.id, u.id, body.result, now())
  if (body.result === 'know') await db.prepare('UPDATE vocabulary_words SET learned = 1 WHERE id = ?').run(w.id)
  res.json({ ok: true })
})

r.get('/me/vocabulary/stats', async (req, res) => {
  const u = req.user!
  const total = ((await db.prepare('SELECT COUNT(*) n FROM vocabulary_words WHERE user_id = ?').get(u.id)) as { n: number }).n
  const known = ((await db.prepare('SELECT COUNT(*) n FROM vocabulary_words WHERE user_id = ? AND learned = 1').get(u.id)) as { n: number }).n
  const reviewLater = ((await db
    .prepare(
      `SELECT COUNT(DISTINCT word_id) n FROM vocabulary_reviews vr WHERE vr.user_id = ? AND vr.result = 'review_later'
       AND NOT EXISTS (SELECT 1 FROM vocabulary_words w WHERE w.id = vr.word_id AND w.learned = 1)`,
    )
    .get(u.id)) as { n: number }).n
  res.json({ total, known, reviewLater })
})

export default r
