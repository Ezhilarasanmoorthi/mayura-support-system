import bcrypt from "bcrypt";
import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/appError.js";
import { signAccessToken, type Role } from "../utils/jwt.js";

// Used when the email does not exist, so the response takes the same time
// as a real check. This stops attackers from finding which emails exist.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

// The user shape your React app expects (id is a string).
export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  avatarUrl?: string;
}

interface UserRow {
  id: number;
  name: string;
  email: string;
  role: Role;
  phone: string | null;
  avatarUrl: string | null;
}

function toPublicUser(user: UserRow): PublicUser {
  return {
    id: String(user.id),
    name: user.name,
    email: user.email,
    role: user.role,
    ...(user.phone ? { phone: user.phone } : {}),
    ...(user.avatarUrl ? { avatarUrl: user.avatarUrl } : {}),
  };
}

export async function loginUser(
  email: string,
  password: string,
): Promise<{ user: PublicUser; token: string }> {
  const user = await prisma.user.findUnique({ where: { email } });

  const passwordOk = await bcrypt.compare(
    password,
    user ? user.passwordHash : DUMMY_HASH,
  );

  // Same message for "no such email" and "wrong password".
  if (!user || !passwordOk) {
    throw new AppError(401, "Invalid email or password");
  }

  if (!user.isActive) {
    throw new AppError(403, "This account is disabled. Contact an administrator.");
  }

  const token = signAccessToken({ userId: user.id, role: user.role });
  return { user: toPublicUser(user), token };
}

export async function getCurrentUser(userId: number): Promise<PublicUser> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !user.isActive) {
    throw new AppError(401, "Invalid or expired token");
  }
  return toPublicUser(user);
}