import dayjs from 'dayjs'
import type { Milestone, StudySession } from '@/types/database'

export const dayKey = (d: string | Date | dayjs.Dayjs) => dayjs(d).format('YYYY-MM-DD')

export function pathProgress(milestones: Pick<Milestone, 'status'>[]): {
  done: number
  total: number
  percent: number
} {
  const total = milestones.length
  const done = milestones.filter((m) => m.status === 'done').length
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) }
}

export function minutesByDay(sessions: Pick<StudySession, 'minutes' | 'started_at'>[]) {
  const map = new Map<string, number>()
  for (const s of sessions) {
    const k = dayKey(s.started_at)
    map.set(k, (map.get(k) ?? 0) + s.minutes)
  }
  return map
}

export function lastNDays(n: number, today = dayjs()): string[] {
  return Array.from({ length: n }, (_, i) => dayKey(today.subtract(n - 1 - i, 'day')))
}

/** Consecutive days with study, ending today (or yesterday if today has none yet). */
export function currentStreak(
  sessions: Pick<StudySession, 'minutes' | 'started_at'>[],
  today = dayjs(),
): number {
  const days = minutesByDay(sessions)
  let cursor = today.startOf('day')
  if (!days.has(dayKey(cursor))) cursor = cursor.subtract(1, 'day')
  let streak = 0
  while (days.has(dayKey(cursor))) {
    streak++
    cursor = cursor.subtract(1, 'day')
  }
  return streak
}

export function longestStreak(sessions: Pick<StudySession, 'minutes' | 'started_at'>[]): number {
  const keys = [...minutesByDay(sessions).keys()].sort()
  let best = 0
  let run = 0
  let prev: dayjs.Dayjs | null = null
  for (const k of keys) {
    const d = dayjs(k)
    run = prev && d.diff(prev, 'day') === 1 ? run + 1 : 1
    best = Math.max(best, run)
    prev = d
  }
  return best
}

export interface Totals {
  paths: number
  milestonesDone: number
  totalMinutes: number
  streak: number
  bestStreak: number
}

export const computeXp = (t: Totals) => t.totalMinutes + t.milestonesDone * 25 + t.paths * 10

export function levelInfo(xp: number) {
  const level = Math.floor(Math.sqrt(xp / 60)) + 1
  const base = 60 * (level - 1) ** 2
  const next = 60 * level ** 2
  return { level, xp, base, next, percent: Math.round(((xp - base) / (next - base)) * 100) }
}

export interface Achievement {
  id: string
  title: string
  description: string
  icon: 'flag' | 'check' | 'fire' | 'clock' | 'map'
  target: number
  value: (t: Totals) => number
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-path',
    title: 'شروع مسیر',
    description: 'اولین مسیر یادگیری را بساز',
    icon: 'map',
    target: 1,
    value: (t) => t.paths,
  },
  {
    id: 'three-paths',
    title: 'کاوشگر',
    description: 'سه مسیر یادگیری بساز',
    icon: 'map',
    target: 3,
    value: (t) => t.paths,
  },
  {
    id: 'first-ms',
    title: 'اولین قدم',
    description: 'اولین milestone را تمام کن',
    icon: 'check',
    target: 1,
    value: (t) => t.milestonesDone,
  },
  {
    id: 'ms-10',
    title: 'پیشرو',
    description: '۱۰ milestone تمام‌شده',
    icon: 'check',
    target: 10,
    value: (t) => t.milestonesDone,
  },
  {
    id: 'ms-50',
    title: 'استاد پیشرفت',
    description: '۵۰ milestone تمام‌شده',
    icon: 'flag',
    target: 50,
    value: (t) => t.milestonesDone,
  },
  {
    id: 'streak-3',
    title: 'سه روز پیاپی',
    description: 'سه روز پشت‌سرهم مطالعه کن',
    icon: 'fire',
    target: 3,
    value: (t) => t.bestStreak,
  },
  {
    id: 'streak-7',
    title: 'هفته‌ی بی‌وقفه',
    description: 'هفت روز پشت‌سرهم مطالعه کن',
    icon: 'fire',
    target: 7,
    value: (t) => t.bestStreak,
  },
  {
    id: 'streak-30',
    title: 'عادت ماندگار',
    description: 'سی روز پشت‌سرهم مطالعه کن',
    icon: 'fire',
    target: 30,
    value: (t) => t.bestStreak,
  },
  {
    id: 'hours-10',
    title: 'ده ساعت تمرکز',
    description: 'مجموع ۱۰ ساعت مطالعه',
    icon: 'clock',
    target: 600,
    value: (t) => t.totalMinutes,
  },
  {
    id: 'hours-50',
    title: 'پنجاه ساعت تمرکز',
    description: 'مجموع ۵۰ ساعت مطالعه',
    icon: 'clock',
    target: 3000,
    value: (t) => t.totalMinutes,
  },
  {
    id: 'hours-100',
    title: 'صد ساعت تمرکز',
    description: 'مجموع ۱۰۰ ساعت مطالعه',
    icon: 'clock',
    target: 6000,
    value: (t) => t.totalMinutes,
  },
]
