import request from 'supertest';
import app from '../src/app';
import { prisma } from '../src/prisma';
import { hashPassword } from '../src/utils/password';
import { GROUPS, codeOf } from '../src/parking-layout';

export const api = () => request(app);

export async function resetDb() {
  await prisma.report.deleteMany();
  await prisma.user.deleteMany();
  await prisma.parking.deleteMany();
}

/** Isi 284 slot: semua terisi kecuali A03 & B06 kosong. */
export async function seedSlots() {
  const data = GROUPS.flatMap((g) =>
    Array.from({ length: g.total }, (_, i) => {
      const code = codeOf(g.letter, i + 1);
      return {
        code, letter: g.letter, number: i + 1, sector: g.sector,
        isOccupied: !['A03', 'B06'].includes(code),
      };
    }),
  );
  await prisma.parking.createMany({ data });
}

export async function createUser(email: string, role: 'USER' | 'ADMIN' = 'USER', name = 'Tester') {
  return prisma.user.create({
    data: { fullName: name, email, passwordHash: await hashPassword('password123'), role },
  });
}

export async function tokenFor(email: string): Promise<string> {
  const res = await api().post('/auth/login').send({ email, password: 'password123' });
  return res.body.token;
}
