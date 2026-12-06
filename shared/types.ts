export type ExamType = 'IELTS' | 'CEFR'

export interface Paragraph {
  /** Paragraf belgisi, masalan "A" yoki "1" */
  label?: string
  /** Qisqa matnlar uchun sarlavha (masalan e'lon nomi) */
  heading?: string
  text: string
}

export interface Passage {
  title?: string
  subtitle?: string
  paragraphs: Paragraph[]
}

export interface ChoiceQuestion {
  n: number
  text: string
  answer: string
}

export interface McqQuestion {
  n: number
  text: string
  options: string[]
  /** "A" | "B" | "C" | "D" */
  answer: string
}

interface GroupBase {
  /** Masalan: "Questions 1–7" */
  heading: string
  instruction: string
}

/** TRUE / FALSE / NOT GIVEN yoki YES / NO / NOT GIVEN */
export interface JudgementGroup extends GroupBase {
  type: 'tfng' | 'ynng'
  questions: ChoiceQuestion[]
}

export interface McqGroup extends GroupBase {
  type: 'mcq'
  questions: McqQuestion[]
}

/** Matnli bo'sh joy to'ldirish. content ichida {{n}} — input joyi */
export interface GapGroup extends GroupBase {
  type: 'gap'
  title?: string
  content: string
  /** Har bir savol uchun qabul qilinadigan javoblar */
  answers: Record<number, string[]>
}

/** Headings, matching information, matching features */
export interface MatchingGroup extends GroupBase {
  type: 'matching'
  optionsTitle?: string
  options: { key: string; text: string }[]
  questions: ChoiceQuestion[]
}

export type QuestionGroup = JudgementGroup | McqGroup | GapGroup | MatchingGroup

export interface TestPart {
  id: string
  title: string
  /** Bo'lmasa, savollar to'liq kenglikda ko'rsatiladi */
  passage?: Passage
  groups: QuestionGroup[]
}

export interface MockTest {
  id: string
  exam: ExamType
  title: string
  description: string
  durationMin: number
  level?: string
  parts: TestPart[]
}

export type Answers = Record<number, string>

/* ───────────── API turlari ───────────── */

export type Role = 'ADMIN' | 'CENTER_ADMIN' | 'TEACHER' | 'STUDENT'

export interface User {
  id: number
  telegramId: string
  username: string | null
  firstName: string
  lastName: string | null
  phone: string | null
  role: Role
  centerId: number | null
  premiumUntil: string | null
  blocked: boolean
  createdAt: string
  lastLoginAt: string | null
}

export interface Me extends User {
  center: { id: number; name: string; active: boolean; expiresAt: string | null } | null
  /** Barcha pullik testlarga kirish bormi (premium yoki faol markaz a'zosi) */
  fullAccess: boolean
}

export interface TestMeta {
  id: string
  exam: ExamType
  title: string
  description: string
  durationMin: number
  level: string | null
  isFree: boolean
  published: boolean
  archived: boolean
  questionCount: number
  partCount: number
  locked?: boolean
  best?: string | null
  attemptsCount?: number
}

export interface AttemptSummary {
  id: string
  testId: string
  testTitle: string
  exam: ExamType
  correct: number
  total: number
  grade: string
  scaled: number | null
  timeSpentSec: number
  finishedAt: string
}

export interface ReviewItem {
  n: number
  partIndex: number
  value: string
  accepted: string[]
  ok: boolean
}

export interface AttemptResult extends AttemptSummary {
  user: { id: number; firstName: string; lastName: string | null }
  byPart: { title: string; correct: number; total: number }[]
  review: ReviewItem[]
}

export interface AttemptStart {
  attemptId: string
  startedAt: string
  serverNow: string
  answers: Answers
}
