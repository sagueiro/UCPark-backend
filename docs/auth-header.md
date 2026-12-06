# Header Authorization

Semua memakai `Authorization: Bearer <nilai>`:

- **JWT user** (dari `/auth/login`): untuk semua endpoint, termasuk `/auth/me`, `/reports`, dan aksi admin.
- **API key statis** (`API_KEY` di `.env`): hanya untuk endpoint baca data parkir (`/api/slots`, `/parking/summary`, `/parking/sectors`, `/parking/slots`). Ini yang dipakai `APIKeyInterceptor` Android sebelum user login.

Token JWT berlaku 7 hari (`JWT_EXPIRES_IN`). Ganti `JWT_SECRET` sebelum deploy.
