import dayjs from 'dayjs'
import { clock, dueLabel, minutesLabel } from './format'

describe('format', () => {
  it('formats minutes in Persian', () => {
    expect(minutesLabel(45)).toBe('۴۵ دقیقه')
    expect(minutesLabel(120)).toBe('۲ ساعت')
    expect(minutesLabel(90)).toBe('۱ ساعت و ۳۰ دقیقه')
  })
  it('formats clock', () => expect(clock(65)).toBe('01:05'))
  it('labels due dates', () => {
    const today = dayjs('2026-12-10')
    expect(dueLabel('2026-12-10', today)).toEqual({ text: 'امروز', overdue: false })
    expect(dueLabel('2026-12-08', today).overdue).toBe(true)
    expect(dueLabel('2026-12-11', today).text).toBe('فردا')
  })
})
