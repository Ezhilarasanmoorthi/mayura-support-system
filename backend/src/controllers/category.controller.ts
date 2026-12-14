import type { RequestHandler } from "express";
import {
  createCategory,
  deleteCategory,
  listCategories,
  renameCategory,
} from "../services/category.service.js";
import { AppError } from "../utils/appError.js";
import { categoryIdSchema, categoryNameSchema } from "../validators/category.validators.js";

function parseCategoryId(value: unknown): number {
  const parsed = categoryIdSchema.safeParse(value);
  if (!parsed.success) {
    throw new AppError(404, "Category not found");
  }
  return Number(parsed.data);
}

export const getAll: RequestHandler = async (_req, res) => {
  const categories = await listCategories();
  res.status(200).json({ success: true, data: { categories } });
};

export const create: RequestHandler = async (req, res) => {
  const { name } = categoryNameSchema.parse(req.body);
  const category = await createCategory(name);
  res.status(201).json({ success: true, data: { category } });
};

export const rename: RequestHandler = async (req, res) => {
  const { name } = categoryNameSchema.parse(req.body);
  const category = await renameCategory(parseCategoryId(req.params.id), name);
  res.status(200).json({ success: true, data: { category } });
};

export const remove: RequestHandler = async (req, res) => {
  const id = parseCategoryId(req.params.id);
  await deleteCategory(id);
  res.status(200).json({ success: true, data: { id: String(id) } });
};