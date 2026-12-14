import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'
import {
  addComment,
  claimTicket,
  createTicket,
  getAssignedTickets,
  getAvailableTickets,
  getCategories,
  getCustomerTicketHistory,
  getCustomerTickets,
  getTicketActivities,
  getTicketById,
  getTicketComments,
  getTicketForEmployee,
  updateTicketPriority,
  updateTicketStatus,
} from '@/services/ticketService'
import type { CreateTicketInput } from '@/services/ticketService'
import { useAuthStore } from '@/store/authStore'
import type { TicketPriority, TicketStatus } from '@/types/ticket'
import type { User, UserSummary } from '@/types/user'

function toSummary(user: User): UserSummary {
  return { id: user.id, name: user.name, email: user.email }
}

function invalidateTicketData(queryClient: QueryClient, ticketId?: string) {
  const tasks = [
    queryClient.invalidateQueries({ queryKey: ['tickets'] }),
    queryClient.invalidateQueries({ queryKey: ['ticket'] }),
  ]
  if (ticketId) {
    tasks.push(
      queryClient.invalidateQueries({ queryKey: ['ticket-comments', ticketId] }),
      queryClient.invalidateQueries({ queryKey: ['ticket-activities', ticketId] }),
    )
  }
  return Promise.all(tasks)
}

/* ---------- Shared ---------- */

export function useCategories() {
  return useQuery({ queryKey: ['categories'], queryFn: getCategories })
}

export function useTicketComments(ticketId: string | undefined) {
  return useQuery({
    queryKey: ['ticket-comments', ticketId],
    queryFn: () => getTicketComments(ticketId ?? ''),
    enabled: !!ticketId,
  })
}

export function useTicketActivities(ticketId: string | undefined) {
  return useQuery({
    queryKey: ['ticket-activities', ticketId],
    queryFn: () => getTicketActivities(ticketId ?? ''),
    enabled: !!ticketId,
  })
}

export function useAddComment(ticketId: string) {
  const user = useAuthStore((state) => state.user)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (message: string) => {
      if (!user) throw new Error('You must be signed in')
      return addComment({
        ticketId,
        message,
        author: toSummary(user),
        authorRole: user.role,
      })
    },
    onSuccess: () => invalidateTicketData(queryClient, ticketId),
  })
}

/* ---------- Customer ---------- */

export function useCustomerTickets() {
  const userId = useAuthStore((state) => state.user?.id)

  return useQuery({
    queryKey: ['tickets', 'customer', userId],
    queryFn: () => getCustomerTickets(userId ?? ''),
    enabled: !!userId,
  })
}

export function useTicket(ticketId: string | undefined) {
  const userId = useAuthStore((state) => state.user?.id)

  return useQuery({
    queryKey: ['ticket', userId, ticketId],
    queryFn: () => getTicketById(ticketId ?? '', userId ?? ''),
    enabled: !!ticketId && !!userId,
    retry: false,
  })
}

export function useCreateTicket() {
  const user = useAuthStore((state) => state.user)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateTicketInput) => {
      if (!user) throw new Error('You must be signed in')
      return createTicket(input, toSummary(user))
    },
    onSuccess: () => invalidateTicketData(queryClient),
  })
}

/* ---------- Employee ---------- */

export function useAssignedTickets() {
  const userId = useAuthStore((state) => state.user?.id)

  return useQuery({
    queryKey: ['tickets', 'assigned', userId],
    queryFn: () => getAssignedTickets(userId ?? ''),
    enabled: !!userId,
  })
}

export function useAvailableTickets() {
  return useQuery({
    queryKey: ['tickets', 'available'],
    queryFn: getAvailableTickets,
  })
}

export function useEmployeeTicket(ticketId: string | undefined) {
  const userId = useAuthStore((state) => state.user?.id)

  return useQuery({
    queryKey: ['ticket', 'employee', userId, ticketId],
    queryFn: () => getTicketForEmployee(ticketId ?? '', userId ?? ''),
    enabled: !!ticketId && !!userId,
    retry: false,
  })
}

export function useCustomerHistory(
  customerId: string | undefined,
  excludeTicketId: string | undefined,
) {
  return useQuery({
    queryKey: ['tickets', 'history', customerId, excludeTicketId],
    queryFn: () =>
      getCustomerTicketHistory(customerId ?? '', excludeTicketId ?? ''),
    enabled: !!customerId && !!excludeTicketId,
  })
}

export function useClaimTicket() {
  const user = useAuthStore((state) => state.user)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (ticketId: string) => {
      if (!user) throw new Error('You must be signed in')
      return claimTicket(ticketId, toSummary(user))
    },
    // Refresh even on failure: the ticket may have been taken by someone else.
    onSettled: (_data, _error, ticketId) =>
      invalidateTicketData(queryClient, ticketId),
  })
}

export function useUpdateTicketStatus(ticketId: string) {
  const user = useAuthStore((state) => state.user)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (status: TicketStatus) => {
      if (!user) throw new Error('You must be signed in')
      return updateTicketStatus(ticketId, status, toSummary(user))
    },
    onSuccess: () => invalidateTicketData(queryClient, ticketId),
  })
}

export function useUpdateTicketPriority(ticketId: string) {
  const user = useAuthStore((state) => state.user)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (priority: TicketPriority) => {
      if (!user) throw new Error('You must be signed in')
      return updateTicketPriority(ticketId, priority, toSummary(user))
    },
    onSuccess: () => invalidateTicketData(queryClient, ticketId),
  })
}