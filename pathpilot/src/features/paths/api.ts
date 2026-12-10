import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { qk, unwrap } from '@/lib/api'
import { toast } from '@/lib/toast'
import type { Database, LearningPath } from '@/types/database'

type NewPath = Database['public']['Tables']['learning_paths']['Insert']

export const usePaths = () =>
  useQuery({
    queryKey: qk.paths,
    queryFn: async () =>
      unwrap(
        await supabase.from('learning_paths').select('*').order('created_at', { ascending: false }),
      ),
  })

export const usePath = (id: string | undefined) =>
  useQuery({
    queryKey: qk.path(id ?? ''),
    enabled: !!id,
    queryFn: async () =>
      unwrap(await supabase.from('learning_paths').select('*').eq('id', id!).single()),
  })

export function useCreatePath() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: NewPath) =>
      unwrap(await supabase.from('learning_paths').insert(input).select().single()),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: qk.paths })
      toast.success('مسیر جدید ساخته شد')
    },
  })
}

export function useUpdatePath() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...patch }: { id: string } & Partial<NewPath>) =>
      unwrap(await supabase.from('learning_paths').update(patch).eq('id', id).select().single()),
    onMutate: async ({ id, ...patch }) => {
      await qc.cancelQueries({ queryKey: qk.paths })
      const prev = qc.getQueryData<LearningPath[]>(qk.paths)
      qc.setQueryData<LearningPath[]>(qk.paths, (old) =>
        old?.map((p) => (p.id === id ? ({ ...p, ...patch } as LearningPath) : p)),
      )
      return { prev }
    },
    onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(qk.paths, ctx.prev),
    onSettled: () => void qc.invalidateQueries({ queryKey: qk.paths }),
  })
}

export function useDeletePath() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('learning_paths').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      void qc.invalidateQueries()
      toast.success('مسیر حذف شد')
    },
  })
}
