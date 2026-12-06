import type { RequestHandler } from 'express';
import { config } from '../config';
import { HttpError } from '../utils/http-error';
import { verifyToken } from '../utils/jwt';

function bearer(header: string | undefined): string | null {
  if (!header) return null;
  const [scheme, token] = header.split(' ');
  return scheme?.toLowerCase() === 'bearer' && token ? token : null;
}

/** Wajib login (JWT). */
export const authenticate: RequestHandler = (req, _res, next) => {
  const token = bearer(req.headers.authorization);
  if (!token) return next(new HttpError(401, 'Silakan login terlebih dahulu.'));
  try {
    const p = verifyToken(token);
    req.user = { id: p.sub, role: p.role, email: p.email };
    next();
  } catch {
    next(new HttpError(401, 'Sesi tidak valid atau sudah berakhir. Silakan login ulang.'));
  }
};

/**
 * Untuk data parkir yang sifatnya baca-saja:
 * boleh pakai API key statis (APIKeyInterceptor Android) ATAU JWT user.
 */
export const apiKeyOrAuth: RequestHandler = (req, res, next) => {
  const token = bearer(req.headers.authorization);
  if (token && token === config.apiKey) return next();
  return authenticate(req, res, next);
};

/** Khusus admin / satpam. */
export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.user?.role !== 'ADMIN') {
    return next(new HttpError(403, 'Hanya admin yang boleh melakukan ini.'));
  }
  next();
};
