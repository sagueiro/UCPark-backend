/**
 * Cermin dari ParkingLayout.kt di frontend Android.
 * Total: 284 slot (A-H @25, I-K @17, L @11, M @6, N-O @8)
 */
export interface SlotGroup {
  letter: string;
  total: number;
  sector: SectorId;
}

export type SectorId = 'utara' | 'samping' | 'depan';

export const AREA = {
  id: 'lapangan_basket',
  name: 'UC Parkiran Lapangan Basket',
  shortName: 'Lapangan Basket',
  badge: 'LB',
} as const;

export const SECTORS: { id: SectorId; name: string; range: string }[] = [
  { id: 'utara', name: 'Utara', range: 'A-H' },
  { id: 'samping', name: 'Samping lapangan', range: 'I-M' },
  { id: 'depan', name: 'Depan Lapangan', range: 'N-O' },
];

export const GROUPS: SlotGroup[] = [
  { letter: 'A', total: 25, sector: 'utara' },
  { letter: 'B', total: 25, sector: 'utara' },
  { letter: 'C', total: 25, sector: 'utara' },
  { letter: 'D', total: 25, sector: 'utara' },
  { letter: 'E', total: 25, sector: 'utara' },
  { letter: 'F', total: 25, sector: 'utara' },
  { letter: 'G', total: 25, sector: 'utara' },
  { letter: 'H', total: 25, sector: 'utara' },
  { letter: 'I', total: 17, sector: 'samping' },
  { letter: 'J', total: 17, sector: 'samping' },
  { letter: 'K', total: 17, sector: 'samping' },
  { letter: 'L', total: 11, sector: 'samping' },
  { letter: 'M', total: 6, sector: 'samping' },
  { letter: 'N', total: 8, sector: 'depan' },
  { letter: 'O', total: 8, sector: 'depan' },
];

export const TOTAL_SLOTS = GROUPS.reduce((sum, g) => sum + g.total, 0);

export function codeOf(letter: string, number: number): string {
  return letter + String(number).padStart(2, '0');
}

/** Slot yang kosong di data dummy frontend (sisanya terisi). */
export const DEFAULT_EMPTY_CODES = new Set([
  'A03', 'A10', 'A17', 'A24', 'B06', 'B13', 'B20',
  'C02', 'C09', 'C16', 'C23', 'D05', 'D12', 'D19',
  'E01', 'E08', 'E15', 'E22', 'F04', 'F11', 'F18', 'F25',
  'G07', 'G14', 'G21', 'H03', 'H10', 'H17', 'H24',
  'I06', 'I13', 'J03', 'J10', 'J17', 'K07', 'K14',
  'L04', 'L11', 'N06', 'O06',
]);
