import { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { AppError } from "../../utils/AppError";
import { Category } from "./category.model";
import { Listing } from "../listings/listing.model";

export const getCategories = asyncHandler(async (_req: Request, res: Response) => {
  const data = await Category.find().sort({ name: 1 });
  res.json({ success: true, data });
});

export const getCategoryById = asyncHandler(async (req: Request, res: Response) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new AppError(404, "Category not found");
  res.json({ success: true, data: category });
});

export const createCategory = asyncHandler(async (req: Request, res: Response) => {
  const { name, description, image, isActive } = req.body;
  if (!name) throw new AppError(400, "Category name is required");
  const exists = await Category.findOne({ name: { $regex: `^${name}$`, $options: "i" } });
  if (exists) throw new AppError(409, "Category already exists");
  const category = await Category.create({ name, description, image, isActive });
  res.status(201).json({ success: true, message: "Category created", data: category });
});

export const updateCategory = asyncHandler(async (req: Request, res: Response) => {
  const { name, description, image, isActive } = req.body;
  const category = await Category.findByIdAndUpdate(
    req.params.id,
    { name, description, image, isActive },
    { new: true, runValidators: true }
  );
  if (!category) throw new AppError(404, "Category not found");
  res.json({ success: true, message: "Category updated", data: category });
});

export const deleteCategory = asyncHandler(async (req: Request, res: Response) => {
  const attached = await Listing.countDocuments({ categoryId: req.params.id });
  if (attached > 0) {
    throw new AppError(400, "Cannot delete a category that has listings attached");
  }
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new AppError(404, "Category not found");
  res.json({ success: true, message: "Category deleted" });
});
