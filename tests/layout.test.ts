import { describe, expect, it } from 'vitest';
import { DEFAULT_EMPTY_CODES, GROUPS, TOTAL_SLOTS, codeOf } from '../src/parking-layout';
import { timeAgo } from '../src/utils/time-ago';

describe('parking layout (harus sama dengan ParkingLayout.kt)', () => {
  it('total 284 slot dan 15 baris huruf', () => {
    expect(TOTAL_SLOTS).toBe(284);
    expect(GROUPS).toHaveLength(15);
  });
  it('format kode slot', () => {
    expect(codeOf('A', 3)).toBe('A03');
    expect(codeOf('L', 11)).toBe('L11');
  });
  it('slot kosong default valid semua', () => {
    for (const code of DEFAULT_EMPTY_CODES) {
      const g = GROUPS.find((x) => x.letter === code[0])!;
      expect(Number(code.slice(1))).toBeLessThanOrEqual(g.total);
    }
  });
});

describe('timeAgo', () => {
  const now = new Date('2026-12-06T12:00:00Z');
  it('format bahasa Indonesia', () => {
    expect(timeAgo(new Date(now.getTime() - 5_000), now)).toBe('Baru saja');
    expect(timeAgo(new Date(now.getTime() - 20 * 60_000), now)).toBe('20 menit lalu');
    expect(timeAgo(new Date(now.getTime() - 60 * 60_000), now)).toBe('1 jam lalu');
    expect(timeAgo(new Date(now.getTime() - 3 * 86_400_000), now)).toBe('3 hari lalu');
  });
});
