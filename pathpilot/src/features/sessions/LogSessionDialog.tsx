import { rhf } from '@/lib/rhf'
import { useEffect } from 'react'
import dayjs from 'dayjs'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material'
import { usePaths } from '@/features/paths/api'
import { useLogSession } from './api'

const schema = z.object({
  minutes: z.coerce
    .number()
    .int('عدد صحیح وارد کنید')
    .min(1, 'حداقل ۱ دقیقه')
    .max(1440, 'حداکثر ۱۴۴۰ دقیقه'),
  date: z.string().min(1, 'تاریخ را وارد کنید'),
  path_id: z.string(),
  note: z.string().max(500),
})
type In = z.input<typeof schema>
type Out = z.output<typeof schema>

export function LogSessionDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data: paths } = usePaths()
  const log = useLogSession()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<In, unknown, Out>({
    resolver: zodResolver(schema),
    defaultValues: { minutes: 30, date: dayjs().format('YYYY-MM-DD'), path_id: '', note: '' },
  })
  useEffect(() => {
    if (open) reset({ minutes: 30, date: dayjs().format('YYYY-MM-DD'), path_id: '', note: '' })
  }, [open, reset])

  const onSubmit = handleSubmit(async (v) => {
    await log.mutateAsync({
      minutes: v.minutes,
      path_id: v.path_id || null,
      note: v.note.trim() || null,
      started_at: dayjs(v.date).hour(12).toISOString(),
    })
    onClose()
  })

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <form onSubmit={(e) => void onSubmit(e)} noValidate>
        <DialogTitle>ثبت دستی جلسه مطالعه</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="مدت (دقیقه)"
              type="number"
              autoFocus
              {...rhf(register('minutes'))}
              error={!!errors.minutes}
              helperText={errors.minutes?.message}
              slotProps={{ htmlInput: { min: 1, max: 1440 } }}
            />
            <TextField
              label="تاریخ"
              type="date"
              {...rhf(register('date'))}
              error={!!errors.date}
              helperText={errors.date?.message}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField select label="مسیر" defaultValue="" {...rhf(register('path_id'))}>
              <MenuItem value="">بدون مسیر</MenuItem>
              {paths?.map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.title}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="یادداشت"
              multiline
              minRows={2}
              {...rhf(register('note'))}
              error={!!errors.note}
              helperText={errors.note?.message}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose}>انصراف</Button>
          <Button type="submit" variant="contained" disabled={log.isPending}>
            ثبت
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
