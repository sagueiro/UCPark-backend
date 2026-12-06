# API UCPark-Backend

Base URL: `http://localhost:3000` (emulator: `http://10.0.2.2:3000`). Dokumentasi interaktif: `/docs`.
Semua error berbentuk `{ "error": "pesan", "details": [...] }`.

Import `docs/UCPark-Backend.postman_collection.json` ke Postman. Request Login/Register otomatis menyimpan `token` ke variabel koleksi.

## Tabel
| Tabel | Isi |
|---|---|
| `users` | id, fullName, email (unik), passwordHash (bcrypt), role (`USER`/`ADMIN`) |
| `parking` | 1 baris = 1 slot: code (`A03`), letter, number, sector (`utara`/`samping`/`depan`), isOccupied |
| `reports` | title, description, imageUrl, status (`MENUNGGU`/`DIPROSES`/`SELESAI`), userId -> users |

## Auth
| Method | Path | Keterangan |
|---|---|---|
| POST | `/auth/register` | `{fullName, email, password, confirmPassword?}` — email wajib `@student.ciputra.ac.id`, sandi min. 8 |
| POST | `/auth/login` | `{email, password}` -> `{token, user}` |
| GET | `/auth/me` | profil (JWT) |
| PATCH | `/auth/me` | `{fullName}` — email tidak bisa diubah |

## Parking (baca: API key **atau** JWT; tulis: ADMIN)
| Method | Path | Keterangan |
|---|---|---|
| GET | `/api/slots` | `[{code, is_occupied}]` — dipakai `ParkingAPI.kt` |
| GET | `/parking/summary` | `{area, total, available, occupied, lastUpdated, sectors[]}` |
| GET | `/parking/sectors` | total/terisi/kosong per sektor |
| GET | `/parking/slots?sector=&letter=&status=kosong\|terisi` | daftar + hitungan |
| GET | `/parking/slots/:code` | detail slot |
| PATCH | `/parking/slots/:code` | ADMIN `{isOccupied: boolean}` |
| POST | `/parking/slots/:code/toggle` | ADMIN, balik hijau <-> merah |

## Report (semua butuh JWT)
| Method | Path | Keterangan |
|---|---|---|
| GET | `/reports` | `{total, reports[]}` terbaru dulu; tiap item: `author, timeAgo, title, description, status, isMine, imageUrl` |
| POST | `/reports` | `multipart/form-data`: `title`, `description`, `image` (JPG/PNG maks 5 MB, opsional) |
| GET | `/reports/:id` | detail |
| PATCH | `/reports/:id/status` | ADMIN `{status}` |
| DELETE | `/reports/:id` | pemilik atau ADMIN |
