import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { config } from '../config';
import { HttpError } from '../utils/http-error';

export const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const EXT: Record<string, string> = { 'image/jpeg': '.jpg', 'image/png': '.png' };

export const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
    filename: (_req, file, cb) =>
      cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${EXT[file.mimetype] ?? ''}`),
  }),
  limits: { fileSize: config.maxImageBytes, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!EXT[file.mimetype]) {
      return cb(new HttpError(400, 'Gambar harus berformat JPG atau PNG.'));
    }
    cb(null, true);
  },
});
