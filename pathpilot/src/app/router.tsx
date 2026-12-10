import { createBrowserRouter, Outlet, type RouteObject } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { RouteError } from '@/components/ui/RouteError'
import { PublicOnly, RequireAuth } from '@/features/auth/guards'
import {
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
  ResetPasswordPage,
} from '@/features/auth/pages'

const page = (
  loader: () => Promise<{ default: React.ComponentType }>,
): Pick<RouteObject, 'lazy'> => ({
  lazy: async () => ({ Component: (await loader()).default }),
})

export const router = createBrowserRouter([
  {
    element: <Outlet />,
    errorElement: <RouteError />,
    children: [
      {
        element: <PublicOnly />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
          { path: '/forgot-password', element: <ForgotPasswordPage /> },
        ],
      },
      { path: '/reset-password', element: <ResetPasswordPage /> },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AppShell />,
            children: [
              { index: true, ...page(() => import('@/pages/DashboardPage')) },
              { path: 'paths', ...page(() => import('@/pages/PathsPage')) },
              { path: 'paths/:id', ...page(() => import('@/pages/PathDetailPage')) },
              { path: 'schedule', ...page(() => import('@/pages/SchedulePage')) },
              { path: 'resources', ...page(() => import('@/pages/ResourcesPage')) },
              { path: 'reports', ...page(() => import('@/pages/ReportsPage')) },
              { path: 'achievements', ...page(() => import('@/pages/AchievementsPage')) },
              { path: 'settings', ...page(() => import('@/pages/SettingsPage')) },
            ],
          },
        ],
      },
      { path: '*', element: <RouteError /> },
    ],
  },
])
