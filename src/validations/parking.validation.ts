import { z } from 'zod';

export const slotCodeParam = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-O]\d{2}$/, 'Kode slot tidak valid (contoh: A03).'),
});

export const slotQuerySchema = z.object({
  sector: z.enum(['utara', 'samping', 'depan']).optional(),
  letter: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-O]$/)
    .optional(),
  status: z.enum(['kosong', 'terisi']).optional(),
});

export const updateSlotSchema = z.object({
  isOccupied: z.boolean({ required_error: 'isOccupied wajib diisi (true/false).' }),
});
