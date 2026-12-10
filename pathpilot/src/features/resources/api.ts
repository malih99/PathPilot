import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { qk, unwrap } from '@/lib/api'
import { toast } from '@/lib/toast'
import type { Database, Resource } from '@/types/database'

type NewResource = Database['public']['Tables']['resources']['Insert']

export const useResources = () =>
  useQuery({
    queryKey: qk.resources,
    queryFn: async () =>
      unwrap(
        await supabase.from('resources').select('*').order('created_at', { ascending: false }),
      ),
  })

export function useCreateResource() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: NewResource) =>
      unwrap(await supabase.from('resources').insert(input).select().single()),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: qk.resources })
      toast.success('منبع اضافه شد')
    },
  })
}

export function useToggleResource() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, done }: { id: string; done: boolean }) =>
      unwrap(await supabase.from('resources').update({ done }).eq('id', id).select().single()),
    onMutate: async ({ id, done }) => {
      await qc.cancelQueries({ queryKey: qk.resources })
      const prev = qc.getQueryData<Resource[]>(qk.resources)
      qc.setQueryData<Resource[]>(qk.resources, (old) =>
        old?.map((r) => (r.id === id ? { ...r, done } : r)),
      )
      return { prev }
    },
    onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(qk.resources, ctx.prev),
    onSettled: () => void qc.invalidateQueries({ queryKey: qk.resources }),
  })
}

export function useDeleteResource() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('resources').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: qk.resources }),
  })
}
