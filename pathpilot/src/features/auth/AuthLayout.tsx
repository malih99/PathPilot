import type { ReactNode } from 'react'
import { Box, Card, Stack, Typography } from '@mui/material'
import NavigationIcon from '@mui/icons-material/NavigationRounded'
import { ColorModeToggle } from '@/components/ui/ColorModeToggle'

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: string
  children: ReactNode
}) {
  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'grid',
        placeItems: 'center',
        p: 2,
        bgcolor: 'background.default',
      }}
    >
      <Box sx={{ position: 'fixed', top: 8, insetInlineEnd: 8 }}>
        <ColorModeToggle />
      </Box>
      <Card sx={{ width: '100%', maxWidth: 440, p: { xs: 3, sm: 4 }, borderRadius: 7 }}>
        <Stack spacing={3}>
          <Stack spacing={1.5} sx={{ alignItems: 'center', textAlign: 'center' }}>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: 4,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <NavigationIcon />
            </Box>
            <Typography component="h1" variant="h4">
              {title}
            </Typography>
            {subtitle && <Typography color="text.secondary">{subtitle}</Typography>}
          </Stack>
          {children}
        </Stack>
      </Card>
    </Box>
  )
}
