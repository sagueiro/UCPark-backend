# Menyambungkan UCPark-Backend ke Android Studio (UCPark)

Backend ini dibuat mengikuti kode frontend di repo `elbertkayne/UCPark` (branch `seann`):

| Di Android | Di backend |
|---|---|
| `ParkingAPI.getSlots()` -> `GET api/slots` | `GET /api/slots` -> `[{ "code": "A03", "is_occupied": false }]` (284 slot, persis `ParkingSlotDTO`) |
| `ServiceLocator.BASE_URL = http://10.0.2.2:3000/` | server jalan di port `3000` |
| `APIKeyInterceptor("ISI_API_KEY")` | isi dengan `API_KEY` dari `.env` (default `ucpark-dev-key`) |
| `ParkingLayout` (A–O, total 284) | `src/parking-layout.ts` (sama persis) |
| `AuthViewModel` (login/register/edit nama, domain `@student.ciputra.ac.id`, sandi min. 8) | `/auth/register`, `/auth/login`, `/auth/me` (aturan & pesan error sama) |
| `ParkingReport(author, timeAgo, title, description, status, isMine)` | `/reports` (field sama + `id`, `imageUrl`) |

## Langkah (±5 menit)

### 1. Jalankan backend
```bash
pnpm install
pnpm db:setup      # generate prisma, buat database, isi 284 slot + akun demo
pnpm dev
```
Cek `http://localhost:3000/docs` (Swagger) terbuka.

### 2. Manifest Android (`AndroidManifest.xml`)
Tambahkan permission **di atas** tag `<application>`, dan atribut `usesCleartextTraffic` **di dalam** tag `<application>`:
```xml
<uses-permission android:name="android.permission.INTERNET" />

<application
    android:usesCleartextTraffic="true"
    ... >
```
(`usesCleartextTraffic` perlu karena backend lokal pakai `http://`, bukan `https://`.)

### 3. Alamat server (`ServiceLocator.kt`)
- **Emulator Android Studio**: `http://10.0.2.2:3000/` (sudah benar).
- **HP asli** (satu Wi-Fi dengan laptop): `http://<IP-LAPTOP>:3000/`, contoh `http://192.168.1.10:3000/`. Cek IP dengan `ipconfig` (Windows). Izinkan port 3000 di Windows Firewall.

Ubah juga:
```kotlin
private const val USE_DUMMY_DATA = false          // <- dari true
.addInterceptor(APIKeyInterceptor("ucpark-dev-key")) // <- sama dengan API_KEY di .env
```

### 4. Salin file dari folder `android-integration/`
| File | Tujuan |
|---|---|
| `ApiModels.kt` | `app/src/main/java/com/vp/ucpark/data/dto/` (baru) |
| `ParkingAPI.kt` | timpa `data/remote/ParkingAPI.kt` |
| `APIKeyInterceptor.kt` | timpa `data/remote/APIKeyInterceptor.kt` (sekarang pakai JWT setelah login) |
| `SlotsToArea.kt` | `data/repository/` (baru) |

### 5. Bikin angka Beranda & Area ikut backend
`ParkingViewModel` kamu sudah refresh `/api/slots` tiap 5 detik. Tapi `BerandaScreen` dan `AreaScreen` masih memakai `ParkingRepository.area` (data dummy). Ganti sumbernya dengan hasil dari slot backend:

```kotlin
// AreaScreen.kt (dan sama di BerandaScreen.kt)
import com.vp.ucpark.data.repository.toParkingArea

@Composable
fun AreaScreen(viewModel: ParkingViewModel, onBack: () -> Unit = {}, onOpenDirection: () -> Unit = {}) {
    val state by viewModel.uiState.collectAsState()
    val area = state.slots.toParkingArea()          // <- ganti baris "ParkingRepository.area.collectAsState()"
    AreaScreen(area = area, onOpenMap = onOpenDirection, onOpenSector = { onOpenDirection() }, parkingViewModel = viewModel)
}
```
Hasilnya: "N kosong • M terisi • TOTAL", angka per sektor (Utara / Samping lapangan / Depan Lapangan) dan denah slot semua dari database.

### 6. Login, daftar, report (opsional, ganti dummy di ViewModel)
Setelah `register`/`login` sukses simpan token:
```kotlin
val res = ServiceLocator.parkingApi.login(LoginRequest(email, password))
TokenStore.token = res.token          // dipakai otomatis oleh interceptor
// saat logout:
TokenStore.token = null
```
Membuat report dengan gambar (opsional):
```kotlin
val text = "text/plain".toMediaType()
val part = uri?.let {
    val bytes = context.contentResolver.openInputStream(it)!!.readBytes()
    MultipartBody.Part.createFormData("image", "report.jpg", bytes.toRequestBody("image/jpeg".toMediaType()))
}
api.createReport(title.toRequestBody(text), description.toRequestBody(text), part)
```
Pesan error dari backend selalu `{ "error": "..." }`. Contoh membacanya di `safeCall`:
```kotlin
catch (e: HttpException) {
    val msg = runCatching {
        Gson().fromJson(e.response()?.errorBody()?.string(), ErrorDTO::class.java).error
    }.getOrNull()
    ApiResult.Error(msg ?: "Server bermasalah (kode ${e.code()})")
}
```

## Akun bawaan (dari `pnpm db:seed`)
| Email | Sandi | Role |
|---|---|---|
| `dave@student.ciputra.ac.id` | `password123` | USER (sama dengan dummy di app) |
| `admin@student.ciputra.ac.id` | `admin12345` | ADMIN (boleh ubah slot & status report) |

Kalau sudah di-seed, sebagian slot sengaja kosong (40 slot) sesuai data dummy app.

## Troubleshooting
- **"Tidak bisa terhubung ke server"**: backend belum jalan, URL salah, atau lupa `usesCleartextTraffic`/`INTERNET`.
- **401 di `/api/slots`**: `APIKeyInterceptor("...")` tidak sama dengan `API_KEY` di `.env`.
- **HP asli tidak connect**: pakai IP laptop (bukan `10.0.2.2`), satu Wi-Fi, firewall port 3000 dibuka.
