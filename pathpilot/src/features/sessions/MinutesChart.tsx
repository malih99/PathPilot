import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Box } from '@mui/material'
import { useTheme } from '@mui/material/styles'
import { lastNDays, minutesByDay } from '@/lib/stats'
import { dateShort, minutesLabel, num } from '@/lib/format'
import type { StudySession } from '@/types/database'

export function MinutesChart({
  sessions,
  days,
  height = 240,
}: {
  sessions: StudySession[]
  days: number
  height?: number
}) {
  const theme = useTheme()
  const v = theme.vars ?? theme
  const data = useMemo(() => {
    const m = minutesByDay(sessions)
    return lastNDays(days).map((d) => ({ day: d, label: dateShort(d), minutes: m.get(d) ?? 0 }))
  }, [sessions, days])

  return (
    <Box
      dir="ltr"
      sx={{ width: '100%', height }}
      role="img"
      aria-label={`نمودار دقایق مطالعه در ${num(days)} روز گذشته`}
    >
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={v.palette.outlineVariant} strokeDasharray="3 3" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            interval={days > 14 ? Math.ceil(days / 8) - 1 : 0}
            tick={{ fill: v.palette.text.secondary, fontSize: 12 }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={44}
            tickFormatter={(n: number) => num(n)}
            tick={{ fill: v.palette.text.secondary, fontSize: 12 }}
          />
          <Tooltip
            cursor={{ fill: v.palette.surfaceContainer }}
            formatter={(value) => [minutesLabel(Number(value)), 'مطالعه']}
            contentStyle={{
              borderRadius: 12,
              border: `1px solid ${v.palette.outlineVariant}`,
              background: v.palette.background.paper,
              color: v.palette.text.primary,
              fontFamily: 'inherit',
            }}
          />
          <Bar
            dataKey="minutes"
            fill={v.palette.primary.main}
            radius={[6, 6, 0, 0]}
            maxBarSize={32}
          />
        </BarChart>
      </ResponsiveContainer>
    </Box>
  )
}
