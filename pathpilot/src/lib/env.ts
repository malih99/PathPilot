import { z } from 'zod'

const schema = z.object({
  VITE_SUPABASE_URL: z.url(),
  VITE_SUPABASE_ANON_KEY: z.string().min(20),
  VITE_ENABLE_GOOGLE_AUTH: z.enum(['true', 'false']).optional(),
})

const parsed = schema.safeParse(import.meta.env)

export const envOk = parsed.success
export const envIssues = parsed.success ? [] : parsed.error.issues.map((i) => i.path.join('.'))
export const env = {
  supabaseUrl: parsed.success ? parsed.data.VITE_SUPABASE_URL : 'http://localhost:54321',
  supabaseKey: parsed.success ? parsed.data.VITE_SUPABASE_ANON_KEY : 'invalid-key-placeholder',
  googleAuth: parsed.success && parsed.data.VITE_ENABLE_GOOGLE_AUTH === 'true',
}
