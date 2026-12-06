import { Router } from 'express'
import { requireAuth } from '../auth.ts'
import { ACHIEVEMENTS, db, iso } from '../db.ts'
import { buildStudentAnalytics } from '../lib/analytics.ts'
import type { AchievementProgress, LeaderboardEntry, LeaderboardMetric, LeaderboardPeriod, LeaderboardResponse } from '../../../shared/types.ts'

const r = Router()
r.use(requireAuth)

r.get('/me/analytics', async (req, res) => {
  const u = req.user!
  const from = req.query.from ? new Date(String(req.query.from)).getTime() : undefined
  const to = req.query.to ? new Date(String(req.query.to)).getTime() : undefined
  res.json(await buildStudentAnalytics(u.id, from, to))
})

r.get('/me/achievements', async (req, res) => {
  const u = req.user!
  const earned = (await db.prepare('SELECT achievement_id, earned_at FROM user_achievements WHERE user_id = ?').all(u.id)) as {
    achievement_id: string
    earned_at: number
  }[]
  const map = new Map(earned.map((e) => [e.achievement_id, e.earned_at]))
  const list: AchievementProgress[] = ACHIEVEMENTS.map((a) => ({
    ...a,
    earned: map.has(a.id),
    earnedAt: iso(map.get(a.id) ?? null),
  }))
  res.json(list)
})

const PERIOD_DAYS: Record<LeaderboardPeriod, number | null> = { weekly: 7, monthly: 30, all: null }
const displayName = (first: string, last: string | null) => `${first} ${last ? last[0].toUpperCase() + '.' : ''}`.trim()

r.get('/leaderboard', async (req, res) => {
  const u = req.user!
  const period = (['weekly', 'monthly', 'all'] as const).includes(req.query.period as LeaderboardPeriod)
    ? (req.query.period as LeaderboardPeriod)
    : 'all'
  const metric = (['xp', 'avgScore', 'completedTests'] as const).includes(req.query.metric as LeaderboardMetric)
    ? (req.query.metric as LeaderboardMetric)
    : 'xp'

  const settings = (await db.prepare('SELECT enabled FROM leaderboard_settings WHERE id = 1').get()) as { enabled: number } | undefined
  if (settings && !settings.enabled) {
    res.json({ period, metric, entries: [], self: null, visible: false } satisfies LeaderboardResponse)
    return
  }

  const days = PERIOD_DAYS[period]
  const since = days ? Date.now() - days * 86400000 : 0
  const visibility = `(p.show_on_leaderboard IS NULL OR p.show_on_leaderboard = 1)`

  let rows: { id: number; first_name: string; last_name: string | null; value: number }[]
  if (metric === 'xp') {
    rows = (await db
      .prepare(
        `SELECT u.id, u.first_name, u.last_name, u.xp value FROM users u
         LEFT JOIN user_privacy_settings p ON p.user_id = u.id
         WHERE u.role = 'STUDENT' AND u.blocked = 0 AND ${visibility}
         ORDER BY value DESC LIMIT 200`,
      )
      .all()) as typeof rows
  } else if (metric === 'completedTests') {
    rows = (await db
      .prepare(
        `SELECT u.id, u.first_name, u.last_name, COUNT(a.id) value FROM users u
         LEFT JOIN user_privacy_settings p ON p.user_id = u.id
         LEFT JOIN attempts a ON a.user_id = u.id AND a.finished_at IS NOT NULL AND a.finished_at >= @since
         WHERE u.role = 'STUDENT' AND u.blocked = 0 AND ${visibility}
         GROUP BY u.id HAVING value > 0 ORDER BY value DESC LIMIT 200`,
      )
      .all({ since })) as typeof rows
  } else {
    rows = (await db
      .prepare(
        `SELECT u.id, u.first_name, u.last_name, ROUND(AVG(CAST(a.correct AS REAL) * 100 / NULLIF(a.total, 0))) value FROM users u
         LEFT JOIN user_privacy_settings p ON p.user_id = u.id
         JOIN attempts a ON a.user_id = u.id AND a.finished_at IS NOT NULL AND a.finished_at >= @since
         WHERE u.role = 'STUDENT' AND u.blocked = 0 AND ${visibility}
         GROUP BY u.id HAVING COUNT(a.id) >= 1 ORDER BY value DESC LIMIT 200`,
      )
      .all({ since })) as typeof rows
  }

  const entries: LeaderboardEntry[] = rows.map((r, i) => ({
    rank: i + 1,
    userId: r.id,
    displayName: displayName(r.first_name, r.last_name),
    isSelf: r.id === u.id,
    value: r.value,
  }))
  const self = entries.find((e) => e.isSelf) ?? null
  res.json({ period, metric, entries: entries.slice(0, 50), self, visible: true } satisfies LeaderboardResponse)
})

export default r
