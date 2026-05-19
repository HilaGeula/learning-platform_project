import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import { Category } from "../models/Category";
import { SubCategory } from "../models/SubCategory";

export const listCategories = asyncHandler(async (_req: Request, res: Response) => {
  const categories = await Category.find().sort({ name: 1 });
  res.json({ categories });
});

export const listSubCategories = asyncHandler(async (req: Request, res: Response) => {
  const { categoryId } = req.params;
  const subs = await SubCategory.find({ category_id: categoryId }).sort({ name: 1 });
  res.json({ subCategories: subs });
});
