import { MutationCache, QueryClient } from '@tanstack/react-query'
import { toast } from './toast'

export function errorMessage(e: unknown): string {
  if (e instanceof Error && e.message) return e.message
  if (typeof e === 'object' && e && 'message' in e)
    return String((e as { message: unknown }).message)
  return 'خطای ناشناخته رخ داد'
}

export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false } },
  mutationCache: new MutationCache({ onError: (e) => toast.error(errorMessage(e)) }),
})
