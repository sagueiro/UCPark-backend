import { describe, expect, it } from 'vitest';
import { api } from './helpers';

describe('cors', () => {
  it('preflight mengizinkan method yang dikonfigurasi', async () => {
    const res = await api()
      .options('/auth/login')
      .set('Origin', 'http://localhost:5173')
      .set('Access-Control-Request-Method', 'POST');
    expect(res.status).toBe(204);
    expect(res.headers['access-control-allow-methods']).toContain('PATCH');
  });
  it('route tidak dikenal -> 404 JSON', async () => {
    const res = await api().get('/tidak-ada');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Route not found');
  });
});
