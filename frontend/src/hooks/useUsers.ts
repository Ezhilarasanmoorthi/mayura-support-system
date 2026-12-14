import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createUser,
  getCustomers,
  getEmployees,
  setUserActive,
  updateUser,
} from '@/services/userService'
import type { UserInput } from '@/services/userService'
import type { ManagedUser } from '@/types/user'

export function useCustomers() {
  return useQuery({
    queryKey: ['users', 'customers'],
    queryFn: getCustomers,
  })
}

export function useEmployees() {
  return useQuery({
    queryKey: ['users', 'employees'],
    queryFn: getEmployees,
  })
}

export function useCreateUser(role: ManagedUser['role']) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: UserInput) => createUser(role, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  })
}

interface UpdateUserVariables {
  userId: string
  input: UserInput
}

export function useUpdateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ userId, input }: UpdateUserVariables) =>
      updateUser(userId, input),
    // A name change also touches the copies shown on tickets and messages.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['users'] }),
        queryClient.invalidateQueries({ queryKey: ['tickets'] }),
        queryClient.invalidateQueries({ queryKey: ['ticket'] }),
        queryClient.invalidateQueries({ queryKey: ['ticket-comments'] }),
        queryClient.invalidateQueries({ queryKey: ['ticket-activities'] }),
      ]),
  })
}

interface SetUserActiveVariables {
  userId: string
  active: boolean
}

export function useSetUserActive() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ userId, active }: SetUserActiveVariables) =>
      setUserActive(userId, active),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  })
}