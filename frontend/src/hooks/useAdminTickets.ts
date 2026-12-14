import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'
import {
  adminUpdateTicketPriority,
  adminUpdateTicketStatus,
  assignTicket,
  getAllTickets,
  getTicketForAdmin,
} from '@/services/ticketService'
import { useAuthStore } from '@/store/authStore'
import type { TicketPriority, TicketStatus } from '@/types/ticket'
import type { User, UserSummary } from '@/types/user'

function toSummary(user: User): UserSummary {
  return { id: user.id, name: user.name, email: user.email }
}

function invalidateTicketData(queryClient: QueryClient, ticketId: string) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ['tickets'] }),
    queryClient.invalidateQueries({ queryKey: ['ticket'] }),
    queryClient.invalidateQueries({ queryKey: ['ticket-comments', ticketId] }),
    queryClient.invalidateQueries({ queryKey: ['ticket-activities', ticketId] }),
  ])
}

export function useAllTickets() {
  return useQuery({
    queryKey: ['tickets', 'admin'],
    queryFn: getAllTickets,
  })
}

export function useAdminTicket(ticketId: string | undefined) {
  return useQuery({
    queryKey: ['ticket', 'admin', ticketId],
    queryFn: () => getTicketForAdmin(ticketId ?? ''),
    enabled: !!ticketId,
    retry: false,
  })
}

interface AssignTicketVariables {
  ticketId: string
  assignee: UserSummary | null
}

export function useAssignTicket() {
  const user = useAuthStore((state) => state.user)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ ticketId, assignee }: AssignTicketVariables) => {
      if (!user) throw new Error('You must be signed in')
      return assignTicket(ticketId, assignee, toSummary(user))
    },
    onSuccess: (_ticket, variables) =>
      invalidateTicketData(queryClient, variables.ticketId),
  })
}

export function useAdminUpdateStatus(ticketId: string) {
  const user = useAuthStore((state) => state.user)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (status: TicketStatus) => {
      if (!user) throw new Error('You must be signed in')
      return adminUpdateTicketStatus(ticketId, status, toSummary(user))
    },
    onSuccess: () => invalidateTicketData(queryClient, ticketId),
  })
}

export function useAdminUpdatePriority(ticketId: string) {
  const user = useAuthStore((state) => state.user)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (priority: TicketPriority) => {
      if (!user) throw new Error('You must be signed in')
      return adminUpdateTicketPriority(ticketId, priority, toSummary(user))
    },
    onSuccess: () => invalidateTicketData(queryClient, ticketId),
  })
}