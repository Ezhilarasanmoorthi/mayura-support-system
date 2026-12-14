import type { User } from '@/types/user'

// MOCK DATA: for frontend testing only. Never ship real credentials in source.
export interface MockAccount {
  user: User
  password: string
}

export const mockAccounts: MockAccount[] = [
  {
    user: {
      id: 'u-admin-1',
      name: 'Aarav Admin',
      email: 'admin@mayura.test',
      role: 'ADMIN',
    },
    password: 'admin123',
  },
  {
    user: {
      id: 'u-emp-1',
      name: 'Eesha Employee',
      email: 'employee@mayura.test',
      role: 'EMPLOYEE',
    },
    password: 'employee123',
  },
  {
    user: {
      id: 'u-cus-1',
      name: 'Chitra Customer',
      email: 'customer@mayura.test',
      role: 'CUSTOMER',
    },
    password: 'customer123',
  },
]