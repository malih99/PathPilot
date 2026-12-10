import dayjs from 'dayjs'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { qk, unwrap } from '@/lib/api'
import { toast } from '@/lib/toast'
import type { Database } from '@/types/database'

type NewSession = Database['public']['Tables']['study_sessions']['Insert']

/** Personal-scale data: last 400 days is plenty for streaks, reports and achievements. */
export const useSessions = () =>
  useQuery({
    queryKey: qk.sessions,
    queryFn: async () =>
      unwrap(
        await supabase
          .from('study_sessions')
          .select('*')
          .gte('started_at', dayjs().subtract(400, 'day').toISOString())
          .order('started_at', { ascending: false }),
      ),
  })

export function useLogSession() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: NewSession) =>
      unwrap(await supabase.from('study_sessions').insert(input).select().single()),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: qk.sessions })
      toast.success('جلسه‌ی مطالعه ثبت شد')
    },
  })
}

export function useDeleteSession() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('study_sessions').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: qk.sessions }),
  })
}
