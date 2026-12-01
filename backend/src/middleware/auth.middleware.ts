import { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError";
import User from "../models/User";
export const authenticate: RequestHandler = async (req, _res, next) => {
  try {
    const bearer = req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.split(" ")[1]
      : undefined;
    const token = req.cookies?.token || bearer;
    if (!token) return next(new ApiError(401, "Authentication required"));
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as {
      id: string;
    };
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive)
      return next(new ApiError(401, "Invalid or inactive account"));
    req.user = {
      _id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    };
    next();
  } catch {
    return next(new ApiError(401, "Invalid or expired token"));
  }
};
