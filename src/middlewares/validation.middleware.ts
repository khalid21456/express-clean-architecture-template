import { Request, Response, NextFunction } from "express";
import { ValidationError } from "../common/errors/errors";
import { ZodObject } from "zod";

export const validate = (schema: ZodObject) =>
  (req: Request, _: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(new ValidationError(result.error));
    }
    req.body = result.data;
    next();
  };