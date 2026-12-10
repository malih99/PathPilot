import { useMemo } from 'react'
import dayjs from 'dayjs'
import { currentStreak, longestStreak, minutesByDay, dayKey, type Totals } from '@/lib/stats'
import { useMilestones } from './milestones/api'
import { usePaths } from './paths/api'
import { useProfile } from './profile/api'
import { useSessions } from './sessions/api'

/** One place that fetches the user's data and derives totals for dashboard, reports and achievements. */
export function useOverview() {
  const paths = usePaths()
  const milestones = useMilestones()
  const sessions = useSessions()
  const profile = useProfile()
  const queries = [paths, milestones, sessions, profile]

  const derived = useMemo(() => {
    const s = sessions.data ?? []
    const m = milestones.data ?? []
    const byDay = minutesByDay(s)
    const totals: Totals = {
      paths: paths.data?.length ?? 0,
      milestonesDone: m.filter((x) => x.status === 'done').length,
      totalMinutes: s.reduce((a, x) => a + x.minutes, 0),
      streak: currentStreak(s),
      bestStreak: longestStreak(s),
    }
    return { totals, byDay, todayMinutes: byDay.get(dayKey(dayjs())) ?? 0 }
  }, [paths.data, milestones.data, sessions.data])

  return { paths, milestones, sessions, profile, queries, ...derived }
}
