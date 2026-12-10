import { rhf } from '@/lib/rhf'
import { useState } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Alert,
  Button,
  Divider,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  TextField,
} from '@mui/material'
import Visibility from '@mui/icons-material/VisibilityOutlined'
import VisibilityOff from '@mui/icons-material/VisibilityOffOutlined'
import GoogleIcon from '@mui/icons-material/Google'
import { supabase } from '@/lib/supabase'
import { env } from '@/lib/env'
import { toast } from '@/lib/toast'
import { useAuth } from './auth-context'
import { AuthLayout } from './AuthLayout'
import {
  authErrorMessage,
  forgotSchema,
  loginSchema,
  registerSchema,
  resetSchema,
  type ForgotValues,
  type LoginValues,
  type RegisterValues,
  type ResetValues,
} from './schemas'

function PasswordField(props: React.ComponentProps<typeof TextField>) {
  const [show, setShow] = useState(false)
  return (
    <TextField
      {...props}
      type={show ? 'text' : 'password'}
      slotProps={{
        htmlInput: { dir: 'ltr' },
        input: {
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                aria-label={show ? 'پنهان کردن رمز' : 'نمایش رمز'}
                onClick={() => setShow((s) => !s)}
                edge="end"
              >
                {show ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  )
}

const emailInput = { htmlInput: { dir: 'ltr', inputMode: 'email' as const } }

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'
  const [error, setError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) })

  const onSubmit = handleSubmit(async (v) => {
    setError(null)
    const { error } = await supabase.auth.signInWithPassword(v)
    if (error) return setError(authErrorMessage(error.message))
    navigate(from, { replace: true })
  })

  return (
    <AuthLayout title="ورود به PathPilot" subtitle="مسیر یادگیری‌ات را ادامه بده">
      <Stack component="form" spacing={2} onSubmit={(e) => void onSubmit(e)} noValidate>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField
          label="ایمیل"
          autoComplete="email"
          autoFocus
          {...rhf(register('email'))}
          error={!!errors.email}
          helperText={errors.email?.message}
          slotProps={emailInput}
        />
        <PasswordField
          label="رمز عبور"
          autoComplete="current-password"
          {...rhf(register('password'))}
          error={!!errors.password}
          helperText={errors.password?.message}
        />
        <Link
          component={RouterLink}
          to="/forgot-password"
          variant="body2"
          sx={{ alignSelf: 'flex-start' }}
        >
          رمز عبور را فراموش کرده‌ام
        </Link>
        <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
          {isSubmitting ? 'در حال ورود…' : 'ورود'}
        </Button>
        {env.googleAuth && (
          <>
            <Divider>یا</Divider>
            <Button
              variant="outlined"
              size="large"
              startIcon={<GoogleIcon />}
              onClick={() =>
                void supabase.auth.signInWithOAuth({
                  provider: 'google',
                  options: { redirectTo: window.location.origin },
                })
              }
            >
              ورود با گوگل
            </Button>
          </>
        )}
        <Link component={RouterLink} to="/register" variant="body2" sx={{ textAlign: 'center' }}>
          حساب ندارید؟ ثبت‌نام کنید
        </Link>
      </Stack>
    </AuthLayout>
  )
}

export function RegisterPage() {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) })

  const onSubmit = handleSubmit(async (v) => {
    setError(null)
    const { data, error } = await supabase.auth.signUp({
      email: v.email,
      password: v.password,
      options: { data: { full_name: v.name }, emailRedirectTo: window.location.origin },
    })
    if (error) return setError(authErrorMessage(error.message))
    if (data.session) navigate('/', { replace: true })
    else setSent(true)
  })

  if (sent)
    return (
      <AuthLayout title="ایمیل خود را بررسی کنید">
        <Alert severity="success">
          لینک تأیید به ایمیلتان ارسال شد. بعد از تأیید می‌توانید وارد شوید.
        </Alert>
        <Button component={RouterLink} to="/login" variant="contained">
          رفتن به صفحه ورود
        </Button>
      </AuthLayout>
    )

  return (
    <AuthLayout title="ساخت حساب" subtitle="در کمتر از یک دقیقه شروع کن">
      <Stack component="form" spacing={2} onSubmit={(e) => void onSubmit(e)} noValidate>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField
          label="نام"
          autoComplete="name"
          autoFocus
          {...rhf(register('name'))}
          error={!!errors.name}
          helperText={errors.name?.message}
        />
        <TextField
          label="ایمیل"
          autoComplete="email"
          {...rhf(register('email'))}
          error={!!errors.email}
          helperText={errors.email?.message}
          slotProps={emailInput}
        />
        <PasswordField
          label="رمز عبور"
          autoComplete="new-password"
          {...rhf(register('password'))}
          error={!!errors.password}
          helperText={errors.password?.message ?? 'حداقل ۸ کاراکتر'}
        />
        <PasswordField
          label="تکرار رمز عبور"
          autoComplete="new-password"
          {...rhf(register('confirm'))}
          error={!!errors.confirm}
          helperText={errors.confirm?.message}
        />
        <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
          {isSubmitting ? 'در حال ساخت حساب…' : 'ثبت‌نام'}
        </Button>
        <Link component={RouterLink} to="/login" variant="body2" sx={{ textAlign: 'center' }}>
          قبلاً ثبت‌نام کرده‌اید؟ وارد شوید
        </Link>
      </Stack>
    </AuthLayout>
  )
}

export function ForgotPasswordPage() {
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({ resolver: zodResolver(forgotSchema) })

  const onSubmit = handleSubmit(async ({ email }) => {
    setError(null)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    if (error) return setError(authErrorMessage(error.message))
    setSent(true)
  })

  return (
    <AuthLayout title="بازیابی رمز عبور" subtitle="لینک بازنشانی را برایتان ایمیل می‌کنیم">
      {sent ? (
        <Alert severity="success">اگر این ایمیل ثبت شده باشد، لینک بازنشانی ارسال شد.</Alert>
      ) : (
        <Stack component="form" spacing={2} onSubmit={(e) => void onSubmit(e)} noValidate>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="ایمیل"
            autoFocus
            {...rhf(register('email'))}
            error={!!errors.email}
            helperText={errors.email?.message}
            slotProps={emailInput}
          />
          <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
            ارسال لینک
          </Button>
        </Stack>
      )}
      <Link component={RouterLink} to="/login" variant="body2" sx={{ textAlign: 'center' }}>
        بازگشت به ورود
      </Link>
    </AuthLayout>
  )
}

export function ResetPasswordPage() {
  const { user, loading, clearRecovery } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>({ resolver: zodResolver(resetSchema) })

  const onSubmit = handleSubmit(async ({ password }) => {
    const { error } = await supabase.auth.updateUser({ password })
    if (error) return setError(authErrorMessage(error.message))
    clearRecovery()
    toast.success('رمز عبور تغییر کرد')
    navigate('/', { replace: true })
  })

  if (!loading && !user)
    return (
      <AuthLayout title="لینک نامعتبر است">
        <Alert severity="warning">لینک بازنشانی منقضی شده یا نامعتبر است.</Alert>
        <Button component={RouterLink} to="/forgot-password" variant="contained">
          درخواست لینک جدید
        </Button>
      </AuthLayout>
    )

  return (
    <AuthLayout title="رمز عبور جدید">
      <Stack component="form" spacing={2} onSubmit={(e) => void onSubmit(e)} noValidate>
        {error && <Alert severity="error">{error}</Alert>}
        <PasswordField
          label="رمز عبور جدید"
          autoComplete="new-password"
          autoFocus
          {...rhf(register('password'))}
          error={!!errors.password}
          helperText={errors.password?.message}
        />
        <PasswordField
          label="تکرار رمز عبور"
          autoComplete="new-password"
          {...rhf(register('confirm'))}
          error={!!errors.confirm}
          helperText={errors.confirm?.message}
        />
        <Button type="submit" variant="contained" size="large" disabled={isSubmitting || loading}>
          ذخیره
        </Button>
      </Stack>
    </AuthLayout>
  )
}
