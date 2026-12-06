import 'dotenv/config';
import { defineConfig } from 'vitest/config';

const testDb = process.env.TEST_DATABASE_URL;
if (!testDb) {
  throw new Error('TEST_DATABASE_URL belum diisi di .env (buat database ucpark_test di pgAdmin).');
}
if (testDb === process.env.DATABASE_URL) {
  throw new Error('TEST_DATABASE_URL tidak boleh sama dengan DATABASE_URL (data asli akan terhapus).');
}

export default defineConfig({
  test: {
    environment: 'node',
    globalSetup: ['tests/global-setup.ts'],
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: testDb,
      JWT_SECRET: 'test-secret',
      API_KEY: 'test-key',
      CAMPUS_EMAIL_DOMAIN: '@student.ciputra.ac.id',
    },
    fileParallelism: false,
  },
});
