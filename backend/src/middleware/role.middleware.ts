import { RequestHandler } from "express";
import { ApiError } from "../utils/ApiError";

export const requireRole =
  (roles: Array<"EMPLOYEE" | "AGENT" | "ADMIN">): RequestHandler =>
  (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ApiError(403, "You do not have permission"));
    }
    next();
  };
