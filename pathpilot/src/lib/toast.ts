import { create } from 'zustand'

export type ToastSeverity = 'success' | 'error' | 'info'
interface ToastState {
  current: { id: number; message: string; severity: ToastSeverity } | null
  show: (message: string, severity?: ToastSeverity) => void
  hide: () => void
}

export const useToastStore = create<ToastState>((set) => ({
  current: null,
  show: (message, severity = 'info') => set({ current: { id: Date.now(), message, severity } }),
  hide: () => set({ current: null }),
}))

export const toast = {
  success: (m: string) => useToastStore.getState().show(m, 'success'),
  error: (m: string) => useToastStore.getState().show(m, 'error'),
  info: (m: string) => useToastStore.getState().show(m, 'info'),
}
