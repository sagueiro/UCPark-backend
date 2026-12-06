import 'dotenv/config';
import { execSync } from 'node:child_process';

// Buat tabel di database test (ucpark_test) dari migrasi sebelum test jalan
export default function setup() {
  execSync('npx prisma migrate deploy', {
    stdio: 'inherit',
    env: { ...process.env, DATABASE_URL: process.env.TEST_DATABASE_URL },
  });
}
