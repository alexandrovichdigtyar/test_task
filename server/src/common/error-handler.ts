import { Request, Response, NextFunction } from "express";
import { AppError } from "./errors";
import { HttpStatus } from "./http-status";

export const globalErrorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  if (err instanceof AppError) {
    console.error(`[AppError] ${err.statusCode} - ${err.message}`);
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  console.error("[UnhandledError]", err);
  res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
    error: "Internal server error",
  });
};
