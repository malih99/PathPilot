import { rhf } from '@/lib/rhf'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from '@mui/material'
import type { LearningPath } from '@/types/database'
import { useCreatePath, useUpdatePath } from './api'

const schema = z.object({
  title: z.string().trim().min(3, 'عنوان حداقل ۳ حرف باشد').max(80, 'حداکثر ۸۰ حرف'),
  description: z.string().max(500, 'حداکثر ۵۰۰ حرف'),
  target_date: z.string(),
})
type Values = z.infer<typeof schema>

export function PathDialog({
  open,
  onClose,
  path,
}: {
  open: boolean
  onClose: () => void
  path?: LearningPath
}) {
  const create = useCreatePath()
  const update = useUpdatePath()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { title: '', description: '', target_date: '' },
  })
  useEffect(() => {
    if (open)
      reset({
        title: path?.title ?? '',
        description: path?.description ?? '',
        target_date: path?.target_date ?? '',
      })
  }, [open, path, reset])

  const onSubmit = handleSubmit(async (v) => {
    const payload = {
      title: v.title,
      description: v.description.trim() || null,
      target_date: v.target_date || null,
    }
    if (path) await update.mutateAsync({ id: path.id, ...payload })
    else await create.mutateAsync(payload)
    onClose()
  })

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={(e) => void onSubmit(e)} noValidate>
        <DialogTitle>{path ? 'ویرایش مسیر' : 'مسیر یادگیری جدید'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="عنوان"
              autoFocus
              {...rhf(register('title'))}
              error={!!errors.title}
              helperText={errors.title?.message}
            />
            <TextField
              label="توضیحات"
              multiline
              minRows={3}
              {...rhf(register('description'))}
              error={!!errors.description}
              helperText={errors.description?.message}
            />
            <TextField
              label="تاریخ هدف (اختیاری)"
              type="date"
              {...rhf(register('target_date'))}
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose}>انصراف</Button>
          <Button type="submit" variant="contained" disabled={create.isPending || update.isPending}>
            {path ? 'ذخیره' : 'ساخت مسیر'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
