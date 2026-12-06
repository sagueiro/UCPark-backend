import { beforeEach, describe, expect, it } from 'vitest';
import { api, createUser, resetDb, seedSlots, tokenFor } from './helpers';

describe('parking', () => {
  beforeEach(async () => {
    await resetDb();
    await seedSlots();
    await createUser('admin@student.ciputra.ac.id', 'ADMIN', 'Admin');
    await createUser('dave@student.ciputra.ac.id');
  });

  it('/api/slots format Android + bisa pakai API key', async () => {
    const res = await api().get('/api/slots').set('Authorization', 'Bearer test-key');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(284);
    expect(res.body[0]).toEqual({ code: 'A01', is_occupied: true });
    expect(res.body.find((s: { code: string }) => s.code === 'A03').is_occupied).toBe(false);
  });

  it('/api/slots tanpa kredensial -> 401', async () => {
    expect((await api().get('/api/slots')).status).toBe(401);
  });

  it('/parking/summary menghitung kosong, terisi, total, dan per sektor', async () => {
    const res = await api().get('/parking/summary').set('Authorization', 'Bearer test-key');
    expect(res.body.total).toBe(284);
    expect(res.body.available).toBe(2);
    expect(res.body.occupied).toBe(282);
    expect(res.body.sectors.map((s: { total: number }) => s.total)).toEqual([200, 68, 16]);
  });

  it('filter status & sektor', async () => {
    const res = await api().get('/parking/slots?status=kosong').set('Authorization', 'Bearer test-key');
    expect(res.body.total).toBe(2);
    const sec = await api().get('/parking/slots?sector=depan').set('Authorization', 'Bearer test-key');
    expect(sec.body.total).toBe(16);
  });

  it('hanya admin yang boleh ubah slot', async () => {
    const user = await tokenFor('dave@student.ciputra.ac.id');
    const admin = await tokenFor('admin@student.ciputra.ac.id');
    const denied = await api().patch('/parking/slots/A03').set('Authorization', `Bearer ${user}`).send({ isOccupied: true });
    expect(denied.status).toBe(403);
    const apiKey = await api().patch('/parking/slots/A03').set('Authorization', 'Bearer test-key').send({ isOccupied: true });
    expect(apiKey.status).toBe(401);
    const ok = await api().patch('/parking/slots/A03').set('Authorization', `Bearer ${admin}`).send({ isOccupied: true });
    expect(ok.status).toBe(200);
    expect(ok.body.isOccupied).toBe(true);
    const toggled = await api().post('/parking/slots/A03/toggle').set('Authorization', `Bearer ${admin}`);
    expect(toggled.body.isOccupied).toBe(false);
  });

  it('kode slot tidak valid -> 400, tidak ada -> 404', async () => {
    const h = { Authorization: 'Bearer test-key' };
    expect((await api().get('/parking/slots/ZZ9').set(h)).status).toBe(400);
    expect((await api().get('/parking/slots/A99').set(h)).status).toBe(404);
  });
});
