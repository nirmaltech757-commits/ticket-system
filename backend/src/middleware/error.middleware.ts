import { ErrorRequestHandler, RequestHandler } from "express";
import { ApiError } from "../utils/ApiError";

export const notFound: RequestHandler = (req, res) => {
  res
    .status(404)
    .json({ success: false, message: `Route ${req.originalUrl} not found` });
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const status = err instanceof ApiError ? err.statusCode : 500;
  const message =
    status === 500
      ? process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message
      : err.message;
  if (status === 500) console.error(err);
  res.status(status).json({ success: false, message });
};
