import { useMutation, useQueryClient } from '@tanstack/react-query'
import { changePassword, updateProfile } from '@/services/profileService'
import type { ChangePasswordInput, ProfileInput } from '@/services/profileService'
import { useAuthStore } from '@/store/authStore'

export function useUpdateProfile() {
  const userId = useAuthStore((state) => state.user?.id)
  const updateUser = useAuthStore((state) => state.updateUser)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: ProfileInput) => {
      if (!userId) throw new Error('You must be signed in')
      return updateProfile(userId, input)
    },
    onSuccess: (user) => {
      updateUser(user)
      // A name change also shows up on tickets, messages and directory lists.
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: ['users'] }),
        queryClient.invalidateQueries({ queryKey: ['tickets'] }),
        queryClient.invalidateQueries({ queryKey: ['ticket'] }),
        queryClient.invalidateQueries({ queryKey: ['ticket-comments'] }),
        queryClient.invalidateQueries({ queryKey: ['ticket-activities'] }),
      ])
    },
  })
}

export function useChangePassword() {
  const userId = useAuthStore((state) => state.user?.id)

  return useMutation({
    mutationFn: (input: ChangePasswordInput) => {
      if (!userId) throw new Error('You must be signed in')
      return changePassword(userId, input)
    },
  })
}