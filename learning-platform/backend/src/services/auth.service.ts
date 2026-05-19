import bcrypt from "bcryptjs";
import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import { User, IUser } from "../models/User";
import { HttpError } from "../middleware/error";

export async function registerUser(input: { name: string; phone: string; password: string }) {
  const existing = await User.findOne({ phone: input.phone });
  if (existing) throw new HttpError(409, "Phone already registered");

  const hash = await bcrypt.hash(input.password, 10);
  const role = "user";

  const user = await User.create({ name: input.name, phone: input.phone, password: hash, role });
  return { user, token: signToken(user) };
}

export async function loginUser(input: { phone: string; password: string }) {
  const user = await User.findOne({ phone: input.phone });
  if (!user) throw new HttpError(401, "Invalid credentials");
  const ok = await bcrypt.compare(input.password, user.password);
  if (!ok) throw new HttpError(401, "Invalid credentials");
  return { user, token: signToken(user) };
}

export function signToken(user: IUser): string {
  const options: SignOptions = { expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"] };
  return jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtSecret, options);
}

export function publicUser(user: IUser) {
  return { id: user._id.toString(), name: user.name, phone: user.phone, role: user.role };
}
