import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import { z } from "zod";
import { loginUser, publicUser, registerUser } from "../services/auth.service";

export const registerSchema = z.object({
  name: z.string().trim().min(1).max(100),
  phone: z.string().trim().min(6).max(30).regex(/^[0-9+\-\s()]+$/, "Invalid phone"),
  password: z.string().min(6).max(128),
});

export const loginSchema = z.object({
  phone: z.string().trim().min(6).max(30),
  password: z.string().min(1).max(128),
});

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { user, token } = await registerUser(req.body);
  res.status(201).json({ user: publicUser(user), token });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { user, token } = await loginUser(req.body);
  res.json({ user: publicUser(user), token });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  res.json({ user: req.user });
});
