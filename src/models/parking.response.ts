import type { Parking } from '@prisma/client';

/** Format PERSIS sama dengan ParkingSlotDTO.kt di Android (snake_case). */
export interface SlotDtoResponse {
  code: string;
  is_occupied: boolean;
}

export interface SlotResponse {
  id: number;
  code: string;
  letter: string;
  number: number;
  sector: string;
  isOccupied: boolean;
  updatedAt: string;
}

export interface SectorSummary {
  id: string;
  name: string;
  range: string;
  total: number;
  occupied: number;
  available: number;
}

export interface ParkingSummaryResponse {
  area: { id: string; name: string; shortName: string; badge: string };
  total: number;
  available: number;
  occupied: number;
  lastUpdated: string | null;
  sectors: SectorSummary[];
}

export const toSlotDto = (p: Parking): SlotDtoResponse => ({
  code: p.code,
  is_occupied: p.isOccupied,
});

export const toSlotResponse = (p: Parking): SlotResponse => ({
  id: p.id,
  code: p.code,
  letter: p.letter,
  number: p.number,
  sector: p.sector,
  isOccupied: p.isOccupied,
  updatedAt: p.updatedAt.toISOString(),
});
