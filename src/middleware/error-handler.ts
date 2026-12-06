import type { ErrorRequestHandler } from 'express';
import multer from 'multer';
import { config } from '../config';
import { HttpError } from '../utils/http-error';
import type { ErrorResponse } from '../models/error.response';

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    const body: ErrorResponse = { error: err.message };
    if (err.details) body.details = err.details;
    return res.status(err.status).json(body satisfies ErrorResponse);
  }
  if (err instanceof multer.MulterError) {
    const msg =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Ukuran gambar maksimal 5 MB.'
        : 'Upload gambar gagal.';
    return res.status(400).json({ error: msg } satisfies ErrorResponse);
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Format JSON tidak valid.' } satisfies ErrorResponse);
  }
  if (config.nodeEnv !== 'test') console.error(err);
  res.status(500).json({ error: 'Terjadi kesalahan pada server.' } satisfies ErrorResponse);
};
