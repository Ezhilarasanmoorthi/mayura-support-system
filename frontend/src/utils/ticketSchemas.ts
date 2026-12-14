import { z } from 'zod'

export const createTicketSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, 'Title must be at least 5 characters')
    .max(120, 'Title must be 120 characters or fewer'),
  categoryId: z.string().min(1, 'Select a category'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
  description: z
    .string()
    .trim()
    .min(10, 'Describe the problem in at least 10 characters')
    .max(2000, 'Description must be 2000 characters or fewer'),
})

export const commentSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, 'Write a message first')
    .max(2000, 'Message must be 2000 characters or fewer'),
})

export type CreateTicketFormValues = z.infer<typeof createTicketSchema>
export type CommentFormValues = z.infer<typeof commentSchema>