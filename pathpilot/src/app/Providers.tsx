import type { ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { CssBaseline, ThemeProvider } from '@mui/material'
import { RtlProvider } from '@/theme/rtl'
import { theme } from '@/theme/theme'
import { queryClient } from '@/lib/queryClient'
import { AuthProvider } from '@/features/auth/AuthProvider'
import { ToastHost } from '@/components/ui/ToastHost'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <RtlProvider>
      <ThemeProvider theme={theme} defaultMode="system" disableTransitionOnChange>
        <CssBaseline enableColorScheme />
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            {children}
            <ToastHost />
          </AuthProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </RtlProvider>
  )
}
