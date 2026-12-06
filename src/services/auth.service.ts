import { prisma } from '../prisma';
import { HttpError } from '../utils/http-error';
import { hashPassword, verifyPassword } from '../utils/password';
import { signToken } from '../utils/jwt';
import { toUserResponse, type AuthResponse, type UserResponse } from '../models/auth.response';
import type { LoginInput, RegisterInput } from '../validations/auth.validation';

function issue(user: Parameters<typeof toUserResponse>[0]): AuthResponse {
  return {
    token: signToken({ sub: user.id, role: user.role, email: user.email }),
    user: toUserResponse(user),
  };
}

export async function register(input: RegisterInput): Promise<AuthResponse> {
  const exists = await prisma.user.findUnique({ where: { email: input.email } });
  if (exists) throw new HttpError(409, 'Email kampus ini sudah terdaftar.');

  const user = await prisma.user.create({
    data: {
      fullName: input.fullName,
      email: input.email,
      passwordHash: await hashPassword(input.password),
    },
  });
  return issue(user);
}

export async function login(input: LoginInput): Promise<AuthResponse> {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
    throw new HttpError(401, 'Email kampus atau kata sandi tidak sesuai.');
  }
  return issue(user);
}

export async function getMe(userId: number): Promise<UserResponse> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new HttpError(404, 'Akun tidak ditemukan.');
  return toUserResponse(user);
}

export async function updateName(userId: number, fullName: string): Promise<UserResponse> {
  const user = await prisma.user.update({ where: { id: userId }, data: { fullName } });
  return toUserResponse(user);
}
