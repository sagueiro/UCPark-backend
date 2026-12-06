import { beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../src/prisma';
import { TOTAL_SLOTS } from '../src/parking-layout';
import { createUser, resetDb, seedSlots } from './helpers';

describe('database (3 tabel: users, parking, reports)', () => {
  beforeEach(resetDb);

  it('parking berisi 284 slot dan kode unik', async () => {
    await seedSlots();
    expect(await prisma.parking.count()).toBe(TOTAL_SLOTS);
    await expect(
      prisma.parking.create({ data: { code: 'A01', letter: 'A', number: 1, sector: 'utara' } }),
    ).rejects.toThrow();
  });

  it('email user unik', async () => {
    await createUser('a@student.ciputra.ac.id');
    await expect(createUser('a@student.ciputra.ac.id')).rejects.toThrow();
  });

  it('menghapus user ikut menghapus report miliknya', async () => {
    const u = await createUser('b@student.ciputra.ac.id');
    await prisma.report.create({ data: { title: 't', description: 'd', userId: u.id } });
    await prisma.user.delete({ where: { id: u.id } });
    expect(await prisma.report.count()).toBe(0);
  });
});
