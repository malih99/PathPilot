import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { Button, Stack, Typography } from '@mui/material'

export function RouteError() {
  const error = useRouteError()
  const notFound = isRouteErrorResponse(error) && error.status === 404
  return (
    <Stack
      spacing={2}
      sx={{
        minHeight: '60vh',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        p: 3,
      }}
      role="alert"
    >
      <Typography variant="h2">{notFound ? '۴۰۴' : 'مشکلی پیش آمد'}</Typography>
      <Typography color="text.secondary">
        {notFound
          ? 'صفحه‌ای که دنبالش بودید پیدا نشد.'
          : 'یک خطای پیش‌بینی‌نشده رخ داد. صفحه را دوباره بارگذاری کنید.'}
      </Typography>
      <Button variant="contained" href="/">
        بازگشت به خانه
      </Button>
    </Stack>
  )
}
