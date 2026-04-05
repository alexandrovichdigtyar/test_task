import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";
import { BadRequestError } from "./errors";

interface ValidationSchemas {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

const formatZodError = (error: ZodError): string => {
  return error.issues
    .map((e) => {
      const path = e.path.map(String).join(".");
      return path ? `${path}: ${e.message}` : e.message;
    })
    .join(", ");
};

export const validate =
  (schemas: ValidationSchemas) =>
  (req: Request, res: Response, next: NextFunction) => {
    if (schemas.body) {
      const result = schemas.body.safeParse(req.body);
      if (!result.success) {
        next(new BadRequestError(formatZodError(result.error)));
        return;
      }
      req.body = result.data;
    }

    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (!result.success) {
        next(new BadRequestError(formatZodError(result.error)));
        return;
      }
      res.locals.query = result.data;
    }

    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) {
        next(new BadRequestError(formatZodError(result.error)));
        return;
      }
      res.locals.params = result.data;
    }

    next();
  };
