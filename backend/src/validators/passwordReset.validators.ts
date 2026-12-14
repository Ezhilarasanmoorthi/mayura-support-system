import { z } from "zod";

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(255, "Email is too long")
    .pipe(z.email("Enter a valid email address")),
});

export const resetPasswordSchema = z.object({
  token: z
    .string({ error: "This reset link is invalid or has expired." })
    .trim()
    .max(200, "This reset link is invalid or has expired."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72,
      "Password must be 72 bytes or fewer",
    ),
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;