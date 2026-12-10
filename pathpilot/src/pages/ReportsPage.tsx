import { useMemo, useState } from 'react'
import dayjs from 'dayjs'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import {
  Box,
  Card,
  CardContent,
  LinearProgress,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import InsightsIcon from '@mui/icons-material/InsightsOutlined'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { LoadingBlock, QueryBoundary } from '@/components/ui/QueryState'
import { useOverview } from '@/features/overview'
import { MinutesChart } from '@/features/sessions/MinutesChart'
import { dateShort, minutesLabel, num } from '@/lib/format'

const RANGES = [7, 30, 90] as const

export default function ReportsPage() {
  const { paths, milestones, sessions, queries } = useOverview()
  const [range, setRange] = useState<(typeof RANGES)[number]>(30)
  const theme = useTheme()
  const v = theme.vars ?? theme

  const sessionRows = sessions.data
  const milestoneRows = milestones.data
  const pathRows = paths.data
  const data = useMemo(() => {
    const from = dayjs()
      .subtract(range - 1, 'day')
      .startOf('day')
    const inRange = (sessionRows ?? []).filter((s) => !dayjs(s.started_at).isBefore(from))
    const total = inRange.reduce((a, s) => a + s.minutes, 0)
    const perPath = new Map<string, number>()
    for (const s of inRange)
      perPath.set(s.path_id ?? 'none', (perPath.get(s.path_id ?? 'none') ?? 0) + s.minutes)
    const titles = new Map((pathRows ?? []).map((p) => [p.id, p.title]))
    const rows = [...perPath.entries()]
      .map(([id, minutes]) => ({
        id,
        title: id === 'none' ? 'بدون مسیر' : (titles.get(id) ?? 'مسیر حذف‌شده'),
        minutes,
      }))
      .sort((a, b) => b.minutes - a.minutes)
    const weeks = Array.from({ length: 12 }, (_, i) => {
      const start = dayjs()
        .startOf('week')
        .subtract(11 - i, 'week')
      const count = (milestoneRows ?? []).filter(
        (m) => m.completed_at && dayjs(m.completed_at).isSame(start, 'week'),
      ).length
      return { label: dateShort(start.toDate()), count }
    })
    return {
      inRange,
      total,
      rows,
      weeks,
      avg: total / range,
      active: new Set(inRange.map((s) => dayjs(s.started_at).format('YYYY-MM-DD'))).size,
    }
  }, [sessionRows, milestoneRows, pathRows, range])

  return (
    <>
      <PageHeader
        title="گزارش‌ها"
        subtitle="نگاهی دقیق به زمان و پیشرفتت"
        actions={
          <ToggleButtonGroup
            exclusive
            size="small"
            value={range}
            onChange={(_, r: (typeof RANGES)[number] | null) => r && setRange(r)}
            aria-label="بازه زمانی"
          >
            {RANGES.map((r) => (
              <ToggleButton key={r} value={r} sx={{ px: 2, borderRadius: 999 }}>
                {num(r)} روز
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        }
      />
      <QueryBoundary queries={queries} skeleton={<LoadingBlock rows={3} height={200} />}>
        {(sessions.data ?? []).length === 0 &&
        (milestones.data ?? []).every((m) => !m.completed_at) ? (
          <EmptyState
            icon={<InsightsIcon />}
            title="هنوز داده‌ای برای گزارش نیست"
            description="با تایمر تمرکز یا ثبت دستی جلسه‌ها، گزارش‌هایت اینجا ساخته می‌شود."
          />
        ) : (
          <Stack spacing={3}>
            <Box
              sx={{
                display: 'grid',
                gap: 2,
                gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
              }}
            >
              {[
                ['مجموع مطالعه', minutesLabel(data.total)],
                ['میانگین روزانه', minutesLabel(data.avg)],
                ['روزهای فعال', `${num(data.active)} از ${num(range)}`],
                ['تعداد جلسه‌ها', num(data.inRange.length)],
              ].map(([l, val]) => (
                <Card key={l}>
                  <CardContent>
                    <Typography color="text.secondary" variant="subtitle2">
                      {l}
                    </Typography>
                    <Typography variant="h4" component="p">
                      {val}
                    </Typography>
                  </CardContent>
                </Card>
              ))}
            </Box>
            <Card>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h5" sx={{ mb: 1 }}>
                  دقایق مطالعه در روز
                </Typography>
                <MinutesChart sessions={sessions.data ?? []} days={range} height={280} />
              </CardContent>
            </Card>
            <Box
              sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}
            >
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h5" sx={{ mb: 2 }}>
                    زمان به تفکیک مسیر
                  </Typography>
                  {data.rows.length === 0 ? (
                    <Typography color="text.secondary">در این بازه جلسه‌ای ثبت نشده.</Typography>
                  ) : (
                    <Stack spacing={2}>
                      {data.rows.map((r) => (
                        <Box key={r.id}>
                          <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.5 }}>
                            <Typography variant="body2" noWrap>
                              {r.title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {minutesLabel(r.minutes)}
                            </Typography>
                          </Stack>
                          <LinearProgress
                            variant="determinate"
                            value={(r.minutes / data.rows[0]!.minutes) * 100}
                            aria-label={r.title}
                          />
                        </Box>
                      ))}
                    </Stack>
                  )}
                </CardContent>
              </Card>
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h5" sx={{ mb: 1 }}>
                    milestone تمام‌شده در هفته (۱۲ هفته)
                  </Typography>
                  <Box
                    dir="ltr"
                    sx={{ height: 240 }}
                    role="img"
                    aria-label="نمودار milestoneهای تمام‌شده در هفته"
                  >
                    <ResponsiveContainer>
                      <BarChart
                        data={data.weeks}
                        margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
                      >
                        <CartesianGrid
                          vertical={false}
                          stroke={v.palette.outlineVariant}
                          strokeDasharray="3 3"
                        />
                        <XAxis
                          dataKey="label"
                          tickLine={false}
                          axisLine={false}
                          interval={1}
                          tick={{ fill: v.palette.text.secondary, fontSize: 11 }}
                        />
                        <YAxis
                          allowDecimals={false}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(n: number) => num(n)}
                          tick={{ fill: v.palette.text.secondary, fontSize: 12 }}
                        />
                        <Tooltip
                          cursor={{ fill: v.palette.surfaceContainer }}
                          formatter={(x) => [num(Number(x)), 'تمام‌شده']}
                          contentStyle={{
                            borderRadius: 12,
                            border: `1px solid ${v.palette.outlineVariant}`,
                            background: v.palette.background.paper,
                            color: v.palette.text.primary,
                          }}
                        />
                        <Bar
                          dataKey="count"
                          fill={v.palette.secondary.main}
                          radius={[6, 6, 0, 0]}
                          maxBarSize={28}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Box>
          </Stack>
        )}
      </QueryBoundary>
    </>
  )
}
