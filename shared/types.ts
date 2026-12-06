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
  xp: number
  streakCurrent: number
  streakLongest: number
  dailyGoal: number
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

export interface QuestionTypeBreakdown {
  type: string
  correct: number
  total: number
}

export interface QuestionExplanation {
  n: number
  explanation: string | null
  evidence: string | null
  difficulty: 'easy' | 'medium' | 'hard' | null
  tags: string[]
}

export interface AttemptResult extends AttemptSummary {
  user: { id: number; firstName: string; lastName: string | null }
  byPart: { title: string; correct: number; total: number }[]
  review: ReviewItem[]
  byType: QuestionTypeBreakdown[]
  explanations: Record<number, QuestionExplanation>
}

/* ───────────── Analitika ───────────── */

export interface ProgressPoint {
  date: string
  grade: string
  scaled: number | null
  pct: number
}

export interface StudentAnalytics {
  totalAttempts: number
  accuracyPct: number
  avgTimeSec: number
  ieltsProgress: ProgressPoint[]
  cefrProgress: ProgressPoint[]
  byType: QuestionTypeBreakdown[]
  weakTypes: string[]
  strongTypes: string[]
  correctTotal: number
  incorrectTotal: number
  unansweredTotal: number
}

export interface AttemptStart {
  attemptId: string
  startedAt: string
  serverNow: string
  answers: Answers
}

/* ───────────── Fikr-mulohaza ───────────── */

export type FeedbackType = 'boring' | 'suggestion' | 'bug'

export interface FeedbackItem {
  id: number
  type: FeedbackType
  message: string
  userName: string
  createdAt: string
}

export interface FeedbackTheme {
  title: string
  count: number
  examples: string[]
}

export interface FeedbackAnalysis {
  summary: string
  sentiment: { positive: number; neutral: number; negative: number }
  themes: FeedbackTheme[]
  suggestions: string[]
}

/* ───────────── Daily practice ───────────── */

export interface DailyPractice {
  date: string
  testId: string
  testTitle: string
  exam: ExamType
  partTitle: string
  passage?: Passage
  groups: QuestionGroup[]
  answers: Answers
  completed: boolean
  correct: number | null
  total: number | null
  xpEarned: number | null
}

export interface PracticeHistoryDay {
  date: string
  completed: boolean
}

export interface DailyPracticeStatus {
  streakCurrent: number
  streakLongest: number
  xp: number
  dailyGoal: number
  history: PracticeHistoryDay[]
  dailyPracticeReminders: boolean
}

/* ───────────── Gamifikatsiya ───────────── */

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
}

export interface AchievementProgress extends Achievement {
  earned: boolean
  earnedAt: string | null
}

/* ───────────── Lug'at daftari ───────────── */

export interface VocabularyWord {
  id: number
  word: string
  translation: string | null
  definition: string | null
  exampleSentence: string | null
  sourceTestId: string | null
  sourceTestTitle: string | null
  note: string | null
  difficulty: string | null
  learned: boolean
  createdAt: string
}

export type FlashcardResult = 'know' | 'review_later'

export interface VocabularyReviewStats {
  total: number
  known: number
  reviewLater: number
}

/* ───────────── Reyting (leaderboard) ───────────── */

export type LeaderboardPeriod = 'weekly' | 'monthly' | 'all'
export type LeaderboardMetric = 'xp' | 'avgScore' | 'completedTests'

export interface LeaderboardEntry {
  rank: number
  userId: number
  displayName: string
  isSelf: boolean
  value: number
}

export interface LeaderboardResponse {
  period: LeaderboardPeriod
  metric: LeaderboardMetric
  entries: LeaderboardEntry[]
  self: LeaderboardEntry | null
  visible: boolean
}

/* ───────────── Referral ───────────── */

export interface ReferralInfo {
  code: string
  link: string
  invitedCount: number
  rewardedCount: number
  bonusXp: number
  bonusPremiumDays: number
  history: { name: string; status: string; createdAt: string }[]
}

export interface ReferralRewardConfig {
  bonusXp: number
  bonusPremiumDays: number
  promoDiscountPercent: number
}

/* ───────────── Promo kod va obuna ───────────── */

export type PromoDiscountType = 'percent' | 'fixed'

export interface PromoCode {
  id: number
  code: string
  discountType: PromoDiscountType
  discountValue: number
  maxUses: number | null
  usedCount: number
  expiresAt: string | null
  active: boolean
  createdAt: string
}

export interface SubscriptionPlan {
  id: string
  title: string
  days: number
  priceUzs: number
}

export interface SubscriptionStatus {
  premiumUntil: string | null
  active: boolean
  plans: SubscriptionPlan[]
  payments: { id: number; provider: string; amount: number; status: string; createdAt: string; plan: string }[]
}
