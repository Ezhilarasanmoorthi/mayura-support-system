import type { User } from '@/types/user'
import { apiClient } from '@/services/apiClient'

export interface ProfileInput {
  name: string
  phone: string
}

export interface ChangePasswordInput {
  currentPassword: string
  newPassword: string
}

interface ApiResponse<T> {
  success: boolean
  data: T
}

// REAL IMPLEMENTATION: both functions call the Node.js API. The server knows
// who is signed in from the login token, so the user id is not sent.
export async function updateProfile(
  userId: string,
  input: ProfileInput,
): Promise<User> {
  void userId
  const response = await apiClient.patch<ApiResponse<{ user: User }>>(
    '/auth/profile',
    { name: input.name, phone: input.phone },
  )
  return response.data.data.user
}

export async function changePassword(
  userId: string,
  input: ChangePasswordInput,
): Promise<void> {
  void userId
  await apiClient.post('/auth/change-password', {
    currentPassword: input.currentPassword,
    newPassword: input.newPassword,
  })
}