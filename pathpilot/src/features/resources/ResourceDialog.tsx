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
  MenuItem,
  Stack,
  TextField,
} from '@mui/material'
import type { ResourceKind } from '@/types/database'
import { usePaths } from '@/features/paths/api'
import { useCreateResource } from './api'
import { KIND_LABEL } from './constants'

const schema = z.object({
  title: z.string().trim().min(2, 'عنوان را وارد کنید').max(120),
  url: z.url({ protocol: /^https?$/, error: 'آدرس معتبر (http/https) وارد کنید' }),
  kind: z.enum(['article', 'video', 'book', 'course', 'other']),
  path_id: z.string(),
})
type Values = z.infer<typeof schema>

export function ResourceDialog({
  open,
  onClose,
  defaultPathId,
}: {
  open: boolean
  onClose: () => void
  defaultPathId?: string
}) {
  const { data: paths } = usePaths()
  const create = useCreateResource()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { title: '', url: '', kind: 'article', path_id: defaultPathId ?? '' },
  })
  useEffect(() => {
    if (open) reset({ title: '', url: '', kind: 'article', path_id: defaultPathId ?? '' })
  }, [open, defaultPathId, reset])

  const onSubmit = handleSubmit(async (v) => {
    await create.mutateAsync({
      title: v.title,
      url: v.url,
      kind: v.kind,
      path_id: v.path_id || null,
    })
    onClose()
  })

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={(e) => void onSubmit(e)} noValidate>
        <DialogTitle>منبع جدید</DialogTitle>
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
              label="آدرس (URL)"
              {...rhf(register('url'))}
              error={!!errors.url}
              helperText={errors.url?.message}
              slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'url' } }}
            />
            <TextField select label="نوع" defaultValue="article" {...rhf(register('kind'))}>
              {(Object.keys(KIND_LABEL) as ResourceKind[]).map((k) => (
                <MenuItem key={k} value={k}>
                  {KIND_LABEL[k]}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="مسیر"
              defaultValue={defaultPathId ?? ''}
              {...rhf(register('path_id'))}
            >
              <MenuItem value="">بدون مسیر</MenuItem>
              {paths?.map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.title}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose}>انصراف</Button>
          <Button type="submit" variant="contained" disabled={create.isPending}>
            افزودن
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
