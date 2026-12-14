import type { Role } from '@/types/common'
import type { UserSummary } from '@/types/user'

// Frontend models. Reconcile with the Node.js API once its shape is known.
export type TicketStatus = 'OPEN' | 'PENDING' | 'RESOLVED' | 'CLOSED'

export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'

export interface TicketCategory {
  id: string
  name: string
}

export interface Ticket {
  id: string
  title: string
  description: string
  status: TicketStatus
  priority: TicketPriority
  category: TicketCategory
  customer: UserSummary
  assignee: UserSummary | null
  createdAt: string
  updatedAt: string
}

export interface TicketComment {
  id: string
  ticketId: string
  author: UserSummary
  authorRole: Role
  message: string
  createdAt: string
}

export type TicketActivityType =
  | 'CREATED'
  | 'STATUS_CHANGED'
  | 'PRIORITY_CHANGED'
  | 'ASSIGNED'
  | 'COMMENTED'

export interface TicketActivity {
  id: string
  ticketId: string
  type: TicketActivityType
  description: string
  actor: UserSummary
  createdAt: string
}