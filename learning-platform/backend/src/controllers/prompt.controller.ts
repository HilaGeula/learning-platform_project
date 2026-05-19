import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import { z } from "zod";
import { Types } from "mongoose";
import { Prompt } from "../models/Prompt";
import { Category } from "../models/Category";
import { SubCategory } from "../models/SubCategory";
import { HttpError } from "../middleware/error";
import { generateLesson } from "../services/openai.service";

export const createPromptSchema = z.object({
  category_id: z.string().refine((v) => Types.ObjectId.isValid(v), "Invalid category_id"),
  sub_category_id: z.string().refine((v) => Types.ObjectId.isValid(v), "Invalid sub_category_id"),
  prompt: z.string().trim().min(3).max(2000),
});

export const createPrompt = asyncHandler(async (req: Request, res: Response) => {
  const { category_id, sub_category_id, prompt } = req.body as z.infer<typeof createPromptSchema>;

  const [category, sub] = await Promise.all([
    Category.findById(category_id),
    SubCategory.findById(sub_category_id),
  ]);
  if (!category) throw new HttpError(404, "Category not found");
  if (!sub) throw new HttpError(404, "Sub-category not found");
  if (sub.category_id.toString() !== category._id.toString()) {
    throw new HttpError(400, "Sub-category does not belong to category");
  }

  const response = await generateLesson({
    category: category.name,
    subCategory: sub.name,
    prompt,
  });

  const created = await Prompt.create({
    user_id: req.user!.sub,
    category_id,
    sub_category_id,
    prompt,
    response,
  });

  res.status(201).json({ prompt: created });
});

export const myHistory = asyncHandler(async (req: Request, res: Response) => {
  const items = await Prompt.find({ user_id: req.user!.sub })
    .sort({ created_at: -1 })
    .populate("category_id", "name")
    .populate("sub_category_id", "name");
  res.json({ items });
});
