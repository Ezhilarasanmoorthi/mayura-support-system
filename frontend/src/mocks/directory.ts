import { customers, employees } from '@/mocks/tickets'
import type { ManagedUser } from '@/types/user'

// MOCK DATA: for frontend testing only. Phone numbers are fake placeholders.
const daysAgo = (days: number) =>
  new Date(Date.now() - days * 86_400_000).toISOString()

export const mockCustomerDirectory: ManagedUser[] = [
  ...customers.map(
    (customer, index): ManagedUser => ({
      ...customer,
      role: 'CUSTOMER',
      phone: `+91 90000 0000${index + 1}`,
      active: true,
      joinedAt: daysAgo(200 - index * 40),
    }),
  ),
  {
    id: 'u-cus-4',
    name: 'Meera Nair',
    email: 'meera@example.test',
    role: 'CUSTOMER',
    phone: '+91 90000 00004',
    active: false,
    joinedAt: daysAgo(30),
  },
]

export const mockEmployeeDirectory: ManagedUser[] = [
  ...employees.map(
    (employee, index): ManagedUser => ({
      ...employee,
      role: 'EMPLOYEE',
      phone: `+91 90000 1000${index + 1}`,
      active: true,
      joinedAt: daysAgo(400 - index * 90),
    }),
  ),
  {
    id: 'u-emp-3',
    name: 'Priya Sharma',
    email: 'priya@mayura.test',
    role: 'EMPLOYEE',
    phone: '+91 90000 10003',
    active: true,
    joinedAt: daysAgo(60),
  },
]