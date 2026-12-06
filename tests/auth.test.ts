import { beforeEach, describe, expect, it } from 'vitest';
import { api, createUser, resetDb, tokenFor } from './helpers';

describe('auth', () => {
  beforeEach(resetDb);

  it('register sukses -> 201 + token', async () => {
    const res = await api().post('/auth/register').send({
      fullName: 'Dave Bryan', email: 'Dave@student.ciputra.ac.id',
      password: 'password123', confirmPassword: 'password123',
    });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.email).toBe('dave@student.ciputra.ac.id');
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('register menolak email non-kampus', async () => {
    const res = await api().post('/auth/register').send({
      fullName: 'X', email: 'x@gmail.com', password: 'password123',
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('@student.ciputra.ac.id');
  });

  it('register menolak password < 8 & konfirmasi beda', async () => {
    const short = await api().post('/auth/register').send({
      fullName: 'X', email: 'x@student.ciputra.ac.id', password: '123',
    });
    expect(short.body.error).toBe('Kata sandi minimal 8 karakter.');
    const diff = await api().post('/auth/register').send({
      fullName: 'X', email: 'x@student.ciputra.ac.id', password: 'password123', confirmPassword: 'beda12345',
    });
    expect(diff.body.error).toBe('Konfirmasi kata sandi tidak sama.');
  });

  it('register email dobel -> 409', async () => {
    await createUser('dave@student.ciputra.ac.id');
    const res = await api().post('/auth/register').send({
      fullName: 'Dave', email: 'dave@student.ciputra.ac.id', password: 'password123',
    });
    expect(res.status).toBe(409);
  });

  it('login benar & salah', async () => {
    await createUser('dave@student.ciputra.ac.id');
    const ok = await api().post('/auth/login').send({ email: 'dave@student.ciputra.ac.id', password: 'password123' });
    expect(ok.status).toBe(200);
    const bad = await api().post('/auth/login').send({ email: 'dave@student.ciputra.ac.id', password: 'salah12345' });
    expect(bad.status).toBe(401);
    expect(bad.body.error).toBe('Email kampus atau kata sandi tidak sesuai.');
  });

  it('/auth/me butuh token, dan PATCH mengubah nama', async () => {
    await createUser('dave@student.ciputra.ac.id', 'USER', 'Dave Bryan');
    expect((await api().get('/auth/me')).status).toBe(401);
    const token = await tokenFor('dave@student.ciputra.ac.id');
    const res = await api().patch('/auth/me').set('Authorization', `Bearer ${token}`).send({ fullName: 'Dave B.' });
    expect(res.status).toBe(200);
    expect(res.body.fullName).toBe('Dave B.');
    const empty = await api().patch('/auth/me').set('Authorization', `Bearer ${token}`).send({ fullName: '  ' });
    expect(empty.status).toBe(400);
  });
});
