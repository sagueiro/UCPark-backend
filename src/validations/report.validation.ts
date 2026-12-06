import { z } from 'zod';

export const createReportSchema = z.object({
  title: z
    .string({ required_error: 'Judul report wajib diisi.' })
    .trim()
    .min(1, 'Judul report wajib diisi.')
    .max(120, 'Judul maksimal 120 karakter.'),
  description: z
    .string({ required_error: 'Deskripsi wajib diisi.' })
    .trim()
    .min(1, 'Deskripsi wajib diisi.')
    .max(1000, 'Deskripsi maksimal 1000 karakter.'),
});

export const updateReportStatusSchema = z.object({
  status: z.enum(['MENUNGGU', 'DIPROSES', 'SELESAI'], {
    errorMap: () => ({ message: 'Status harus MENUNGGU, DIPROSES, atau SELESAI.' }),
  }),
});

export const idParam = z.object({
  id: z.coerce.number().int().positive('ID tidak valid.'),
});

export type CreateReportInput = z.infer<typeof createReportSchema>;
