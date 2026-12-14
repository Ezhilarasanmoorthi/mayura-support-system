import axios from 'axios'
import { useAuthStore } from '@/store/authStore'

const baseURL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'

// An error that carries a readable message from the server.
export class ApiError extends Error {
  readonly status: number
  readonly details?: unknown

  constructor(message: string, status: number, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

interface ErrorBody {
  message?: unknown
  errors?: unknown
}

function firstFieldMessage(errors: unknown): string | null {
  if (!Array.isArray(errors) || errors.length === 0) return null
  const first: unknown = errors[0]
  if (typeof first === 'object' && first !== null && 'message' in first) {
    const message = (first as { message?: unknown }).message
    return typeof message === 'string' ? message : null
  }
  return null
}

function toApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return new ApiError(
        'Cannot reach the server. Please check your connection and try again.',
        0,
      )
    }

    const body = error.response.data as ErrorBody | undefined
    // For form mistakes, show the first field message (for example "Title must be at least 5 characters").
    const fieldMessage = firstFieldMessage(body?.errors)
    const message =
      fieldMessage ??
      (typeof body?.message === 'string'
        ? body.message
        : 'Something went wrong. Please try again.')

    return new ApiError(message, error.response.status, body?.errors)
  }

  return error instanceof Error
    ? new ApiError(error.message, 0)
    : new ApiError('Something went wrong. Please try again.', 0)
}

export const apiClient = axios.create({
  baseURL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// Send the login token with every request.
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const apiError = toApiError(error)

    // A 401 on any request except the login itself means the token is no longer valid.
    // Clearing the session sends the user back to the login page.
    const requestUrl = axios.isAxiosError(error) ? (error.config?.url ?? '') : ''
    const isLoginRequest = requestUrl.includes('/auth/login')
    if (apiError.status === 401 && !isLoginRequest && useAuthStore.getState().token) {
      useAuthStore.getState().clearSession()
    }

    return Promise.reject(apiError)
  },
)