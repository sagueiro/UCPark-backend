import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { DEFAULT_EMPTY_CODES, GROUPS, codeOf, TOTAL_SLOTS } from '../src/parking-layout';

const prisma = new PrismaClient();

async function main() {
  // 1) 284 slot parkir (tidak menimpa status kalau sudah ada)
  for (const g of GROUPS) {
    for (let n = 1; n <= g.total; n++) {
      const code = codeOf(g.letter, n);
      await prisma.parking.upsert({
        where: { code },
        update: {},
        create: {
          code, letter: g.letter, number: n, sector: g.sector,
          isOccupied: !DEFAULT_EMPTY_CODES.has(code),
        },
      });
    }
  }
  console.log(`Parking : ${TOTAL_SLOTS} slot siap`);

  // 2) Akun admin/satpam + akun demo (sama dengan dummy di AuthViewModel.kt)
  const adminEmail = (process.env.ADMIN_EMAIL ?? 'admin@student.ciputra.ac.id').toLowerCase();
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      fullName: 'Admin UC Park',
      email: adminEmail,
      passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD ?? 'admin12345', 10),
      role: 'ADMIN',
    },
  });
  const dave = await prisma.user.upsert({
    where: { email: 'dave@student.ciputra.ac.id' },
    update: {},
    create: {
      fullName: 'Dave Bryan',
      email: 'dave@student.ciputra.ac.id',
      passwordHash: await bcrypt.hash('password123', 10),
    },
  });
  console.log(`User    : ${admin.email} (ADMIN), ${dave.email}`);

  // 3) Contoh report dari desain Figma (hanya kalau tabel masih kosong)
  if ((await prisma.report.count()) === 0) {
    const nadia = await prisma.user.upsert({
      where: { email: 'nadia@student.ciputra.ac.id' },
      update: {},
      create: { fullName: 'Nadia Putri', email: 'nadia@student.ciputra.ac.id', passwordHash: await bcrypt.hash('password123', 10) },
    });
    const kevin = await prisma.user.upsert({
      where: { email: 'kevin@student.ciputra.ac.id' },
      update: {},
      create: { fullName: 'Kevin Wijaya', email: 'kevin@student.ciputra.ac.id', passwordHash: await bcrypt.hash('password123', 10) },
    });
    const now = Date.now();
    await prisma.report.createMany({
      data: [
        { title: 'Status slot belum sesuai', description: 'Slot B-12 di Lapangan Basket sudah terisi, tetapi masih ditandai kosong di aplikasi.', status: 'MENUNGGU', userId: dave.id, createdAt: new Date(now) },
        { title: 'Lampu area parkir mati', description: 'Lampu di sisi timur Lapangan Basket mati sejak sore. Area parkir jadi kurang terang.', status: 'DIPROSES', userId: nadia.id, createdAt: new Date(now - 20 * 60_000) },
        { title: 'Marka slot mulai pudar', description: 'Garis pembatas slot B-08 dan B-09 di Lapangan Basket kurang terlihat. Mohon diperjelas.', status: 'SELESAI', userId: kevin.id, createdAt: new Date(now - 60 * 60_000) },
      ],
    });
    console.log('Report  : 3 contoh report dibuat');
  }
}

main().finally(() => prisma.$disconnect());
