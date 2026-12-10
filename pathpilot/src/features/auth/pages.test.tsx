import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider } from '@mui/material'
import { theme } from '@/theme/theme'
import { LoginPage } from './pages'

vi.mock('@/lib/supabase', () => ({
  supabase: { auth: { signInWithPassword: vi.fn(), signInWithOAuth: vi.fn() } },
}))

describe('LoginPage', () => {
  it('validates input before calling Supabase', async () => {
    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </ThemeProvider>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'ورود' }))
    expect(await screen.findByText('ایمیل معتبر وارد کنید')).toBeInTheDocument()
    expect(screen.getByText('رمز عبور را وارد کنید')).toBeInTheDocument()
  })
})
