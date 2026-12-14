import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types/user'

interface AuthState {
  user: User | null
  token: string | null
  setSession: (user: User, token: string) => void
  // Replaces the signed-in user's details (for example after a profile edit).
  // Does nothing when nobody is signed in.
  updateUser: (user: User) => void
  clearSession: () => void
}

// The token is a placeholder today; this store is ready to hold a JWT later.
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      setSession: (user, token) => set({ user, token }),
      updateUser: (user) =>
        set((state) => (state.token ? { user } : {})),
      clearSession: () => set({ user: null, token: null }),
    }),
    {
      name: 'mayura-auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
    },
  ),
)