import {
  Bell,
  Bot,
  Briefcase,
  ChartColumn,
  CircleUser,
  CirclePlus,
  ClipboardList,
  Gauge,
  Inbox,
  LayoutDashboard,
  Settings,
  Tags,
  Ticket,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Role } from '@/types/common'

export interface NavItem {
  label: string
  path: string
  icon: LucideIcon
}

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Admin',
  EMPLOYEE: 'Employee',
  CUSTOMER: 'Customer',
}

export function getRoleBasePath(role: Role): string {
  return `/${role.toLowerCase()}`
}

export const NAV_ITEMS: Record<Role, NavItem[]> = {
  ADMIN: [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Tickets', path: '/admin/tickets', icon: Ticket },
    { label: 'Customers', path: '/admin/customers', icon: Users },
    { label: 'Employees', path: '/admin/employees', icon: Briefcase },
    { label: 'Categories & Priorities', path: '/admin/categories', icon: Tags },
    { label: 'Reports', path: '/admin/reports', icon: ChartColumn },
    { label: 'Chatbot Analytics', path: '/admin/chatbot-analytics', icon: Bot },
    { label: 'Notifications', path: '/admin/notifications', icon: Bell },
    { label: 'Settings', path: '/admin/settings', icon: Settings },
    { label: 'Profile', path: '/admin/profile', icon: CircleUser },
  ],
  EMPLOYEE: [
    { label: 'Dashboard', path: '/employee/dashboard', icon: LayoutDashboard },
    { label: 'My Tickets', path: '/employee/my-tickets', icon: ClipboardList },
    { label: 'Available Tickets', path: '/employee/available-tickets', icon: Inbox },
    { label: 'Workload & Performance', path: '/employee/performance', icon: Gauge },
    { label: 'Notifications', path: '/employee/notifications', icon: Bell },
    { label: 'Profile', path: '/employee/profile', icon: CircleUser },
  ],
  CUSTOMER: [
    { label: 'Dashboard', path: '/customer/dashboard', icon: LayoutDashboard },
    { label: 'Create Ticket', path: '/customer/tickets/new', icon: CirclePlus },
    { label: 'My Tickets', path: '/customer/tickets', icon: Ticket },
    { label: 'AI Assistant', path: '/customer/assistant', icon: Bot },
    { label: 'Notifications', path: '/customer/notifications', icon: Bell },
    { label: 'Profile', path: '/customer/profile', icon: CircleUser },
  ],
}