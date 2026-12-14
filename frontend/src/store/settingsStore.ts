import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const ROWS_PER_PAGE_OPTIONS = [5, 10, 20, 50] as const

export type RowsPerPage = (typeof ROWS_PER_PAGE_OPTIONS)[number]

export function isRowsPerPage(value: unknown): value is RowsPerPage {
  return ROWS_PER_PAGE_OPTIONS.some((option) => option === value)
}

interface SettingsState {
  rowsPerPage: RowsPerPage
  setRowsPerPage: (value: RowsPerPage) => void
}

// Preferences are kept in this browser only (localStorage).
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      rowsPerPage: 10,
      setRowsPerPage: (value) => set({ rowsPerPage: value }),
    }),
    {
      name: 'mayura-settings',
      partialize: (state) => ({ rowsPerPage: state.rowsPerPage }),
      // Ignore a stored value that is not one of the allowed options.
      merge: (persisted, current) => {
        const stored = (persisted as Partial<SettingsState> | undefined)
          ?.rowsPerPage
        return {
          ...current,
          rowsPerPage: isRowsPerPage(stored) ? stored : current.rowsPerPage,
        }
      },
    },
  ),
)