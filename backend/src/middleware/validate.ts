import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { AppError } from '../lib/errors';

function toValidationError(issues: unknown): AppError {
  return new AppError(400, 'VALIDATION_ERROR', 'Invalid request', issues);
}

/** Parses `req.body` with the schema and replaces it with the typed, cleaned value. */
export function validateBody(schema: ZodType): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) return next(toValidationError(result.error.issues));
    req.body = result.data;
    next();
  };
}

/**
 * Parses `req.query` with the schema. Express 5 makes `req.query` read-only,
 * so the parsed value is stored in `res.locals.query` for the handler.
 */
export function validateQuery(schema: ZodType): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(req.query);
    if (!result.success) return next(toValidationError(result.error.issues));
    res.locals.query = result.data;
    next();
  };
}
