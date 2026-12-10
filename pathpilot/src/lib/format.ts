import dayjs from 'dayjs'

const nf = new Intl.NumberFormat('fa-IR')
const df = new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' })
const dfLong = new Intl.DateTimeFormat('fa-IR', { weekday: 'long', day: 'numeric', month: 'long' })
const dfShort = new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'short' })

export const num = (n: number) => nf.format(n)
export const pct = (n: number) => `${nf.format(Math.round(n))}٪`

export function minutesLabel(total: number): string {
  const m = Math.round(total)
  if (m < 60) return `${nf.format(m)} دقیقه`
  const h = Math.floor(m / 60)
  const r = m % 60
  return r ? `${nf.format(h)} ساعت و ${nf.format(r)} دقیقه` : `${nf.format(h)} ساعت`
}

export const date = (d: string | Date) => df.format(dayjs(d).toDate())
export const dateLong = (d: string | Date) => dfLong.format(dayjs(d).toDate())
export const dateShort = (d: string | Date) => dfShort.format(dayjs(d).toDate())

export function dueLabel(due: string, today = dayjs()): { text: string; overdue: boolean } {
  const diff = dayjs(due).startOf('day').diff(today.startOf('day'), 'day')
  if (diff < 0) return { text: `${nf.format(-diff)} روز تأخیر`, overdue: true }
  if (diff === 0) return { text: 'امروز', overdue: false }
  if (diff === 1) return { text: 'فردا', overdue: false }
  return { text: `${nf.format(diff)} روز دیگر`, overdue: false }
}

export const clock = (totalSeconds: number) => {
  const s = Math.max(0, Math.round(totalSeconds))
  const mm = String(Math.floor(s / 60)).padStart(2, '0')
  const ss = String(s % 60).padStart(2, '0')
  return `${mm}:${ss}`
}
