import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Avatar,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Divider,
  IconButton,
  ListItemIcon,
  ListItemButton,
  ListItemText,
  Menu,
  MenuItem,
  Paper,
  Stack,
  Typography,
  useMediaQuery,
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import DashboardIcon from '@mui/icons-material/SpaceDashboardOutlined'
import RouteIcon from '@mui/icons-material/AltRouteOutlined'
import EventIcon from '@mui/icons-material/EventNoteOutlined'
import LibraryIcon from '@mui/icons-material/LibraryBooksOutlined'
import ChartIcon from '@mui/icons-material/InsightsOutlined'
import TrophyIcon from '@mui/icons-material/EmojiEventsOutlined'
import SettingsIcon from '@mui/icons-material/SettingsOutlined'
import LogoutIcon from '@mui/icons-material/LogoutOutlined'
import NavigationIcon from '@mui/icons-material/NavigationRounded'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/features/auth/auth-context'
import { useProfile } from '@/features/profile/api'
import { ColorModeToggle } from '@/components/ui/ColorModeToggle'

const NAV = [
  { to: '/', label: 'داشبورد', icon: <DashboardIcon />, end: true },
  { to: '/paths', label: 'مسیرها', icon: <RouteIcon /> },
  { to: '/schedule', label: 'برنامه', icon: <EventIcon /> },
  { to: '/resources', label: 'منابع', icon: <LibraryIcon /> },
  { to: '/reports', label: 'گزارش‌ها', icon: <ChartIcon /> },
  { to: '/achievements', label: 'دستاوردها', icon: <TrophyIcon /> },
  { to: '/settings', label: 'تنظیمات', icon: <SettingsIcon /> },
] as const

const RAIL_WIDTH = 280

function Brand() {
  return (
    <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', px: 2, py: 2.5 }}>
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: 3,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <NavigationIcon fontSize="small" />
      </Box>
      <Typography variant="h5" component="span">
        PathPilot
      </Typography>
    </Stack>
  )
}

export function AppShell() {
  const theme = useTheme()
  const desktop = useMediaQuery(theme.breakpoints.up('md'))
  const { user } = useAuth()
  const { data: profile } = useProfile()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  const name = profile?.display_name || user?.email?.split('@')[0] || 'کاربر'
  const signOut = async () => {
    setAnchor(null)
    await supabase.auth.signOut()
    navigate('/login')
  }
  const bottomItems = NAV.slice(0, 5)
  const bottomValue =
    bottomItems.find((i) => (i.to === '/' ? pathname === '/' : pathname.startsWith(i.to)))?.to ??
    false

  const avatar = (
    <IconButton
      onClick={(e) => setAnchor(e.currentTarget)}
      aria-label="منوی حساب کاربری"
      aria-haspopup="menu"
    >
      <Avatar
        sx={{
          width: 36,
          height: 36,
          bgcolor: 'primaryContainer',
          color: 'onPrimaryContainer',
          fontWeight: 700,
        }}
      >
        {name.slice(0, 1).toUpperCase()}
      </Avatar>
    </IconButton>
  )

  return (
    <Box sx={{ minHeight: '100dvh', bgcolor: 'background.default' }}>
      <Box
        component="a"
        href="#main"
        sx={{
          position: 'absolute',
          insetInlineStart: 8,
          top: -48,
          zIndex: 2000,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          px: 2,
          py: 1,
          borderRadius: 2,
          '&:focus': { top: 8 },
        }}
      >
        پرش به محتوای اصلی
      </Box>

      {desktop && (
        <Box
          component="nav"
          aria-label="ناوبری اصلی"
          sx={{
            position: 'fixed',
            insetBlock: 0,
            insetInlineStart: 0,
            width: RAIL_WIDTH,
            p: 1.5,
            display: 'flex',
            flexDirection: 'column',
            borderInlineEnd: 1,
            borderColor: 'outlineVariant',
            bgcolor: 'background.paper',
          }}
        >
          <Brand />
          <Stack component="ul" spacing={0.5} sx={{ listStyle: 'none', m: 0, p: 0, flex: 1 }}>
            {NAV.map((item) => (
              <li key={item.to}>
                <ListItemButton
                  component={NavLink}
                  to={item.to}
                  end={'end' in item ? item.end : false}
                  sx={{
                    minHeight: 52,
                    '&.active': {
                      bgcolor: 'primaryContainer',
                      color: 'onPrimaryContainer',
                      fontWeight: 700,
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>{item.icon}</ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    slotProps={{ primary: { sx: { fontWeight: 'inherit' } } }}
                  />
                </ListItemButton>
              </li>
            ))}
          </Stack>
          <Divider sx={{ my: 1 }} />
          <Stack
            direction="row"
            sx={{ alignItems: 'center', justifyContent: 'space-between', px: 1 }}
          >
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', minWidth: 0 }}>
              {avatar}
              <Typography noWrap variant="subtitle2">
                {name}
              </Typography>
            </Stack>
            <ColorModeToggle />
          </Stack>
        </Box>
      )}

      {!desktop && (
        <Paper
          square
          elevation={0}
          component="header"
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 1100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 1,
            borderBottom: 1,
            borderColor: 'outlineVariant',
          }}
        >
          <Brand />
          <Stack direction="row" sx={{ alignItems: 'center' }}>
            <ColorModeToggle />
            {avatar}
          </Stack>
        </Paper>
      )}

      <Box
        component="main"
        id="main"
        tabIndex={-1}
        sx={{
          marginInlineStart: desktop ? `${RAIL_WIDTH}px` : 0,
          px: { xs: 2, md: 5 },
          py: { xs: 2.5, md: 4 },
          pb: { xs: 12, md: 6 },
          maxWidth: 1280,
          outline: 'none',
        }}
      >
        <Outlet />
      </Box>

      {!desktop && (
        <Paper
          square
          elevation={0}
          sx={{
            position: 'fixed',
            insetInline: 0,
            bottom: 0,
            zIndex: 1100,
            borderTop: 1,
            borderColor: 'outlineVariant',
            pb: 'env(safe-area-inset-bottom)',
          }}
        >
          <BottomNavigation
            showLabels
            value={bottomValue}
            onChange={(_, v: string) => navigate(v)}
            sx={{ height: 72, bgcolor: 'transparent' }}
          >
            {bottomItems.map((i) => (
              <BottomNavigationAction
                key={i.to}
                value={i.to}
                label={i.label}
                icon={i.icon}
                sx={{ minWidth: 0, '&.Mui-selected': { color: 'primary.main' } }}
              />
            ))}
          </BottomNavigation>
        </Paper>
      )}

      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
        <MenuItem disabled sx={{ opacity: '1 !important' }}>
          <Typography variant="body2" dir="ltr">
            {user?.email}
          </Typography>
        </MenuItem>
        <Divider />
        {!desktop && [
          <MenuItem
            key="a"
            onClick={() => {
              setAnchor(null)
              navigate('/achievements')
            }}
          >
            <ListItemIcon>
              <TrophyIcon fontSize="small" />
            </ListItemIcon>
            دستاوردها
          </MenuItem>,
          <MenuItem
            key="s"
            onClick={() => {
              setAnchor(null)
              navigate('/settings')
            }}
          >
            <ListItemIcon>
              <SettingsIcon fontSize="small" />
            </ListItemIcon>
            تنظیمات
          </MenuItem>,
        ]}
        <MenuItem onClick={() => void signOut()}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          خروج
        </MenuItem>
      </Menu>
    </Box>
  )
}
