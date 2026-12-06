import type { Prisma } from '@prisma/client';
import { prisma } from '../prisma';
import { AREA, SECTORS } from '../parking-layout';
import { HttpError } from '../utils/http-error';
import type { ParkingSummaryResponse } from '../models/parking.response';

export interface SlotFilter {
  sector?: string;
  letter?: string;
  status?: 'kosong' | 'terisi';
}

export function listSlots(filter: SlotFilter = {}) {
  const where: Prisma.ParkingWhereInput = {};
  if (filter.sector) where.sector = filter.sector;
  if (filter.letter) where.letter = filter.letter;
  if (filter.status) where.isOccupied = filter.status === 'terisi';
  return prisma.parking.findMany({
    where,
    orderBy: [{ letter: 'asc' }, { number: 'asc' }],
  });
}

export async function getSlot(code: string) {
  const slot = await prisma.parking.findUnique({ where: { code } });
  if (!slot) throw new HttpError(404, `Slot ${code} tidak ditemukan.`);
  return slot;
}

export async function setOccupied(code: string, isOccupied: boolean) {
  await getSlot(code);
  return prisma.parking.update({ where: { code }, data: { isOccupied } });
}

export async function toggle(code: string) {
  const slot = await getSlot(code);
  return prisma.parking.update({ where: { code }, data: { isOccupied: !slot.isOccupied } });
}

export async function getSummary(): Promise<ParkingSummaryResponse> {
  const [grouped, latest] = await Promise.all([
    prisma.parking.groupBy({ by: ['sector', 'isOccupied'], _count: { _all: true } }),
    prisma.parking.aggregate({ _max: { updatedAt: true } }),
  ]);

  const sectors = SECTORS.map((s) => {
    const occupied = grouped.find((g) => g.sector === s.id && g.isOccupied)?._count._all ?? 0;
    const available = grouped.find((g) => g.sector === s.id && !g.isOccupied)?._count._all ?? 0;
    return { ...s, total: occupied + available, occupied, available };
  });

  const total = sectors.reduce((n, s) => n + s.total, 0);
  const occupied = sectors.reduce((n, s) => n + s.occupied, 0);

  return {
    area: { ...AREA },
    total,
    available: total - occupied,
    occupied,
    lastUpdated: latest._max.updatedAt?.toISOString() ?? null,
    sectors,
  };
}
