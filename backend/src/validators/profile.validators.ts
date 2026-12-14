import { z } from "zod";

const PHONE_PATTERN = /^[+()\-\s\d]{7,20}$/;

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be 80 characters or fewer"),
  // Empty text means "no phone number".
  phone: z
    .string()
    .trim()
    .max(20, "Enter a valid phone number")
    .refine((value) => value === "" || PHONE_PATTERN.test(value), "Enter a valid phone number")
    .default(""),
});

export const changePasswordSchema = z.object({
  currentPassword: z
    .string()
    .min(1, "Current password is required")
    .max(128, "Current password is too long"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72,
      "Password must be 72 bytes or fewer",
    ),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;