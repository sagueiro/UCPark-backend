# PostgreSQL + pgAdmin 4 untuk UCPark-Backend

(Android tidak pernah terhubung ke PostgreSQL langsung. Alurnya: Android -> backend (port 3000) -> PostgreSQL. pgAdmin hanya untuk kamu melihat/mengelola isi database.)

## 1. Install PostgreSQL (sudah termasuk pgAdmin 4)
1. Download installer Windows dari postgresql.org/download/windows (EDB).
2. Saat install, biarkan komponen **PostgreSQL Server** dan **pgAdmin 4** tercentang.
3. Isi password untuk user `postgres` dan **catat**. Port biarkan `5432`.

## 2. Buat database di pgAdmin 4
1. Buka pgAdmin 4, masukkan master password pgAdmin kalau diminta.
2. Di panel kiri: Servers -> PostgreSQL xx (masukkan password `postgres`).
3. Klik kanan **Databases** -> Create -> Database... -> isi nama `ucpark` -> Save.
4. Ulangi untuk database test: `ucpark_test`.

## 3. Isi `.env`
Buka file `.env` di folder backend, ganti `GANTI_PASSWORD` dengan password postgres kamu:
```
DATABASE_URL="postgresql://postgres:PASSWORDMU@localhost:5432/ucpark?schema=public"
TEST_DATABASE_URL="postgresql://postgres:PASSWORDMU@localhost:5432/ucpark_test?schema=public"
```
Kalau password punya karakter khusus, encode: `@` -> `%40`, `#` -> `%23`, `/` -> `%2F`, `:` -> `%3A`.

## 4. Jalankan backend
```powershell
pnpm install
pnpm db:setup     # membuat 3 tabel + mengisi 284 slot + akun demo
pnpm dev
```

## 5. Lihat datanya di pgAdmin 4
Databases -> ucpark -> Schemas -> public -> Tables. Akan ada `users`, `parking`, `reports` (+ `_prisma_migrations`).
Klik kanan tabel -> View/Edit Data -> All Rows. Kalau tabel belum muncul, klik kanan Tables -> Refresh.

Contoh: buka `parking`, ubah `isOccupied` slot A03 jadi true, Save (F6). Dalam 5 detik angka di app Android ikut berubah.
Atau lewat Query Tool: `SELECT COUNT(*) FILTER (WHERE "isOccupied" = false) AS kosong FROM parking;`

## Masalah umum
- `P1000 / authentication failed`: password di `.env` salah.
- `P1001 can't reach database server`: service PostgreSQL belum jalan (Windows Services -> postgresql-x64-xx -> Start) atau port bukan 5432.
- `P1003 database ucpark does not exist`: belum membuat database di langkah 2.
