import type { Role } from '@/types/common'
import type { AppNotification } from '@/types/notification'

// MOCK DATA: sample notifications for testing the layout. They are not
// triggered by anything you do in the app. The ticket links point at tickets
// that exist in the mock ticket data.
const minutesAgo = (minutes: number) =>
  new Date(Date.now() - minutes * 60_000).toISOString()

const ADMIN_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n-admin-1',
    title: 'New ticket created',
    message: 'A customer opened "Account locked after login".',
    read: false,
    createdAt: minutesAgo(5),
    link: '/admin/tickets/T-1009',
  },
  {
    id: 'n-admin-2',
    title: 'Urgent ticket needs assignment',
    message: '"Two-factor code not received" is urgent and unassigned.',
    read: false,
    createdAt: minutesAgo(45),
    link: '/admin/tickets/T-1013',
  },
  {
    id: 'n-admin-3',
    title: 'Ticket resolved',
    message: '"Email not syncing" was marked as resolved.',
    read: false,
    createdAt: minutesAgo(180),
    link: '/admin/tickets/T-1007',
  },
  {
    id: 'n-admin-4',
    title: 'Report ready',
    message: 'Your latest ticket report is ready to view.',
    read: true,
    createdAt: minutesAgo(60 * 26),
    link: '/admin/reports',
  },
  {
    id: 'n-admin-5',
    title: 'New customer added',
    message: 'A new customer account was added to the directory.',
    read: true,
    createdAt: minutesAgo(60 * 72),
    link: '/admin/customers',
  },
]

const EMPLOYEE_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n-emp-1',
    title: 'Ticket assigned to you',
    message: '"Laptop will not boot" is now assigned to you.',
    read: false,
    createdAt: minutesAgo(10),
    link: '/employee/my-tickets/T-1002',
  },
  {
    id: 'n-emp-2',
    title: 'New message from a customer',
    message: 'A customer replied on "Cannot install software update".',
    read: false,
    createdAt: minutesAgo(60),
    link: '/employee/my-tickets/T-1003',
  },
  {
    id: 'n-emp-3',
    title: 'Urgent ticket waiting',
    message: '"Two-factor code not received" has no assignee yet.',
    read: false,
    createdAt: minutesAgo(120),
    link: '/employee/available-tickets/T-1013',
  },
  {
    id: 'n-emp-4',
    title: 'Workload summary',
    message: 'Your weekly workload summary is available.',
    read: true,
    createdAt: minutesAgo(60 * 28),
    link: '/employee/performance',
  },
  {
    id: 'n-emp-5',
    title: 'Ticket closed',
    message: '"Keyboard not responding" was closed.',
    read: true,
    createdAt: minutesAgo(60 * 48),
    link: '/employee/my-tickets/T-1012',
  },
]

const CUSTOMER_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n-cus-1',
    title: 'Ticket resolved',
    message: 'Your ticket "Email not syncing" was marked as resolved.',
    read: false,
    createdAt: minutesAgo(8),
    link: '/customer/tickets/T-1007',
  },
  {
    id: 'n-cus-2',
    title: 'New reply',
    message: 'Support replied on "Slow internet speed".',
    read: false,
    createdAt: minutesAgo(50),
    link: '/customer/tickets/T-1010',
  },
  {
    id: 'n-cus-3',
    title: 'Ticket received',
    message: 'We received "Two-factor code not received".',
    read: true,
    createdAt: minutesAgo(60 * 26),
    link: '/customer/tickets/T-1013',
  },
  {
    id: 'n-cus-4',
    title: 'Ticket closed',
    message: '"Password reset not working" was closed.',
    read: true,
    createdAt: minutesAgo(60 * 72),
    link: '/customer/tickets/T-1004',
  },
  {
    id: 'n-cus-5',
    title: 'Try the AI assistant',
    message: 'Get quick troubleshooting help before raising a ticket.',
    read: true,
    createdAt: minutesAgo(60 * 120),
    link: '/customer/assistant',
  },
]

export function buildMockNotifications(role: Role): AppNotification[] {
  const source: Record<Role, AppNotification[]> = {
    ADMIN: ADMIN_NOTIFICATIONS,
    EMPLOYEE: EMPLOYEE_NOTIFICATIONS,
    CUSTOMER: CUSTOMER_NOTIFICATIONS,
  }
  return source[role].map((notification) => ({ ...notification }))
}