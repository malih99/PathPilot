import { rhf } from '@/lib/rhf'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Button,
  Card,
  CardContent,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useColorScheme,
} from '@mui/material'
import { PageHeader } from '@/components/ui/PageHeader'
import { LoadingBlock, QueryBoundary } from '@/components/ui/QueryState'
import { useAuth } from '@/features/auth/auth-context'
import { useProfile, useUpdateProfile } from '@/features/profile/api'
import { supabase } from '@/lib/supabase'
import { toast } from '@/lib/toast'

const schema = z.object({
  display_name: z.string().trim().max(50, 'حداکثر ۵۰ حرف'),
  daily_goal_minutes: z.coerce
    .number()
    .int('عدد صحیح وارد کنید')
    .min(5, 'حداقل ۵ دقیقه')
    .max(1440, 'حداکثر ۱۴۴۰ دقیقه'),
})
type In = z.input<typeof schema>
type Out = z.output<typeof schema>

async function exportData() {
  const tables = [
    'learning_paths',
    'milestones',
    'study_sessions',
    'resources',
    'profiles',
  ] as const
  const out: Record<string, unknown> = { exported_at: new Date().toISOString() }
  for (const t of tables) {
    const { data, error } = await supabase.from(t).select('*')
    if (error) throw error
    out[t] = data
  }
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = `pathpilot-export-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export default function SettingsPage() {
  const { user } = useAuth()
  const profile = useProfile()
  const update = useUpdateProfile()
  const { mode, setMode } = useColorScheme()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<In, unknown, Out>({
    resolver: zodResolver(schema),
    defaultValues: { display_name: '', daily_goal_minutes: 60 },
  })
  useEffect(() => {
    if (profile.data)
      reset({
        display_name: profile.data.display_name ?? '',
        daily_goal_minutes: profile.data.daily_goal_minutes,
      })
  }, [profile.data, reset])

  return (
    <>
      <PageHeader title="تنظیمات" />
      <QueryBoundary queries={[profile]} skeleton={<LoadingBlock rows={2} height={180} />}>
        <Stack spacing={3} sx={{ maxWidth: 640 }}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" sx={{ mb: 2 }}>
                پروفایل
              </Typography>
              <Stack
                component="form"
                spacing={2}
                noValidate
                onSubmit={(e) =>
                  void handleSubmit((v) =>
                    update.mutateAsync({
                      display_name: v.display_name || null,
                      daily_goal_minutes: v.daily_goal_minutes,
                    }),
                  )(e)
                }
              >
                <TextField
                  label="ایمیل"
                  value={user?.email ?? ''}
                  disabled
                  slotProps={{ htmlInput: { dir: 'ltr' } }}
                />
                <TextField
                  label="نام نمایشی"
                  {...rhf(register('display_name'))}
                  error={!!errors.display_name}
                  helperText={errors.display_name?.message}
                />
                <TextField
                  label="هدف مطالعه‌ی روزانه (دقیقه)"
                  type="number"
                  {...rhf(register('daily_goal_minutes'))}
                  error={!!errors.daily_goal_minutes}
                  helperText={errors.daily_goal_minutes?.message}
                />
                <Button
                  type="submit"
                  variant="contained"
                  disabled={!isDirty || update.isPending}
                  sx={{ alignSelf: 'flex-start' }}
                >
                  ذخیره
                </Button>
              </Stack>
            </CardContent>
          </Card>

          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" sx={{ mb: 2 }}>
                ظاهر
              </Typography>
              <ToggleButtonGroup
                exclusive
                value={mode ?? 'system'}
                onChange={(_, v: 'light' | 'dark' | 'system' | null) => v && setMode(v)}
                aria-label="تم"
              >
                <ToggleButton value="system" sx={{ px: 3 }}>
                  خودکار
                </ToggleButton>
                <ToggleButton value="light" sx={{ px: 3 }}>
                  روشن
                </ToggleButton>
                <ToggleButton value="dark" sx={{ px: 3 }}>
                  تیره
                </ToggleButton>
              </ToggleButtonGroup>
            </CardContent>
          </Card>

          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" sx={{ mb: 1 }}>
                داده‌ها
              </Typography>
              <Typography color="text.secondary" sx={{ mb: 2 }}>
                از همه‌ی مسیرها، milestoneها، جلسه‌ها و منابع‌ات یک فایل JSON پشتیبان بگیر.
              </Typography>
              <Button
                variant="outlined"
                onClick={() => void exportData().catch(() => toast.error('خروجی گرفتن ناموفق بود'))}
              >
                دانلود پشتیبان (JSON)
              </Button>
            </CardContent>
          </Card>
        </Stack>
      </QueryBoundary>
    </>
  )
}
