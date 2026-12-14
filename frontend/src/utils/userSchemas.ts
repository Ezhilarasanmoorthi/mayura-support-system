import { z } from 'zod'

const PHONE_PATTERN = /^[+()\-\s\d]{7,20}$/

export const userSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name must be 80 characters or fewer'),
  email: z.email('Enter a valid email address'),
  phone: z
    .string()
    .trim()
    .regex(PHONE_PATTERN, 'Enter a valid phone number')
    .or(z.literal('')),
})

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Category name must be at least 2 characters')
    .max(40, 'Category name must be 40 characters or fewer'),
})

export type UserFormValues = z.infer<typeof userSchema>
export type CategoryFormValues = z.infer<typeof categorySchema>