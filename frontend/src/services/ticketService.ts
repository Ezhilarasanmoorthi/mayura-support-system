import type { Role } from '@/types/common'
import type {
  Ticket,
  TicketActivity,
  TicketCategory,
  TicketComment,
  TicketPriority,
  TicketStatus,
} from '@/types/ticket'
import type { UserSummary } from '@/types/user'
import { apiClient } from '@/services/apiClient'

export interface CreateTicketInput {
  title: string
  description: string
  categoryId: string
  priority: TicketPriority
}

export interface AddCommentInput {
  ticketId: string
  message: string
  author: UserSummary
  authorRole: Role
}

// REAL IMPLEMENTATION: every function below calls the Node.js API.
// The server decides who may see or change what from the login token,
// so the "customerId", "actor" and similar values passed in by the screens
// are not sent to the server. They are kept so the screens do not change.

interface ApiResponse<T> {
  success: boolean
  data: T
}

interface TicketListData {
  tickets: Ticket[]
  pagination: { page: number; limit: number; total: number; totalPages: number }
}

const PAGE_SIZE = 100
const MAX_PAGES = 20

// Loads every page of a ticket list, so the screens still receive one array.
async function fetchTicketList(scope?: 'assigned' | 'available'): Promise<Ticket[]> {
  const all: Ticket[] = []
  let page = 1
  let totalPages = 1

  do {
    const response = await apiClient.get<ApiResponse<TicketListData>>('/tickets', {
      params: { page, limit: PAGE_SIZE, ...(scope ? { scope } : {}) },
    })
    all.push(...response.data.data.tickets)
    totalPages = response.data.data.pagination.totalPages
    page += 1
  } while (page <= totalPages && page <= MAX_PAGES)

  return all
}

async function fetchTicket(ticketId: string): Promise<Ticket> {
  const response = await apiClient.get<ApiResponse<{ ticket: Ticket }>>(
    `/tickets/${encodeURIComponent(ticketId)}`,
  )
  return response.data.data.ticket
}

async function changeTicket(
  ticketId: string,
  action: 'status' | 'priority' | 'assignee',
  body: object,
): Promise<Ticket> {
  const response = await apiClient.patch<ApiResponse<{ ticket: Ticket }>>(
    `/tickets/${encodeURIComponent(ticketId)}/${action}`,
    body,
  )
  return response.data.data.ticket
}

/* ---------- Shared ---------- */

export async function getCategories(): Promise<TicketCategory[]> {
  const response = await apiClient.get<ApiResponse<{ categories: TicketCategory[] }>>(
    '/categories',
  )
  return response.data.data.categories
}

export async function getTicketComments(
  ticketId: string,
): Promise<TicketComment[]> {
  const response = await apiClient.get<ApiResponse<{ comments: TicketComment[] }>>(
    `/tickets/${encodeURIComponent(ticketId)}/comments`,
  )
  return response.data.data.comments
}

export async function getTicketActivities(
  ticketId: string,
): Promise<TicketActivity[]> {
  const response = await apiClient.get<ApiResponse<{ activities: TicketActivity[] }>>(
    `/tickets/${encodeURIComponent(ticketId)}/activities`,
  )
  return response.data.data.activities
}

export async function addComment(
  input: AddCommentInput,
): Promise<TicketComment> {
  // The server takes the author and role from the login token.
  const response = await apiClient.post<ApiResponse<{ comment: TicketComment }>>(
    `/tickets/${encodeURIComponent(input.ticketId)}/comments`,
    { message: input.message },
  )
  return response.data.data.comment
}

/* ---------- Customer ---------- */

export async function getCustomerTickets(
  customerId: string,
): Promise<Ticket[]> {
  void customerId // the server returns only this customer's tickets
  return fetchTicketList()
}

export async function getTicketById(
  ticketId: string,
  customerId: string,
): Promise<Ticket> {
  void customerId // the server checks that the ticket belongs to this customer
  return fetchTicket(ticketId)
}

export async function createTicket(
  input: CreateTicketInput,
  customer: UserSummary,
): Promise<Ticket> {
  void customer // the server uses the logged-in customer
  const response = await apiClient.post<ApiResponse<{ ticket: Ticket }>>('/tickets', {
    title: input.title,
    description: input.description,
    categoryId: input.categoryId,
    priority: input.priority,
  })
  return response.data.data.ticket
}

/* ---------- Employee ---------- */

export async function getAssignedTickets(
  employeeId: string,
): Promise<Ticket[]> {
  void employeeId // the server returns this employee's assigned tickets
  return fetchTicketList('assigned')
}

export async function getAvailableTickets(): Promise<Ticket[]> {
  return fetchTicketList('available')
}

// An employee can open tickets assigned to them, or unassigned ones.
export async function getTicketForEmployee(
  ticketId: string,
  employeeId: string,
): Promise<Ticket> {
  void employeeId // the server checks the rule
  return fetchTicket(ticketId)
}

// The other tickets of the same customer, for the ticket being viewed.
export async function getCustomerTicketHistory(
  customerId: string,
  excludeTicketId: string,
): Promise<Ticket[]> {
  void customerId // the server finds the customer from the ticket
  const response = await apiClient.get<ApiResponse<{ tickets: Ticket[] }>>(
    `/tickets/${encodeURIComponent(excludeTicketId)}/customer-tickets`,
  )
  return response.data.data.tickets
}

export async function claimTicket(
  ticketId: string,
  employee: UserSummary,
): Promise<Ticket> {
  void employee // the server uses the logged-in employee
  const response = await apiClient.post<ApiResponse<{ ticket: Ticket }>>(
    `/tickets/${encodeURIComponent(ticketId)}/claim`,
  )
  return response.data.data.ticket
}

export async function updateTicketStatus(
  ticketId: string,
  status: TicketStatus,
  actor: UserSummary,
): Promise<Ticket> {
  void actor
  return changeTicket(ticketId, 'status', { status })
}

export async function updateTicketPriority(
  ticketId: string,
  priority: TicketPriority,
  actor: UserSummary,
): Promise<Ticket> {
  void actor
  return changeTicket(ticketId, 'priority', { priority })
}

/* ---------- Admin ---------- */

export async function getAllTickets(): Promise<Ticket[]> {
  return fetchTicketList()
}

export async function getTicketForAdmin(ticketId: string): Promise<Ticket> {
  return fetchTicket(ticketId)
}

// Pass `null` as the assignee to unassign the ticket.
export async function assignTicket(
  ticketId: string,
  assignee: UserSummary | null,
  actor: UserSummary,
): Promise<Ticket> {
  void actor
  return changeTicket(ticketId, 'assignee', {
    assigneeId: assignee ? assignee.id : null,
  })
}

export async function adminUpdateTicketStatus(
  ticketId: string,
  status: TicketStatus,
  actor: UserSummary,
): Promise<Ticket> {
  void actor
  return changeTicket(ticketId, 'status', { status })
}

export async function adminUpdateTicketPriority(
  ticketId: string,
  priority: TicketPriority,
  actor: UserSummary,
): Promise<Ticket> {
  void actor
  return changeTicket(ticketId, 'priority', { priority })
}

/* ---------- Admin: categories ---------- */

export async function createCategory(name: string): Promise<TicketCategory> {
  const response = await apiClient.post<ApiResponse<{ category: TicketCategory }>>(
    '/categories',
    { name },
  )
  return response.data.data.category
}

export async function renameCategory(
  categoryId: string,
  name: string,
): Promise<TicketCategory> {
  const response = await apiClient.patch<ApiResponse<{ category: TicketCategory }>>(
    `/categories/${encodeURIComponent(categoryId)}`,
    { name },
  )
  return response.data.data.category
}

export async function deleteCategory(categoryId: string): Promise<void> {
  await apiClient.delete(`/categories/${encodeURIComponent(categoryId)}`)
}

/* ---------- Admin: keep mock copies of a user in sync ---------- */

// Kept only so the mock user service still compiles. The real backend stores
// each person once, so there is nothing to keep in sync for tickets.
export function syncUserSummary(user: UserSummary): void {
  void user
}