import { useMemo, useState } from 'react'
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom'
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  IconButton,
  LinearProgress,
  Link,
  Stack,
  Typography,
} from '@mui/material'
import ArrowIcon from '@mui/icons-material/ArrowForward'
import EditIcon from '@mui/icons-material/EditOutlined'
import DeleteIcon from '@mui/icons-material/DeleteOutlined'
import OpenIcon from '@mui/icons-material/OpenInNew'
import AddIcon from '@mui/icons-material/Add'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { LoadingBlock, QueryBoundary } from '@/components/ui/QueryState'
import { useDeletePath, usePath } from '@/features/paths/api'
import { PathDialog } from '@/features/paths/PathDialog'
import { useMilestones } from '@/features/milestones/api'
import { MilestoneList } from '@/features/milestones/MilestoneList'
import { useResources } from '@/features/resources/api'
import { KIND_LABEL } from '@/features/resources/constants'
import { ResourceDialog } from '@/features/resources/ResourceDialog'
import { useSessions } from '@/features/sessions/api'
import { date, minutesLabel, num, pct } from '@/lib/format'
import { pathProgress } from '@/lib/stats'

export default function PathDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const path = usePath(id)
  const milestones = useMilestones()
  const resources = useResources()
  const sessions = useSessions()
  const del = useDeletePath()
  const [edit, setEdit] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [addRes, setAddRes] = useState(false)

  const mine = useMemo(
    () => (milestones.data ?? []).filter((m) => m.path_id === id),
    [milestones.data, id],
  )
  const res = useMemo(
    () => (resources.data ?? []).filter((r) => r.path_id === id),
    [resources.data, id],
  )
  const minutes = useMemo(
    () => (sessions.data ?? []).filter((s) => s.path_id === id).reduce((a, s) => a + s.minutes, 0),
    [sessions.data, id],
  )
  const progress = pathProgress(mine)

  return (
    <QueryBoundary
      queries={[path, milestones, resources, sessions]}
      skeleton={<LoadingBlock rows={3} height={140} />}
    >
      {path.data && (
        <Stack spacing={3}>
          <Box>
            <Button component={RouterLink} to="/paths" startIcon={<ArrowIcon />} sx={{ mb: 1 }}>
              همه مسیرها
            </Button>
            <Stack
              direction="row"
              sx={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}
            >
              <Box>
                <Typography component="h1" variant="h3">
                  {path.data.title}
                </Typography>
                {path.data.description && (
                  <Typography color="text.secondary" sx={{ mt: 0.5, whiteSpace: 'pre-wrap' }}>
                    {path.data.description}
                  </Typography>
                )}
                <Stack direction="row" spacing={1} sx={{ mt: 1.5, flexWrap: 'wrap', rowGap: 1 }}>
                  {path.data.target_date && <Chip label={`هدف: ${date(path.data.target_date)}`} />}
                  <Chip label={`زمان مطالعه: ${minutesLabel(minutes)}`} />
                </Stack>
              </Box>
              <Stack direction="row">
                <IconButton aria-label="ویرایش مسیر" onClick={() => setEdit(true)}>
                  <EditIcon />
                </IconButton>
                <IconButton aria-label="حذف مسیر" onClick={() => setConfirm(true)}>
                  <DeleteIcon />
                </IconButton>
              </Stack>
            </Stack>
          </Box>

          <Card>
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="h6">پیشرفت</Typography>
                <Typography sx={{ fontWeight: 700 }}>
                  {pct(progress.percent)} · {num(progress.done)} از {num(progress.total)}
                </Typography>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={progress.percent}
                aria-label="پیشرفت مسیر"
              />
            </CardContent>
          </Card>

          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" sx={{ mb: 2 }}>
                Milestoneها
              </Typography>
              <MilestoneList pathId={path.data.id} milestones={mine} />
            </CardContent>
          </Card>

          <Card>
            <CardContent sx={{ p: 3 }}>
              <Stack
                direction="row"
                sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1 }}
              >
                <Typography variant="h5">منابع این مسیر</Typography>
                <Button startIcon={<AddIcon />} onClick={() => setAddRes(true)}>
                  منبع جدید
                </Button>
              </Stack>
              {res.length === 0 ? (
                <EmptyState
                  icon={<OpenIcon />}
                  title="منبعی اضافه نشده"
                  description="لینک مقاله، ویدیو یا دوره‌ی این مسیر را اینجا نگه دار."
                />
              ) : (
                <Stack spacing={1}>
                  {res.map((r) => (
                    <Stack key={r.id} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                      <Chip size="small" label={KIND_LABEL[r.kind]} />
                      <Link
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{ textDecoration: r.done ? 'line-through' : 'none' }}
                      >
                        {r.title}
                      </Link>
                    </Stack>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>

          <PathDialog open={edit} onClose={() => setEdit(false)} path={path.data} />
          <ResourceDialog
            open={addRes}
            onClose={() => setAddRes(false)}
            defaultPathId={path.data.id}
          />
          <ConfirmDialog
            open={confirm}
            title="حذف مسیر؟"
            message="مسیر و همه‌ی milestoneهایش حذف می‌شود. این کار برگشت‌پذیر نیست."
            loading={del.isPending}
            onClose={() => setConfirm(false)}
            onConfirm={() =>
              del.mutate(path.data.id, { onSuccess: () => navigate('/paths', { replace: true }) })
            }
          />
        </Stack>
      )}
    </QueryBoundary>
  )
}
