import { z } from 'zod';
import { config } from '../config';

const domain = config.campusEmailDomain;

const campusEmail = z
  .string({ required_error: 'Email kampus wajib diisi.' })
  .trim()
  .toLowerCase()
  .min(1, 'Email kampus wajib diisi.')
  .refine((v) => v.endsWith(domain), `Email harus menggunakan domain ${domain}.`);

export const registerSchema = z
  .object({
    fullName: z
      .string({ required_error: 'Nama lengkap wajib diisi.' })
      .trim()
      .min(1, 'Nama lengkap wajib diisi.')
      .max(100),
    email: campusEmail,
    password: z
      .string({ required_error: 'Kata sandi wajib diisi.' })
      .min(8, 'Kata sandi minimal 8 karakter.')
      .max(72),
    confirmPassword: z.string().optional(),
  })
  .refine((d) => d.confirmPassword === undefined || d.confirmPassword === d.password, {
    message: 'Konfirmasi kata sandi tidak sama.',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  email: campusEmail,
  password: z
    .string({ required_error: 'Kata sandi wajib diisi.' })
    .min(8, 'Kata sandi minimal 8 karakter.'),
});

export const updateProfileSchema = z.object({
  fullName: z
    .string({ required_error: 'Nama lengkap tidak boleh kosong.' })
    .trim()
    .min(1, 'Nama lengkap tidak boleh kosong.')
    .max(100),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
