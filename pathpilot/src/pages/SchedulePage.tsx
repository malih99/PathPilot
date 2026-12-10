import { useMemo } from 'react'
import dayjs from 'dayjs'
import { Link as RouterLink } from 'react-router-dom'
import {
  Card,
  Checkbox,
  Chip,
  Link,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material'
import EventIcon from '@mui/icons-material/EventAvailableOutlined'
import type { Milestone } from '@/types/database'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { QueryBoundary } from '@/components/ui/QueryState'
import { useMilestones, useSetMilestoneStatus } from '@/features/milestones/api'
import { usePaths } from '@/features/paths/api'
import { date, dueLabel } from '@/lib/format'

export default function SchedulePage() {
  const milestones = useMilestones()
  const paths = usePaths()
  const setStatus = useSetMilestoneStatus()
  const titles = useMemo(
    () => new Map((paths.data ?? []).map((p) => [p.id, p.title])),
    [paths.data],
  )

  const groups = useMemo(() => {
    const open = (milestones.data ?? []).filter((m) => m.status !== 'done' && m.due_date)
    const today = dayjs().startOf('day')
    const g: { title: string; items: Milestone[] }[] = [
      { title: 'عقب‌افتاده', items: [] },
      { title: 'امروز', items: [] },
      { title: 'تا ۷ روز آینده', items: [] },
      { title: 'بعدتر', items: [] },
    ]
    for (const m of open) {
      const diff = dayjs(m.due_date).startOf('day').diff(today, 'day')
      g[diff < 0 ? 0 : diff === 0 ? 1 : diff <= 7 ? 2 : 3]!.items.push(m)
    }
    return g.filter((x) => x.items.length)
  }, [milestones.data])

  const undated = (milestones.data ?? []).filter((m) => m.status !== 'done' && !m.due_date).length

  return (
    <>
      <PageHeader title="برنامه" subtitle="milestoneهای باز بر اساس سررسید" />
      <QueryBoundary queries={[milestones, paths]}>
        {groups.length === 0 ? (
          <EmptyState
            icon={<EventIcon />}
            title="سررسید بازی وجود ندارد"
            description="هنگام ساخت milestone یک تاریخ سررسید بگذار تا اینجا ببینی‌اش."
          />
        ) : (
          <Stack spacing={3}>
            {groups.map((g) => (
              <Card key={g.title} sx={{ p: 2.5 }}>
                <Typography
                  variant="h5"
                  color={g.title === 'عقب‌افتاده' ? 'error' : 'text.primary'}
                >
                  {g.title}
                </Typography>
                <List disablePadding>
                  {g.items.map((m) => {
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
                            label={`${date(m.due_date!)} · ${d.text}`}
                          />
                        }
                        sx={{ pe: 22 }}
                      >
                        <Checkbox
                          edge="start"
                          onChange={() => setStatus.mutate({ id: m.id, status: 'done' })}
                          slotProps={{ input: { 'aria-label': `تکمیل ${m.title}` } }}
                        />
                        <ListItemText
                          primary={m.title}
                          secondary={
                            <Link
                              component={RouterLink}
                              to={`/paths/${m.path_id}`}
                              underline="hover"
                            >
                              {titles.get(m.path_id)}
                            </Link>
                          }
                          slotProps={{ secondary: { component: 'div' } }}
                        />
                      </ListItem>
                    )
                  })}
                </List>
              </Card>
            ))}
            {undated > 0 && (
              <Typography color="text.secondary" variant="body2">
                {undated.toLocaleString('fa-IR')} milestone بدون سررسید هم دارید.
              </Typography>
            )}
          </Stack>
        )}
      </QueryBoundary>
    </>
  )
}
