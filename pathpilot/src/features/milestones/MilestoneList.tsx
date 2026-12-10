import { useState } from 'react'
import {
  Box,
  Button,
  Checkbox,
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import DeleteIcon from '@mui/icons-material/DeleteOutlined'
import PlayIcon from '@mui/icons-material/PlayCircleOutlined'
import PlayFilledIcon from '@mui/icons-material/PlayCircle'
import type { Milestone } from '@/types/database'
import { dueLabel } from '@/lib/format'
import { useCreateMilestone, useDeleteMilestone, useSetMilestoneStatus } from './api'

export function MilestoneList({ pathId, milestones }: { pathId: string; milestones: Milestone[] }) {
  const create = useCreateMilestone()
  const setStatus = useSetMilestoneStatus()
  const del = useDeleteMilestone()
  const [title, setTitle] = useState('')
  const [due, setDue] = useState('')

  const add = () => {
    const t = title.trim()
    if (!t) return
    create.mutate(
      { path_id: pathId, title: t, due_date: due || null },
      {
        onSuccess: () => {
          setTitle('')
          setDue('')
        },
      },
    )
  }

  return (
    <Box>
      <Stack
        component="form"
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        onSubmit={(e) => {
          e.preventDefault()
          add()
        }}
        sx={{ mb: 2 }}
      >
        <TextField
          fullWidth
          size="small"
          label="milestone جدید"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <TextField
          size="small"
          type="date"
          label="سررسید"
          value={due}
          onChange={(e) => setDue(e.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
          sx={{ minWidth: 170 }}
        />
        <Button type="submit" variant="contained" disabled={!title.trim() || create.isPending}>
          افزودن
        </Button>
      </Stack>
      {milestones.length === 0 ? (
        <Typography color="text.secondary" sx={{ py: 2 }}>
          هنوز milestone‌ای نیست. مسیر را به قدم‌های کوچک تقسیم کن.
        </Typography>
      ) : (
        <List disablePadding>
          {milestones.map((m) => {
            const done = m.status === 'done'
            const doing = m.status === 'in_progress'
            const due = m.due_date && !done ? dueLabel(m.due_date) : null
            return (
              <ListItem
                key={m.id}
                disableGutters
                divider
                secondaryAction={
                  <Stack direction="row">
                    {!done && (
                      <Tooltip title={doing ? 'برگرداندن به انجام‌نشده' : 'در حال انجام'}>
                        <IconButton
                          aria-label="تغییر وضعیت به در حال انجام"
                          onClick={() =>
                            setStatus.mutate({ id: m.id, status: doing ? 'todo' : 'in_progress' })
                          }
                        >
                          {doing ? <PlayFilledIcon color="primary" /> : <PlayIcon />}
                        </IconButton>
                      </Tooltip>
                    )}
                    <IconButton aria-label={`حذف ${m.title}`} onClick={() => del.mutate(m.id)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                }
                sx={{ pe: 12 }}
              >
                <Checkbox
                  edge="start"
                  checked={done}
                  onChange={() => setStatus.mutate({ id: m.id, status: done ? 'todo' : 'done' })}
                  slotProps={{ input: { 'aria-label': `تکمیل ${m.title}` } }}
                />
                <ListItemText
                  primary={m.title}
                  secondary={
                    <Stack component="span" direction="row" spacing={1} sx={{ mt: 0.5 }}>
                      {doing && <Chip size="small" color="primary" label="در حال انجام" />}
                      {due && (
                        <Chip
                          size="small"
                          color={due.overdue ? 'error' : 'default'}
                          label={due.text}
                        />
                      )}
                    </Stack>
                  }
                  slotProps={{
                    primary: {
                      sx: {
                        textDecoration: done ? 'line-through' : 'none',
                        color: done ? 'text.secondary' : 'text.primary',
                      },
                    },
                    secondary: { component: 'div' },
                  }}
                />
              </ListItem>
            )
          })}
        </List>
      )}
    </Box>
  )
}
