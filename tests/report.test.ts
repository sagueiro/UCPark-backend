import { beforeEach, describe, expect, it } from 'vitest';
import { api, createUser, resetDb, tokenFor } from './helpers';

describe('report', () => {
  let dave = '';
  let nadia = '';
  let admin = '';

  beforeEach(async () => {
    await resetDb();
    await createUser('dave@student.ciputra.ac.id', 'USER', 'Dave Bryan');
    await createUser('nadia@student.ciputra.ac.id', 'USER', 'Nadia Putri');
    await createUser('admin@student.ciputra.ac.id', 'ADMIN', 'Admin');
    dave = await tokenFor('dave@student.ciputra.ac.id');
    nadia = await tokenFor('nadia@student.ciputra.ac.id');
    admin = await tokenFor('admin@student.ciputra.ac.id');
  });

  it('wajib login', async () => {
    expect((await api().get('/reports')).status).toBe(401);
  });

  it('buat report tanpa gambar + isMine + status awal Menunggu', async () => {
    const res = await api().post('/reports').set('Authorization', `Bearer ${dave}`)
      .field('title', 'Status slot belum sesuai').field('description', 'Slot B-12 sudah terisi.');
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ author: 'Dave Bryan', status: 'Menunggu', isMine: true, timeAgo: 'Baru saja', imageUrl: null });

    const asNadia = await api().get('/reports').set('Authorization', `Bearer ${nadia}`);
    expect(asNadia.body.total).toBe(1);
    expect(asNadia.body.reports[0].isMine).toBe(false);
  });

  it('judul & deskripsi wajib', async () => {
    const res = await api().post('/reports').set('Authorization', `Bearer ${dave}`).field('title', '');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Judul report wajib diisi.');
  });

  it('upload gambar png ok, file lain ditolak', async () => {
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
    const ok = await api().post('/reports').set('Authorization', `Bearer ${dave}`)
      .field('title', 'Ada foto').field('description', 'lihat foto')
      .attach('image', png, { filename: 'a.png', contentType: 'image/png' });
    expect(ok.status).toBe(201);
    expect(ok.body.imageUrl).toMatch(/\/uploads\/.+\.png$/);

    const bad = await api().post('/reports').set('Authorization', `Bearer ${dave}`)
      .field('title', 'x').field('description', 'y')
      .attach('image', Buffer.from('hello'), { filename: 'a.txt', contentType: 'text/plain' });
    expect(bad.status).toBe(400);
  });

  it('status hanya bisa diubah admin; hapus hanya pemilik/admin', async () => {
    const created = await api().post('/reports').set('Authorization', `Bearer ${dave}`)
      .field('title', 't').field('description', 'd');
    const id = created.body.id;

    expect((await api().patch(`/reports/${id}/status`).set('Authorization', `Bearer ${dave}`).send({ status: 'SELESAI' })).status).toBe(403);
    const ok = await api().patch(`/reports/${id}/status`).set('Authorization', `Bearer ${admin}`).send({ status: 'DIPROSES' });
    expect(ok.body.status).toBe('Diproses');

    expect((await api().delete(`/reports/${id}`).set('Authorization', `Bearer ${nadia}`)).status).toBe(403);
    expect((await api().delete(`/reports/${id}`).set('Authorization', `Bearer ${dave}`)).status).toBe(204);
    expect((await api().get(`/reports/${id}`).set('Authorization', `Bearer ${dave}`)).status).toBe(404);
  });
});
