import jwt from 'jsonwebtoken';
import { config } from '../config';

export interface TokenPayload {
  sub: number;
  role: 'USER' | 'ADMIN';
  email: string;
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(
    { role: payload.role, email: payload.email },
    config.jwtSecret,
    { subject: String(payload.sub), expiresIn: config.jwtExpiresIn as jwt.SignOptions['expiresIn'] },
  );
}

export function verifyToken(token: string): TokenPayload {
  const decoded = jwt.verify(token, config.jwtSecret) as jwt.JwtPayload;
  return {
    sub: Number(decoded.sub),
    role: decoded.role,
    email: decoded.email,
  };
}
