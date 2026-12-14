import type { ManagedUser } from '@/types/user'
import { apiClient } from '@/services/apiClient'

export interface UserInput {
  name: string
  email: string
  phone: string
}

// Creating a user returns the account and a one-time temporary password.
export interface CreateUserResult {
  user: ManagedUser
  temporaryPassword: string
}

// REAL IMPLEMENTATION: every function below calls the Node.js API.
// Only an admin may use these, and the server enforces it.

interface ApiResponse<T> {
  success: boolean
  data: T
}

interface UserListData {
  users: ManagedUser[]
  pagination: { page: number; limit: number; total: number; totalPages: number }
}

const PAGE_SIZE = 100
const MAX_PAGES = 20

// Loads every page, so the screens still receive one array.
async function fetchUsers(role: ManagedUser['role']): Promise<ManagedUser[]> {
  const all: ManagedUser[] = []
  let page = 1
  let totalPages = 1

  do {
    const response = await apiClient.get<ApiResponse<UserListData>>('/users', {
      params: { role, page, limit: PAGE_SIZE },
    })
    all.push(...response.data.data.users)
    totalPages = response.data.data.pagination.totalPages
    page += 1
  } while (page <= totalPages && page <= MAX_PAGES)

  return all
}

export async function getCustomers(): Promise<ManagedUser[]> {
  return fetchUsers('CUSTOMER')
}

export async function getEmployees(): Promise<ManagedUser[]> {
  return fetchUsers('EMPLOYEE')
}

export async function createUser(
  role: ManagedUser['role'],
  input: UserInput,
): Promise<CreateUserResult> {
  const response = await apiClient.post<ApiResponse<CreateUserResult>>('/users', {
    role,
    name: input.name,
    email: input.email,
    phone: input.phone,
  })
  return response.data.data
}

export async function updateUser(
  userId: string,
  input: UserInput,
): Promise<ManagedUser> {
  const response = await apiClient.patch<ApiResponse<{ user: ManagedUser }>>(
    `/users/${encodeURIComponent(userId)}`,
    { name: input.name, email: input.email, phone: input.phone },
  )
  return response.data.data.user
}

export async function setUserActive(
  userId: string,
  active: boolean,
): Promise<ManagedUser> {
  const response = await apiClient.patch<ApiResponse<{ user: ManagedUser }>>(
    `/users/${encodeURIComponent(userId)}/active`,
    { active },
  )
  return response.data.data.user
}

// Kept only so the mock profile service still compiles. The real backend
// stores each person once, so there is no separate directory to keep in step.
export function updateDirectoryProfile(
  userId: string,
  profile: { name: string; phone?: string },
): void {
  void userId
  void profile
}