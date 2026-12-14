import type {
  Ticket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from '@/types/ticket'
import type { UserSummary } from '@/types/user'

// MOCK DATA: for frontend testing only.
export const mockCategories: TicketCategory[] = [
  { id: 'c-1', name: 'Network' },
  { id: 'c-2', name: 'Hardware' },
  { id: 'c-3', name: 'Software' },
  { id: 'c-4', name: 'Account' },
]

export const customers: UserSummary[] = [
  { id: 'u-cus-1', name: 'Chitra Customer', email: 'customer@mayura.test' },
  { id: 'u-cus-2', name: 'Karthik Raja', email: 'karthik@example.test' },
  { id: 'u-cus-3', name: 'Divya Menon', email: 'divya@example.test' },
]

export const employees: UserSummary[] = [
  { id: 'u-emp-1', name: 'Eesha Employee', email: 'employee@mayura.test' },
  { id: 'u-emp-2', name: 'Naveen Kumar', email: 'naveen@mayura.test' },
]

interface TicketSeed {
  title: string
  status: TicketStatus
  priority: TicketPriority
  // Index into `employees`, or null when the ticket is unassigned.
  assignee: 0 | 1 | null
}

const seeds: TicketSeed[] = [
  { title: 'Wi-Fi keeps disconnecting', status: 'OPEN', priority: 'HIGH', assignee: null },
  { title: 'Laptop will not boot', status: 'OPEN', priority: 'URGENT', assignee: 0 },
  { title: 'Cannot install software update', status: 'PENDING', priority: 'MEDIUM', assignee: 0 },
  { title: 'Password reset not working', status: 'CLOSED', priority: 'LOW', assignee: 1 },
  { title: 'Printer offline', status: 'OPEN', priority: 'MEDIUM', assignee: null },
  { title: 'VPN connection fails', status: 'PENDING', priority: 'HIGH', assignee: 1 },
  { title: 'Email not syncing', status: 'RESOLVED', priority: 'LOW', assignee: 0 },
  { title: 'Screen flickering', status: 'OPEN', priority: 'HIGH', assignee: 0 },
  { title: 'Account locked after login', status: 'OPEN', priority: 'LOW', assignee: null },
  { title: 'Slow internet speed', status: 'RESOLVED', priority: 'MEDIUM', assignee: 1 },
  { title: 'Application crashes on start', status: 'PENDING', priority: 'URGENT', assignee: 0 },
  { title: 'Keyboard not responding', status: 'CLOSED', priority: 'MEDIUM', assignee: 0 },
  { title: 'Two-factor code not received', status: 'OPEN', priority: 'URGENT', assignee: null },
  { title: 'Cannot access shared drive', status: 'PENDING', priority: 'LOW', assignee: 1 },
]

const HOUR_MS = 3_600_000
const DAY_MS = 24 * HOUR_MS

export const mockTickets: Ticket[] = seeds.map((seed, index) => {
  const createdMs = Date.now() - (index + 1) * DAY_MS
  const updatedMs = createdMs + ((index % 3) + 1) * 8 * HOUR_MS

  return {
    id: `T-${1001 + index}`,
    title: seed.title,
    description: `Customer reported: ${seed.title.toLowerCase()}.`,
    status: seed.status,
    priority: seed.priority,
    category: mockCategories[index % mockCategories.length],
    customer: customers[index % customers.length],
    assignee: seed.assignee === null ? null : employees[seed.assignee],
    createdAt: new Date(createdMs).toISOString(),
    updatedAt: new Date(updatedMs).toISOString(),
  }
})