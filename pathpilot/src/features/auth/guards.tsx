import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Box, CircularProgress } from '@mui/material'
import { useAuth } from './auth-context'

function Splash() {
  return (
    <Box sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center' }}>
      <CircularProgress aria-label="در حال بارگذاری" />
    </Box>
  )
}

export function RequireAuth() {
  const { user, loading, recovery } = useAuth()
  const location = useLocation()
  if (loading) return <Splash />
  if (recovery) return <Navigate to="/reset-password" replace />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}

export function PublicOnly() {
  const { user, loading, recovery } = useAuth()
  if (loading) return <Splash />
  if (user && !recovery) return <Navigate to="/" replace />
  return <Outlet />
}
