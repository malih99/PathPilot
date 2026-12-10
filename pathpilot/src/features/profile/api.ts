import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { qk, unwrap } from '@/lib/api'
import { toast } from '@/lib/toast'
import { useAuth } from '@/features/auth/auth-context'

export function useProfile() {
  const { user } = useAuth()
  return useQuery({
    queryKey: qk.profile,
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user!.id)
        .maybeSingle()
      if (error) throw error
      return data ?? { id: user!.id, display_name: null, daily_goal_minutes: 60, created_at: '' }
    },
  })
}

export function useUpdateProfile() {
  const qc = useQueryClient()
  const { user } = useAuth()
  return useMutation({
    mutationFn: async (patch: { display_name?: string | null; daily_goal_minutes?: number }) =>
      unwrap(
        await supabase
          .from('profiles')
          .upsert({ id: user!.id, ...patch })
          .select()
          .single(),
      ),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: qk.profile })
      toast.success('تنظیمات ذخیره شد')
    },
  })
}
