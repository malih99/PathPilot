import type { PostgrestError } from '@supabase/supabase-js'

export function unwrap<D>(res: { data: D; error: PostgrestError | null }): NonNullable<D> {
  if (res.error) throw res.error
  if (res.data === null || res.data === undefined) throw new Error('داده‌ای دریافت نشد')
  return res.data as NonNullable<D>
}

export const qk = {
  paths: ['paths'] as const,
  path: (id: string) => ['paths', id] as const,
  milestones: ['milestones'] as const,
  sessions: ['sessions'] as const,
  resources: ['resources'] as const,
  profile: ['profile'] as const,
}
