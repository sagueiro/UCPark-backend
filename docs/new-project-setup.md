# Setup dari nol

```bash
cd UCPark-Backend
pnpm install            # (npm install juga bisa)
cp .env.example .env    # sudah disediakan; ubah JWT_SECRET & API_KEY
pnpm db:setup              # prisma generate + buat DB + seed 284 slot & akun demo
pnpm dev                # http://localhost:3000
```

Perintah lain: `pnpm test`, `pnpm build && pnpm start`, `pnpm db:reset` (hapus semua data lalu seed ulang: jalankan `pnpm db:seed` setelahnya), `pnpm prisma studio` (lihat isi tabel).

Database: PostgreSQL. Panduan lengkap install + pgAdmin 4: `docs/postgres-pgadmin.md`.
