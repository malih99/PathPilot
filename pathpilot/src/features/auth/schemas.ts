import { z } from 'zod'

const email = z.email('ایمیل معتبر وارد کنید')
const password = z.string().min(8, 'رمز عبور حداقل ۸ کاراکتر باشد')

export const loginSchema = z.object({ email, password: z.string().min(1, 'رمز عبور را وارد کنید') })
export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'نام را وارد کنید'),
    email,
    password,
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { path: ['confirm'], message: 'رمزها یکسان نیستند' })
export const forgotSchema = z.object({ email })
export const resetSchema = z
  .object({ password, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { path: ['confirm'], message: 'رمزها یکسان نیستند' })

export type LoginValues = z.infer<typeof loginSchema>
export type RegisterValues = z.infer<typeof registerSchema>
export type ForgotValues = z.infer<typeof forgotSchema>
export type ResetValues = z.infer<typeof resetSchema>

export function authErrorMessage(message: string): string {
  const m = message.toLowerCase()
  if (m.includes('invalid login')) return 'ایمیل یا رمز عبور اشتباه است'
  if (m.includes('email not confirmed'))
    return 'ایمیل شما هنوز تأیید نشده است؛ صندوق ورودی را بررسی کنید'
  if (m.includes('already registered')) return 'این ایمیل قبلاً ثبت‌نام کرده است'
  if (m.includes('rate limit')) return 'تعداد تلاش‌ها زیاد بود؛ کمی بعد دوباره امتحان کنید'
  if (m.includes('fetch') || m.includes('network'))
    return 'اتصال به سرور برقرار نشد؛ اینترنت یا تنظیمات Supabase را بررسی کنید'
  return message
}
