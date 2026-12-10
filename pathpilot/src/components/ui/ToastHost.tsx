import { Alert, Snackbar } from '@mui/material'
import { useToastStore } from '@/lib/toast'

export function ToastHost() {
  const current = useToastStore((s) => s.current)
  const hide = useToastStore((s) => s.hide)
  return (
    <Snackbar
      key={current?.id}
      open={!!current}
      autoHideDuration={4000}
      onClose={(_, reason) => reason !== 'clickaway' && hide()}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      sx={{ bottom: { xs: 88, md: 24 } }}
    >
      {current ? (
        <Alert severity={current.severity} variant="filled" onClose={hide} sx={{ width: '100%' }}>
          {current.message}
        </Alert>
      ) : undefined}
    </Snackbar>
  )
}
