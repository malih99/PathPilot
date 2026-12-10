import { IconButton, Tooltip, useColorScheme } from '@mui/material'
import DarkModeIcon from '@mui/icons-material/DarkModeOutlined'
import LightModeIcon from '@mui/icons-material/LightModeOutlined'
import SettingsBrightnessIcon from '@mui/icons-material/SettingsBrightnessOutlined'

const next = { system: 'light', light: 'dark', dark: 'system' } as const
const label = { system: 'خودکار', light: 'روشن', dark: 'تیره' } as const

export function ColorModeToggle() {
  const { mode, setMode } = useColorScheme()
  const current = mode ?? 'system'
  const Icon =
    current === 'dark' ? DarkModeIcon : current === 'light' ? LightModeIcon : SettingsBrightnessIcon
  return (
    <Tooltip title={`تم: ${label[current]}`}>
      <IconButton
        aria-label={`تغییر تم (فعلی: ${label[current]})`}
        onClick={() => setMode(next[current])}
      >
        <Icon />
      </IconButton>
    </Tooltip>
  )
}
