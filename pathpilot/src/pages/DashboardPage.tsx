import { useMemo, useState } from 'react'
import dayjs from 'dayjs'
import { Link as RouterLink } from 'react-router-dom'
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import FireIcon from '@mui/icons-material/LocalFireDepartmentOutlined'
import CheckIcon from '@mui/icons-material/TaskAltOutlined'
import RouteIcon from '@mui/icons-material/AltRouteOutlined'
import TimerIcon from '@mui/icons-material/TimerOutlined'
import type { ReactNode } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { LoadingBlock, QueryBoundary } from '@/components/ui/QueryState'
import { useOverview } from '@/features/overview'
import { FocusTimer } from '@/features/sessions/FocusTimer'
import { LogSessionDialog } from '@/features/sessions/LogSessionDialog'
import { MinutesChart } from '@/features/sessions/MinutesChart'
import { PathDialog } from '@/features/paths/PathDialog'
import { dateLong, dueLabel, minutesLabel, num } from '@/lib/format'

function Kpi({
  icon,
  label,
  value,
  children,
}: {
  icon: ReactNode
  label: string
  value: string
  children?: ReactNode
}) {
  return (
    <Card>
      <CardContent sx={{ p: 2.5 }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 1 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 3,
              display: 'grid',
              placeItems: 'center',
              bgcolor: 'primaryContainer',
              color: 'onPrimaryContainer',
            }}
          >
            {icon}
          </Box>
          <Typography color="text.secondary" variant="subtitle2">
            {label}
          </Typography>
        </Stack>
        <Typography variant="h4" component="p">
          {value}
        </Typography>
        {children}
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  const { paths, milestones, sessions, profile, queries, totals, todayMinutes } = useOverview()
  const [logOpen, setLogOpen] = useState(false)
  const [pathOpen, setPathOpen] = useState(false)

  const goal = profile.data?.daily_goal_minutes ?? 60
  const titles = useMemo(
    () => new Map((paths.data ?? []).map((p) => [p.id, p.title])),
    [paths.data],
  )
  const upcoming = useMemo(
    () =>
      (milestones.data ?? [])
        .filter((m) => m.status !== 'done' && m.due_date)
        .sort((a, b) => a.due_date!.localeCompare(b.due_date!))
        .slice(0, 5),
    [milestones.data],
  )
  const name = profile.data?.display_name

  return (
    <>
      <PageHeader
        title={name ? `سلام، ${name}` : 'سلام'}
        subtitle={dateLong(dayjs().toDate())}
        actions={
          <Button variant="outlined" startIcon={<AddIcon />} onClick={() => setLogOpen(true)}>
            ثبت دستی مطالعه
          </Button>
        }
      />
      <QueryBoundary queries={queries} skeleton={<LoadingBlock rows={4} height={120} />}>
        {totals.paths === 0 ? (
          <EmptyState
            icon={<RouteIcon />}
            title="از اولین مسیر شروع کنیم"
            description="یک مسیر یادگیری بساز، آن را به milestone تقسیم کن و با تایمر تمرکز پیشرفتت را ثبت کن."
            action={
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => setPathOpen(true)}>
                ساخت مسیر
              </Button>
            }
          />
        ) : (
          <Stack spacing={3}>
            <Box
              sx={{
                display: 'grid',
                gap: 2,
                gridTemplateColumns: { xs: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
              }}
            >
              <Kpi icon={<TimerIcon />} label="مطالعه‌ی امروز" value={minutesLabel(todayMinutes)}>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(100, (todayMinutes / goal) * 100)}
                  sx={{ mt: 1.5 }}
                  aria-label="پیشرفت هدف روزانه"
                />
                <Typography variant="caption" color="text.secondary">
                  هدف: {minutesLabel(goal)}
                </Typography>
              </Kpi>
              <Kpi icon={<FireIcon />} label="روزهای پیاپی" value={`${num(totals.streak)} روز`} />
              <Kpi
                icon={<CheckIcon />}
                label="milestone تمام‌شده"
                value={num(totals.milestonesDone)}
              />
              <Kpi icon={<RouteIcon />} label="مسیرها" value={num(totals.paths)} />
            </Box>
            <Box
              sx={{
                display: 'grid',
                gap: 3,
                gridTemplateColumns: { xs: '1fr', lg: '360px 1fr' },
                alignItems: 'start',
              }}
            >
              <FocusTimer />
              <Stack spacing={3}>
                <Card>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h5" sx={{ mb: 1 }}>
                      ۷ روز گذشته
                    </Typography>
                    <MinutesChart sessions={sessions.data ?? []} days={7} />
                  </CardContent>
                </Card>
                <Card>
                  <CardContent sx={{ p: 3 }}>
                    <Stack
                      direction="row"
                      sx={{ justifyContent: 'space-between', alignItems: 'center' }}
                    >
                      <Typography variant="h5">سررسیدهای نزدیک</Typography>
                      <Button component={RouterLink} to="/schedule" size="small">
                        همه
                      </Button>
                    </Stack>
                    {upcoming.length === 0 ? (
                      <Typography color="text.secondary" sx={{ py: 2 }}>
                        milestone با سررسید باز وجود ندارد.
                      </Typography>
                    ) : (
                      <List disablePadding>
                        {upcoming.map((m) => {
                          const d = dueLabel(m.due_date!)
                          return (
                            <ListItem
                              key={m.id}
                              divider
                              disableGutters
                              secondaryAction={
                                <Chip
                                  size="small"
                                  color={d.overdue ? 'error' : 'default'}
                                  label={d.text}
                                />
                              }
                              sx={{ pe: 12 }}
                            >
                              <ListItemText primary={m.title} secondary={titles.get(m.path_id)} />
                            </ListItem>
                          )
                        })}
                      </List>
                    )}
                  </CardContent>
                </Card>
              </Stack>
            </Box>
          </Stack>
        )}
      </QueryBoundary>
      <LogSessionDialog open={logOpen} onClose={() => setLogOpen(false)} />
      <PathDialog open={pathOpen} onClose={() => setPathOpen(false)} />
    </>
  )
}
