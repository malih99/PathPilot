import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface ActiveTimer {
  startedAt: number
  durationMin: number
  pathId: string | null
}

interface TimerState {
  active: ActiveTimer | null
  durationMin: number
  pathId: string | null
  setDuration: (m: number) => void
  setPath: (id: string | null) => void
  start: () => void
  clear: () => void
}

/** Persisted so a page reload does not lose a running focus session. */
export const useTimerStore = create<TimerState>()(
  persist(
    (set, get) => ({
      active: null,
      durationMin: 25,
      pathId: null,
      setDuration: (durationMin) => set({ durationMin }),
      setPath: (pathId) => set({ pathId }),
      start: () =>
        set({
          active: { startedAt: Date.now(), durationMin: get().durationMin, pathId: get().pathId },
        }),
      clear: () => set({ active: null }),
    }),
    { name: 'pathpilot-timer' },
  ),
)
