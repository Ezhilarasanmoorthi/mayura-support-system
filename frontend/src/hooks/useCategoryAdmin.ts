import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'
import {
  createCategory,
  deleteCategory,
  renameCategory,
} from '@/services/ticketService'

function invalidateCategoryData(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ['categories'] }),
    queryClient.invalidateQueries({ queryKey: ['tickets'] }),
    queryClient.invalidateQueries({ queryKey: ['ticket'] }),
  ])
}

export function useCreateCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (name: string) => createCategory(name),
    onSuccess: () => invalidateCategoryData(queryClient),
  })
}

interface RenameCategoryVariables {
  categoryId: string
  name: string
}

export function useRenameCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ categoryId, name }: RenameCategoryVariables) =>
      renameCategory(categoryId, name),
    onSuccess: () => invalidateCategoryData(queryClient),
  })
}

export function useDeleteCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (categoryId: string) => deleteCategory(categoryId),
    onSuccess: () => invalidateCategoryData(queryClient),
  })
}