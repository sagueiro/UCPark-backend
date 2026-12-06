import type { RequestHandler } from 'express';
import type { ZodTypeAny } from 'zod';
import { HttpError } from '../utils/http-error';

type Source = 'body' | 'query' | 'params';

export function validate(schema: ZodTypeAny, source: Source = 'body'): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const issues = result.error.issues.map((i) => ({
        field: i.path.join('.'),
        message: i.message,
      }));
      return next(new HttpError(400, issues[0]?.message ?? 'Data tidak valid.', issues));
    }
    // simpan hasil parse (sudah di-trim / lowercase)
    (req as unknown as Record<string, unknown>)[source] = result.data;
    next();
  };
}
