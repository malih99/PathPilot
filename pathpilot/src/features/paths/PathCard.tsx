import { Link as RouterLink } from 'react-router-dom'
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  IconButton,
  LinearProgress,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import StarIcon from '@mui/icons-material/Star'
import StarBorderIcon from '@mui/icons-material/StarBorder'
import DeleteIcon from '@mui/icons-material/DeleteOutlined'
import EventIcon from '@mui/icons-material/EventOutlined'
import type { LearningPath } from '@/types/database'
import { date, num, pct } from '@/lib/format'
import { useUpdatePath } from './api'

export function PathCard({
  path,
  progress,
  onDelete,
}: {
  path: LearningPath
  progress: { done: number; total: number; percent: number }
  onDelete: (p: LearningPath) => void
}) {
  const update = useUpdatePath()
  return (
    <Card sx={{ position: 'relative', height: '100%' }}>
      <CardActionArea component={RouterLink} to={`/paths/${path.id}`} sx={{ height: '100%' }}>
        <CardContent sx={{ p: 2.5, pb: 6 }}>
          <Typography variant="h5" noWrap sx={{ pe: 10, mb: 0.5 }}>
            {path.title}
          </Typography>
          <Typography
            color="text.secondary"
            variant="body2"
            sx={{
              minHeight: 44,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {path.description || 'بدون توضیحات'}
          </Typography>
          <Stack direction="row" sx={{ justifyContent: 'space-between', mt: 2, mb: 0.75 }}>
            <Typography variant="caption" color="text.secondary">
              {num(progress.done)} از {num(progress.total)} milestone
            </Typography>
            <Typography variant="caption" sx={{ fontWeight: 700 }}>
              {pct(progress.percent)}
            </Typography>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={progress.percent}
            aria-label={`پیشرفت ${path.title}`}
          />
          {path.target_date && (
            <Chip
              size="small"
              icon={<EventIcon />}
              label={`هدف: ${date(path.target_date)}`}
              sx={{ mt: 1.5 }}
            />
          )}
        </CardContent>
      </CardActionArea>
      <Box sx={{ position: 'absolute', top: 8, insetInlineEnd: 8, display: 'flex' }}>
        <Tooltip title={path.starred ? 'حذف از ستاره‌دارها' : 'ستاره‌دار کردن'}>
          <IconButton
            aria-pressed={path.starred}
            aria-label="ستاره"
            onClick={() => update.mutate({ id: path.id, starred: !path.starred })}
          >
            {path.starred ? <StarIcon color="warning" /> : <StarBorderIcon />}
          </IconButton>
        </Tooltip>
      </Box>
      <Tooltip title="حذف مسیر">
        <IconButton
          aria-label={`حذف ${path.title}`}
          onClick={() => onDelete(path)}
          sx={{ position: 'absolute', bottom: 8, insetInlineEnd: 8 }}
        >
          <DeleteIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </Card>
  )
}
