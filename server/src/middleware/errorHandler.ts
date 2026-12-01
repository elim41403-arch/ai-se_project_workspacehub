import type { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import { AppError } from "../utils/appError";
import { sendError } from "../utils/apiResponse";

export const errorHandler = (
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  if (error instanceof AppError) {
    return sendError(res, error.message, error.statusCode);
  }

  if (error instanceof mongoose.Error.ValidationError) {
    return sendError(res, error.message, 400);
  }

  if (error instanceof mongoose.Error.CastError) {
    return sendError(res, "Resource not found", 404);
  }

  if (typeof error === "object" && error !== null && "type" in error) {
    const parserError = error as { type?: unknown };

    if (parserError.type === "entity.parse.failed") {
      return sendError(res, "Malformed JSON request body", 400);
    }

    if (parserError.type === "entity.too.large") {
      return sendError(res, "Request body is too large", 413);
    }
  }

  return sendError(res, "Internal server error", 500);
};
