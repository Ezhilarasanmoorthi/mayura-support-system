import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/appError.js";

export interface PublicCategory {
  id: string;
  name: string;
}

const DUPLICATE_MESSAGE = "A category with this name already exists";

function toPublicCategory(category: { id: number; name: string }): PublicCategory {
  return { id: String(category.id), name: category.name };
}

// Reads the Prisma error code, for example P2002 (duplicate) or P2003 (in use).
function errorCode(error: unknown): string | undefined {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code?: unknown }).code;
    return typeof code === "string" ? code : undefined;
  }
  return undefined;
}

export async function listCategories(): Promise<PublicCategory[]> {
  const rows = await prisma.category.findMany({
    select: { id: true, name: true },
    orderBy: { id: "asc" },
  });
  return rows.map(toPublicCategory);
}

export async function createCategory(name: string): Promise<PublicCategory> {
  // MySQL compares names without caring about upper or lower case.
  const existing = await prisma.category.findFirst({ where: { name } });
  if (existing) {
    throw new AppError(409, DUPLICATE_MESSAGE);
  }

  try {
    const created = await prisma.category.create({
      data: { name },
      select: { id: true, name: true },
    });
    return toPublicCategory(created);
  } catch (error) {
    // Two admins creating the same name at the same moment.
    if (errorCode(error) === "P2002") {
      throw new AppError(409, DUPLICATE_MESSAGE);
    }
    throw error;
  }
}

export async function renameCategory(id: number, name: string): Promise<PublicCategory> {
  const category = await prisma.category.findUnique({ where: { id }, select: { id: true } });
  if (!category) {
    throw new AppError(404, "Category not found");
  }

  const clash = await prisma.category.findFirst({
    where: { name, id: { not: id } },
    select: { id: true },
  });
  if (clash) {
    throw new AppError(409, DUPLICATE_MESSAGE);
  }

  try {
    const updated = await prisma.category.update({
      where: { id },
      data: { name },
      select: { id: true, name: true },
    });
    return toPublicCategory(updated);
  } catch (error) {
    if (errorCode(error) === "P2002") {
      throw new AppError(409, DUPLICATE_MESSAGE);
    }
    throw error;
  }
}

export async function deleteCategory(id: number): Promise<void> {
  const category = await prisma.category.findUnique({ where: { id }, select: { id: true } });
  if (!category) {
    throw new AppError(404, "Category not found");
  }

  const inUse = await prisma.ticket.count({ where: { categoryId: id } });
  if (inUse > 0) {
    throw new AppError(
      409,
      `This category is used by ${inUse} ticket${inUse === 1 ? "" : "s"} and cannot be deleted`,
    );
  }

  try {
    await prisma.category.delete({ where: { id } });
  } catch (error) {
    // The database itself also refuses to delete a category that tickets use.
    if (errorCode(error) === "P2003") {
      throw new AppError(409, "This category is in use and cannot be deleted");
    }
    if (errorCode(error) === "P2025") {
      throw new AppError(404, "Category not found");
    }
    throw error;
  }
}