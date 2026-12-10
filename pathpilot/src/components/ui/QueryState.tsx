import type { ReactNode } from 'react'
import { Alert, Button, Skeleton, Stack } from '@mui/material'
import { errorMessage } from '@/lib/queryClient'

export function LoadingBlock({ rows = 3, height = 96 }: { rows?: number; height?: number }) {
  return (
    <Stack spacing={2} aria-busy="true" aria-label="در حال بارگذاری">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} variant="rounded" height={height} />
      ))}
    </Stack>
  )
}

export function ErrorBlock({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <Alert
      severity="error"
      action={
        onRetry && (
          <Button color="inherit" size="small" onClick={onRetry}>
            تلاش دوباره
          </Button>
        )
      }
    >
      {errorMessage(error)}
    </Alert>
  )
}

interface Q {
  isPending: boolean
  isError: boolean
  error: unknown
  refetch: () => unknown
}

export function QueryBoundary({
  queries,
  children,
  skeleton,
}: {
  queries: Q[]
  children: ReactNode
  skeleton?: ReactNode
}) {
  const failed = queries.find((q) => q.isError)
  if (failed) return <ErrorBlock error={failed.error} onRetry={() => void failed.refetch()} />
  if (queries.some((q) => q.isPending)) return <>{skeleton ?? <LoadingBlock />}</>
  return <>{children}</>
}
