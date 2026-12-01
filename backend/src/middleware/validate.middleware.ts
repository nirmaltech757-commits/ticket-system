import { ZodSchema } from "zod";
import { RequestHandler } from "express";
import { ApiError } from "../utils/ApiError";

export const validate =
  (schema: ZodSchema): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });
    if (!result.success) {
      return next(
        new ApiError(
          400,
          result.error.issues.map((issue) => issue.message).join(", "),
        ),
      );
    }
    Object.assign(req.body, result.data.body || {});
    Object.assign(req.query, result.data.query || {});
    Object.assign(req.params, result.data.params || {});
    next();
  };
