import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { qk, unwrap } from '@/lib/api'
import type { Database, Milestone, MilestoneStatus } from '@/types/database'

type NewMilestone = Database['public']['Tables']['milestones']['Insert']

export const useMilestones = () =>
  useQuery({
    queryKey: qk.milestones,
    queryFn: async () =>
      unwrap(
        await supabase
          .from('milestones')
          .select('*')
          .order('due_date', { ascending: true, nullsFirst: false })
          .order('created_at', { ascending: true }),
      ),
  })

export function useCreateMilestone() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: NewMilestone) =>
      unwrap(await supabase.from('milestones').insert(input).select().single()),
    onSuccess: () => void qc.invalidateQueries({ queryKey: qk.milestones }),
  })
}

export function useSetMilestoneStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: MilestoneStatus }) =>
      unwrap(await supabase.from('milestones').update({ status }).eq('id', id).select().single()),
    onMutate: async ({ id, status }) => {
      await qc.cancelQueries({ queryKey: qk.milestones })
      const prev = qc.getQueryData<Milestone[]>(qk.milestones)
      qc.setQueryData<Milestone[]>(qk.milestones, (old) =>
        old?.map((m) => (m.id === id ? { ...m, status } : m)),
      )
      return { prev }
    },
    onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(qk.milestones, ctx.prev),
    onSettled: () => void qc.invalidateQueries({ queryKey: qk.milestones }),
  })
}

export function useDeleteMilestone() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('milestones').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: qk.milestones }),
  })
}
