import type { Role } from '@/types/common'

export const ROLE_HOME: Record<Role, string> = {
  ADMIN: '/admin/dashboard',
  EMPLOYEE: '/employee/dashboard',
  CUSTOMER: '/customer/dashboard',
}

export function getHomePath(role: Role): string {
  return ROLE_HOME[role]
}