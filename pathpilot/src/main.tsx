import '@fontsource-variable/vazirmatn'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { Providers } from '@/app/Providers'
import { router } from '@/app/router'
import { ConfigError } from '@/components/ui/ConfigError'
import { envOk } from '@/lib/env'
import { RtlProvider } from '@/theme/rtl'
import { ThemeProvider, CssBaseline } from '@mui/material'
import { theme } from '@/theme/theme'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {envOk ? (
      <Providers>
        <RouterProvider router={router} />
      </Providers>
    ) : (
      <RtlProvider>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <ConfigError />
        </ThemeProvider>
      </RtlProvider>
    )}
  </StrictMode>,
)
