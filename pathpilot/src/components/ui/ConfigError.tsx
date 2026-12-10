import { Container, Paper, Stack, Typography } from '@mui/material'
import { envIssues } from '@/lib/env'

export function ConfigError() {
  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Paper variant="outlined" sx={{ p: 4, borderRadius: 5 }}>
        <Stack spacing={2}>
          <Typography variant="h4" component="h1">
            تنظیمات Supabase کامل نیست
          </Typography>
          <Typography color="text.secondary">
            فایل <code>.env</code> را از روی <code>.env.example</code> بسازید و مقدارهای زیر را پر
            کنید، سپس سرور را دوباره اجرا کنید:
          </Typography>
          <Typography
            component="pre"
            dir="ltr"
            sx={{ m: 0, p: 2, borderRadius: 3, bgcolor: 'surfaceContainer', overflow: 'auto' }}
          >
            {envIssues.join('\n')}
          </Typography>
        </Stack>
      </Paper>
    </Container>
  )
}
