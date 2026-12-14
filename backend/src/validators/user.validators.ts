import { z } from "zod";

const PHONE_PATTERN = /^[+()\-\s\d]{7,20}$/;

const nameField = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters")
  .max(80, "Name must be 80 characters or fewer");

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .max(255, "Email is too long")
  .pipe(z.email("Enter a valid email address"));

// Empty text means "no phone number".
const phoneField = z
  .string()
  .trim()
  .max(20, "Enter a valid phone number")
  .refine((value) => value === "" || PHONE_PATTERN.test(value), "Enter a valid phone number")
  .default("");

// The admin can create only customers and employees, never an admin.
export const createUserSchema = z.object({
  role: z.enum(["CUSTOMER", "EMPLOYEE"]),
  name: nameField,
  email: emailField,
  phone: phoneField,
});

export const updateUserSchema = z.object({
  name: nameField,
  email: emailField,
  phone: phoneField,
});

export const setActiveSchema = z.object({
  active: z.boolean(),
});

export const listUsersQuerySchema = z.object({
  role: z.enum(["CUSTOMER", "EMPLOYEE"]),
  page: z.coerce.number().int().min(1).max(100000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;

// A user id in the address, for example /api/users/5
export const userIdSchema = z.string().regex(/^\d{1,9}$/);