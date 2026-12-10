import dayjs from 'dayjs'
import { computeXp, currentStreak, levelInfo, longestStreak, pathProgress } from './stats'

const s = (d: string, minutes = 30) => ({ started_at: dayjs(d).hour(10).toISOString(), minutes })

describe('stats', () => {
  it('computes path progress', () => {
    expect(pathProgress([])).toEqual({ done: 0, total: 0, percent: 0 })
    expect(pathProgress([{ status: 'done' }, { status: 'todo' }, { status: 'done' }]).percent).toBe(
      67,
    )
  })

  it('computes the current streak, tolerating a not-yet-studied today', () => {
    const today = dayjs('2026-12-09')
    expect(currentStreak([s('2026-12-09'), s('2026-12-08'), s('2026-12-07')], today)).toBe(3)
    expect(currentStreak([s('2026-12-08'), s('2026-12-07')], today)).toBe(2)
    expect(currentStreak([s('2026-12-05')], today)).toBe(0)
  })

  it('computes the longest streak', () => {
    expect(
      longestStreak([
        s('2026-01-01'),
        s('2026-01-02'),
        s('2026-01-05'),
        s('2026-01-06'),
        s('2026-01-07'),
      ]),
    ).toBe(3)
    expect(longestStreak([])).toBe(0)
  })

  it('computes xp and level', () => {
    const xp = computeXp({
      paths: 2,
      milestonesDone: 4,
      totalMinutes: 100,
      streak: 0,
      bestStreak: 0,
    })
    expect(xp).toBe(220)
    expect(levelInfo(0).level).toBe(1)
    expect(levelInfo(60).level).toBe(2)
    expect(levelInfo(xp).percent).toBeGreaterThanOrEqual(0)
  })
})
