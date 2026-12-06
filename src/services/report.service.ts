import fs from 'node:fs/promises';
import path from 'node:path';
import type { ReportStatus } from '@prisma/client';
import { prisma } from '../prisma';
import { HttpError } from '../utils/http-error';
import { UPLOAD_DIR } from '../middleware/upload';

const include = { user: { select: { fullName: true } } } as const;

export const listReports = () =>
  prisma.report.findMany({ include, orderBy: { createdAt: 'desc' } });

export async function getReport(id: number) {
  const r = await prisma.report.findUnique({ where: { id }, include });
  if (!r) throw new HttpError(404, 'Report tidak ditemukan.');
  return r;
}

export const createReport = (data: {
  title: string;
  description: string;
  imageUrl: string | null;
  userId: number;
}) => prisma.report.create({ data, include });

export async function updateStatus(id: number, status: ReportStatus) {
  await getReport(id);
  return prisma.report.update({ where: { id }, data: { status }, include });
}

export async function deleteReport(id: number, user: { id: number; role: string }) {
  const r = await getReport(id);
  if (r.userId !== user.id && user.role !== 'ADMIN') {
    throw new HttpError(403, 'Kamu hanya bisa menghapus report milikmu sendiri.');
  }
  await prisma.report.delete({ where: { id } });
  if (r.imageUrl) {
    await fs.unlink(path.join(UPLOAD_DIR, path.basename(r.imageUrl))).catch(() => undefined);
  }
}
