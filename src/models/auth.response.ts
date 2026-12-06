import type { User } from '@prisma/client';

export interface UserResponse {
  id: number;
  fullName: string;
  email: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: UserResponse;
}

export function toUserResponse(u: User): UserResponse {
  return {
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    role: u.role,
    createdAt: u.createdAt.toISOString(),
  };
}
