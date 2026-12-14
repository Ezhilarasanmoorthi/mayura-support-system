import bcrypt from "bcrypt";
import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/appError.js";
import type { Role } from "../utils/jwt.js";
import type {
  ChangePasswordInput,
  UpdateProfileInput,
} from "../validators/profile.validators.js";

const BCRYPT_ROUNDS = 12;

// The user shape your React app expects (id is a string).
export interface ProfileUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  avatarUrl?: string;
}

export async function updateProfile(
  userId: number,
  input: UpdateProfileInput,
): Promise<ProfileUser> {
  // Only name and phone can change. The email and role are never touched here.
  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      name: input.name,
      phone: input.phone ? input.phone : null,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      avatarUrl: true,
    },
  });

  return {
    id: String(updated.id),
    name: updated.name,
    email: updated.email,
    role: updated.role,
    ...(updated.phone ? { phone: updated.phone } : {}),
    ...(updated.avatarUrl ? { avatarUrl: updated.avatarUrl } : {}),
  };
}

export async function changePassword(
  userId: number,
  input: ChangePasswordInput,
): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { passwordHash: true, isActive: true },
  });
  if (!user || !user.isActive) {
    throw new AppError(401, "Invalid or expired token");
  }

  // 400 (not 401) on purpose: a wrong current password must not log the person out.
  const currentOk = await bcrypt.compare(input.currentPassword, user.passwordHash);
  if (!currentOk) {
    throw new AppError(400, "Current password is incorrect");
  }

  const sameAsCurrent = await bcrypt.compare(input.newPassword, user.passwordHash);
  if (sameAsCurrent) {
    throw new AppError(400, "New password must be different from the current password");
  }

  const passwordHash = await bcrypt.hash(input.newPassword, BCRYPT_ROUNDS);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });
}