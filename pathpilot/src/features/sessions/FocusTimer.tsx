import { useCallback, useEffect, useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  MenuItem,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import PlayIcon from '@mui/icons-material/PlayArrowRounded'
import StopIcon from '@mui/icons-material/StopRounded'
import { clock, num } from '@/lib/format'
import { toast } from '@/lib/toast'
import { usePaths } from '@/features/paths/api'
import { useLogSession } from './api'
import { useTimerStore } from './timer-store'

const DURATIONS = [15, 25, 45, 60]

export function FocusTimer() {
  const { active, durationMin, pathId, setDuration, setPath, start, clear } = useTimerStore()
  const { data: paths } = usePaths()
  const log = useLogSession()
  const [now, setNow] = useState(() => Date.now())

  const remaining = active
    ? Math.max(0, (active.startedAt + active.durationMin * 60_000 - now) / 1000)
    : durationMin * 60
  const total = (active?.durationMin ?? durationMin) * 60
  const progress = active ? ((total - remaining) / total) * 100 : 0

  const finish = useCallback(
    (minutes: number) => {
      const a = useTimerStore.getState().active
      if (!a) return
      clear()
      if (minutes >= 1)
        log.mutate({ minutes, path_id: a.pathId, started_at: new Date(a.startedAt).toISOString() })
      else toast.info('جلسه کمتر از یک دقیقه بود و ثبت نشد')
    },
    [clear, log],
  )

  useEffect(() => {
    if (!active) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [active])

  useEffect(() => {
    if (active && remaining <= 0) finish(active.durationMin)
  }, [active, remaining, finish])

  useEffect(() => {
    document.title = active ? `${clock(remaining)} · PathPilot` : 'PathPilot'
    return () => {
      document.title = 'PathPilot'
    }
  }, [active, remaining])

  const stopEarly = () => {
    if (!active) return
    finish(Math.floor((Date.now() - active.startedAt) / 60_000))
  }

  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Stack spacing={2.5} sx={{ alignItems: 'center' }}>
          <Typography variant="h5">تایمر تمرکز</Typography>
          <Box
            role="timer"
            aria-live="off"
            sx={{
              width: 200,
              height: 200,
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              background: (t) =>
                `conic-gradient(${(t.vars ?? t).palette.primary.main} ${progress}%, ${(t.vars ?? t).palette.surfaceContainer} 0)`,
            }}
          >
            <Box
              sx={{
                width: 172,
                height: 172,
                borderRadius: '50%',
                bgcolor: 'background.paper',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <Typography
                dir="ltr"
                sx={{ fontSize: 44, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}
              >
                {clock(remaining)}
              </Typography>
            </Box>
          </Box>
          {!active && (
            <>
              <ToggleButtonGroup
                exclusive
                size="small"
                value={durationMin}
                onChange={(_, v: number | null) => v && setDuration(v)}
                aria-label="مدت جلسه"
              >
                {DURATIONS.map((d) => (
                  <ToggleButton key={d} value={d} sx={{ px: 2, borderRadius: 999 }}>
                    {num(d)} دقیقه
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
              <TextField
                select
                fullWidth
                size="small"
                label="مسیر (اختیاری)"
                value={pathId ?? ''}
                onChange={(e) => setPath(e.target.value || null)}
              >
                <MenuItem value="">بدون مسیر</MenuItem>
                {paths?.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.title}
                  </MenuItem>
                ))}
              </TextField>
            </>
          )}
          {active ? (
            <Button
              variant="outlined"
              color="error"
              size="large"
              startIcon={<StopIcon />}
              onClick={stopEarly}
            >
              پایان و ثبت
            </Button>
          ) : (
            <Button variant="contained" size="large" startIcon={<PlayIcon />} onClick={start}>
              شروع
            </Button>
          )}
        </Stack>
      </CardContent>
    </Card>
  )
}
