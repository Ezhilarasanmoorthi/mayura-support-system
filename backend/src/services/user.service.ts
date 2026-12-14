import bcrypt from "bcrypt";
import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/appError.js";
import { generateTemporaryPassword } from "../utils/password.js";
import type {
  CreateUserInput,
  ListUsersQuery,
  UpdateUserInput,
} from "../validators/user.validators.js";

const BCRYPT_ROUNDS = 12;
const DUPLICATE_EMAIL_MESSAGE = "A user with this email already exists";

type ManagedRole = "CUSTOMER" | "EMPLOYEE";
const MANAGED_ROLES: ManagedRole[] = ["CUSTOMER", "EMPLOYEE"];

// The shape your React admin screens expect.
export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: ManagedRole;
  phone?: string;
  active: boolean;
  joinedAt: string;
}

// Only safe fields are loaded (never the password hash).
const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  phone: true,
  isActive: true,
  createdAt: true,
} as const;

interface UserRow {
  id: number;
  name: string;
  email: string;
  role: string;
  phone: string | null;
  isActive: boolean;
  createdAt: Date;
}

function toManagedUser(user: UserRow): ManagedUser {
  return {
    id: String(user.id),
    name: user.name,
    email: user.email,
    // These queries only ever return customers and employees.
    role: user.role as ManagedRole,
    ...(user.phone ? { phone: user.phone } : {}),
    active: user.isActive,
    joinedAt: user.createdAt.toISOString(),
  };
}

function errorCode(error: unknown): string | undefined {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code?: unknown }).code;
    return typeof code === "string" ? code : undefined;
  }
  return undefined;
}

// Finds a customer or employee. An admin account is never returned.
async function requireManagedUser(id: number): Promise<void> {
  const user = await prisma.user.findFirst({
    where: { id, role: { in: MANAGED_ROLES } },
    select: { id: true },
  });
  if (!user) {
    throw new AppError(404, "User not found");
  }
}

export interface UserListResult {
  users: ManagedUser[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export async function listUsers(query: ListUsersQuery): Promise<UserListResult> {
  const where = { role: query.role };

  const [rows, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: userSelect,
      orderBy: { id: "asc" },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    users: rows.map(toManagedUser),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}

export async function createUser(
  input: CreateUserInput,
): Promise<{ user: ManagedUser; temporaryPassword: string }> {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  });
  if (existing) {
    throw new AppError(409, DUPLICATE_EMAIL_MESSAGE);
  }

  // The password is shown to the admin once. Only its hash is saved.
  const temporaryPassword = generateTemporaryPassword();
  const passwordHash = await bcrypt.hash(temporaryPassword, BCRYPT_ROUNDS);

  try {
    const created = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
        role: input.role,
        phone: input.phone ? input.phone : null,
        isActive: true,
      },
      select: userSelect,
    });
    return { user: toManagedUser(created), temporaryPassword };
  } catch (error) {
    // Two admins creating the same email at the same moment.
    if (errorCode(error) === "P2002") {
      throw new AppError(409, DUPLICATE_EMAIL_MESSAGE);
    }
    throw error;
  }
}

export async function updateUser(id: number, input: UpdateUserInput): Promise<ManagedUser> {
  await requireManagedUser(id);

  const clash = await prisma.user.findFirst({
    where: { email: input.email, id: { not: id } },
    select: { id: true },
  });
  if (clash) {
    throw new AppError(409, DUPLICATE_EMAIL_MESSAGE);
  }

  try {
    const updated = await prisma.user.update({
      where: { id },
      data: {
        name: input.name,
        email: input.email,
        phone: input.phone ? input.phone : null,
      },
      select: userSelect,
    });
    return toManagedUser(updated);
  } catch (error) {
    if (errorCode(error) === "P2002") {
      throw new AppError(409, DUPLICATE_EMAIL_MESSAGE);
    }
    throw error;
  }
}

export async function setUserActive(id: number, active: boolean): Promise<ManagedUser> {
  await requireManagedUser(id);

  const updated = await prisma.user.update({
    where: { id },
    data: { isActive: active },
    select: userSelect,
  });
  return toManagedUser(updated);
}