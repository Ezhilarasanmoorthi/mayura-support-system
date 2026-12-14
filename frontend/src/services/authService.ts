import type { User } from '@/types/user'
import { apiClient } from '@/services/apiClient'

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthSession {
  user: User
  token: string
}

export interface ResetPasswordPayload {
  token: string | null
  password: string
}

interface LoginResponse {
  success: boolean
  data: AuthSession
}

// REAL: signs in through the Node.js API. Returns the user and the JWT.
export async function login(
  credentials: LoginCredentials,
): Promise<AuthSession> {
  const response = await apiClient.post<LoginResponse>('/auth/login', {
    email: credentials.email.trim().toLowerCase(),
    password: credentials.password,
  })
  return response.data.data
}

// REAL: asks the server to email a reset link. The server gives the same
// answer whether or not the account exists.
export async function requestPasswordReset(email: string): Promise<void> {
  await apiClient.post('/auth/forgot-password', {
    email: email.trim().toLowerCase(),
  })
}

// REAL: sets a new password using the one-time key from the emailed link.
export async function resetPassword(
  payload: ResetPasswordPayload,
): Promise<void> {
  await apiClient.post('/auth/reset-password', {
    token: payload.token,
    password: payload.password,
  })
}