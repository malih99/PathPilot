import { createTheme } from '@mui/material/styles'

declare module '@mui/material/styles' {
  interface Palette {
    primaryContainer: string
    onPrimaryContainer: string
    surfaceContainer: string
    outlineVariant: string
  }
  interface PaletteOptions {
    primaryContainer?: string
    onPrimaryContainer?: string
    surfaceContainer?: string
    outlineVariant?: string
  }
}

const FONT =
  '"Vazirmatn Variable", "Vazirmatn", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'

/** Material 3 baseline roles (indigo seed), mapped onto MUI's palette. */
export const theme = createTheme({
  direction: 'rtl',
  cssVariables: { colorSchemeSelector: 'class' },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: '#4355b9', contrastText: '#ffffff' },
        secondary: { main: '#5b5d72', contrastText: '#ffffff' },
        error: { main: '#ba1a1a' },
        success: { main: '#2e7d4f' },
        warning: { main: '#8a5100' },
        background: { default: '#fbf8ff', paper: '#f5f2fa' },
        text: { primary: '#1b1b21', secondary: '#46464f' },
        divider: '#c7c5d0',
        primaryContainer: '#dde1ff',
        onPrimaryContainer: '#00105c',
        surfaceContainer: '#efedf4',
        outlineVariant: '#c7c5d0',
      },
    },
    dark: {
      palette: {
        primary: { main: '#bac3ff', contrastText: '#08218a' },
        secondary: { main: '#c4c5dd', contrastText: '#2d2f42' },
        error: { main: '#ffb4ab' },
        success: { main: '#7fd9a0' },
        warning: { main: '#ffb870' },
        background: { default: '#121318', paper: '#1b1b21' },
        text: { primary: '#e4e1e9', secondary: '#c7c5d0' },
        divider: '#46464f',
        primaryContainer: '#2b3ea0',
        onPrimaryContainer: '#dde1ff',
        surfaceContainer: '#1f1f25',
        outlineVariant: '#46464f',
      },
    },
  },
  shape: { borderRadius: 16 },
  typography: {
    fontFamily: FONT,
    h1: { fontSize: '2.25rem', fontWeight: 700, lineHeight: 1.3 },
    h2: { fontSize: '1.75rem', fontWeight: 700, lineHeight: 1.3 },
    h3: { fontSize: '1.5rem', fontWeight: 600, lineHeight: 1.35 },
    h4: { fontSize: '1.375rem', fontWeight: 600, lineHeight: 1.4 },
    h5: { fontSize: '1.125rem', fontWeight: 600, lineHeight: 1.4 },
    h6: { fontSize: '1rem', fontWeight: 600, lineHeight: 1.5 },
    subtitle1: { fontSize: '1rem', fontWeight: 500 },
    subtitle2: { fontSize: '0.875rem', fontWeight: 500 },
    body1: { fontSize: '1rem', lineHeight: 1.8 },
    body2: { fontSize: '0.875rem', lineHeight: 1.75 },
    button: { fontWeight: 600, textTransform: 'none', letterSpacing: 0 },
    caption: { fontSize: '0.75rem' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { fontFeatureSettings: '"ss01"', WebkitFontSmoothing: 'antialiased' },
        '*:focus-visible': { outlineOffset: 2 },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 999, paddingInline: 20, minHeight: 40 } },
    },
    MuiIconButton: { styleOverrides: { root: { borderRadius: 999 } } },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: {
        root: ({ theme: t }) => ({
          borderRadius: 20,
          borderColor: (t.vars ?? t).palette.outlineVariant,
          backgroundColor: (t.vars ?? t).palette.background.paper,
        }),
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 28 } } },
    MuiTextField: { defaultProps: { variant: 'outlined', size: 'medium' } },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 12 } } },
    MuiChip: { styleOverrides: { root: { borderRadius: 8, fontWeight: 500 } } },
    MuiLinearProgress: {
      styleOverrides: { root: { borderRadius: 999, height: 8 }, bar: { borderRadius: 999 } },
    },
    MuiTooltip: { defaultProps: { arrow: true } },
    MuiListItemButton: { styleOverrides: { root: { borderRadius: 999 } } },
  },
})
