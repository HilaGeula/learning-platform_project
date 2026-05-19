import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import { z } from "zod";
import { User } from "../models/User";
import { Prompt } from "../models/Prompt";
import { HttpError } from "../middleware/error";

export const listUsersQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(100).optional(),
});

export const listUsers = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, search } = req.query as unknown as z.infer<typeof listUsersQuery>;
  const filter: Record<string, unknown> = {};

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { phone: { $regex: search, $options: "i" } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select("name phone role createdAt")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  res.json({ users, total, page, limit, pages: Math.ceil(total / limit) });
});

export const updateUserRole = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req.params;
  const { role } = z.object({ role: z.enum(["user", "admin"]) }).parse(req.body);

  if (req.user?.sub === userId) {
    throw new HttpError(400, "You cannot change your own role");
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { role },
    { new: true }
  ).select("name phone role");

  if (!user) throw new HttpError(404, "User not found");

  res.json({ message: "Role updated", user });
});

export const listPromptsQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  user_id: z.string().optional(),
  category_id: z.string().optional(),
});

export const listAllPrompts = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, user_id, category_id } = req.query as unknown as z.infer<typeof listPromptsQuery>;
  const filter: Record<string, unknown> = {};

  if (user_id) filter.user_id = user_id;
  if (category_id) filter.category_id = category_id;

  const [items, total] = await Promise.all([
    Prompt.find(filter)
      .sort({ created_at: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("user_id", "name phone")
      .populate("category_id", "name")
      .populate("sub_category_id", "name"),
    Prompt.countDocuments(filter),
  ]);

  res.json({ items, total, page, limit, pages: Math.ceil(total / limit) });
});