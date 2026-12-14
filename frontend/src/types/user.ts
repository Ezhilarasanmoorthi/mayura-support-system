import type { Role } from '@/types/common'

// Frontend models. Reconcile with the Node.js API once its shape is known.
export interface User {
  id: string
  name: string
  email: string
  role: Role
  phone?: string
  avatarUrl?: string
}

export interface UserSummary {
  id: string
  name: string
  email: string
  avatarUrl?: string
}

// A customer or employee record as shown in the admin management screens.
export interface ManagedUser extends UserSummary {
  role: Exclude<Role, 'ADMIN'>
  phone?: string
  active: boolean
  joinedAt: string
}