import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from '../src/utils/password';

describe('password', () => {
  it('hash tidak sama dengan teks asli dan bisa diverifikasi', async () => {
    const hash = await hashPassword('password123');
    expect(hash).not.toBe('password123');
    expect(await verifyPassword('password123', hash)).toBe(true);
    expect(await verifyPassword('salah-banget', hash)).toBe(false);
  });
});
