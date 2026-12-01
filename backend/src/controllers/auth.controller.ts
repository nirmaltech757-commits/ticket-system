import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import User, { IUser } from "../models/User";
import { ApiError } from "../utils/ApiError";
import { generateToken } from "../utils/generateToken";
import { asyncHandler } from "../utils/asyncHandler";
const publicUser = (u: IUser) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
  isActive: u.isActive,
});
export const register = asyncHandler(async (req, res) => {
  const existing = await User.findOne({ email: req.body.email.toLowerCase() });
  if (existing) throw new ApiError(409, "Email already registered");
  const user = await User.create({
    ...req.body,
    email: req.body.email.toLowerCase(),
    role: "EMPLOYEE",
  });
  res.status(201).json({ success: true, data: { user: publicUser(user) } });
});
export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({
    email: req.body.email.toLowerCase(),
  }).select("+password");
  if (
    !user ||
    !(await bcrypt.compare(req.body.password, user.password)) ||
    !user.isActive
  )
    throw new ApiError(401, "Invalid email or password");
  const token = generateToken(user.id);
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 24 * 60 * 60 * 1000,
  });
  res.json({ success: true, data: { token, user: publicUser(user) } });
});
export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie("token");
  res.json({ success: true, message: "Logged out" });
});
export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user?._id);
  if (!user) throw new ApiError(404, "User not found");
  res.json({ success: true, data: { user: publicUser(user) } });
});
