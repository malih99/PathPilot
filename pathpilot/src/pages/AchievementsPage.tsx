import { Box, Card, CardContent, LinearProgress, Stack, Typography } from '@mui/material'
import FlagIcon from '@mui/icons-material/OutlinedFlag'
import CheckIcon from '@mui/icons-material/TaskAltOutlined'
import FireIcon from '@mui/icons-material/LocalFireDepartmentOutlined'
import ClockIcon from '@mui/icons-material/AccessTimeOutlined'
import MapIcon from '@mui/icons-material/AltRouteOutlined'
import LockIcon from '@mui/icons-material/LockOutlined'
import { PageHeader } from '@/components/ui/PageHeader'
import { LoadingBlock, QueryBoundary } from '@/components/ui/QueryState'
import { useOverview } from '@/features/overview'
import { ACHIEVEMENTS, computeXp, levelInfo } from '@/lib/stats'
import { num } from '@/lib/format'

const ICONS = { flag: FlagIcon, check: CheckIcon, fire: FireIcon, clock: ClockIcon, map: MapIcon }

export default function AchievementsPage() {
  const { queries, totals } = useOverview()
  const xp = computeXp(totals)
  const lvl = levelInfo(xp)
  const unlocked = ACHIEVEMENTS.filter((a) => a.value(totals) >= a.target).length

  return (
    <>
      <PageHeader
        title="دستاوردها"
        subtitle={`${num(unlocked)} از ${num(ACHIEVEMENTS.length)} دستاورد باز شده`}
      />
      <QueryBoundary queries={queries} skeleton={<LoadingBlock rows={3} height={120} />}>
        <Stack spacing={3}>
          <Card
            sx={{
              bgcolor: 'primaryContainer',
              color: 'onPrimaryContainer',
              borderColor: 'transparent',
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Stack
                direction="row"
                sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}
              >
                <Typography variant="h3" component="p">
                  سطح {num(lvl.level)}
                </Typography>
                <Typography>{num(xp)} XP</Typography>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={lvl.percent}
                sx={{ my: 1.5, bgcolor: 'background.paper' }}
                aria-label="پیشرفت تا سطح بعد"
              />
              <Typography variant="body2">
                {num(lvl.next - xp)} XP تا سطح بعدی · هر دقیقه مطالعه ۱ XP، هر milestone ۲۵ XP، هر
                مسیر ۱۰ XP
              </Typography>
            </CardContent>
          </Card>
          <Box
            sx={{
              display: 'grid',
              gap: 2,
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
            }}
          >
            {ACHIEVEMENTS.map((a) => {
              const value = a.value(totals)
              const done = value >= a.target
              const Icon = done ? ICONS[a.icon] : LockIcon
              return (
                <Card key={a.id} sx={{ opacity: done ? 1 : 0.85 }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                      <Box
                        sx={{
                          width: 48,
                          height: 48,
                          borderRadius: '50%',
                          display: 'grid',
                          placeItems: 'center',
                          flexShrink: 0,
                          bgcolor: done ? 'primary.main' : 'surfaceContainer',
                          color: done ? 'primary.contrastText' : 'text.secondary',
                        }}
                      >
                        <Icon />
                      </Box>
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                          {a.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {a.description}
                        </Typography>
                      </Box>
                    </Stack>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min(100, (value / a.target) * 100)}
                      sx={{ mt: 2 }}
                      aria-label={a.title}
                    />
                    <Typography variant="caption" color="text.secondary">
                      {num(Math.min(value, a.target))} / {num(a.target)}
                    </Typography>
                  </CardContent>
                </Card>
              )
            })}
          </Box>
        </Stack>
      </QueryBoundary>
    </>
  )
}
