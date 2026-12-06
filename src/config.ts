import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT ?? 3000),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  jwtSecret: process.env.JWT_SECRET ?? 'dev-secret-ubah-di-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  apiKey: process.env.API_KEY ?? 'ucpark-dev-key',
  campusEmailDomain: (process.env.CAMPUS_EMAIL_DOMAIN ?? '@student.ciputra.ac.id').toLowerCase(),
  maxImageBytes: 5 * 1024 * 1024,
};
