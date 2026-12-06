const json = (schema: unknown) => ({ 'application/json': { schema } });
const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const err = (description: string) => ({ description, content: json(ref('ErrorResponse')) });
const secured = [{ bearerAuth: [] }];
const readable = [{ bearerAuth: [] }]; // API key ATAU JWT, dua-duanya lewat Bearer

const codeParam = {
  name: 'code', in: 'path', required: true,
  schema: { type: 'string', example: 'A03' },
};
const idParam = {
  name: 'id', in: 'path', required: true,
  schema: { type: 'integer', example: 1 },
};

export const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'UCPark-Backend',
    version: '1.0.0',
    description:
      'API UC Park (Universitas Ciputra Surabaya).\n\n' +
      '**Cara login di Swagger / Postman:** panggil `POST /auth/login`, salin `token`, lalu klik **Authorize**.\n\n' +
      'Endpoint data parkir (baca) juga menerima API key statis dari `.env` (`API_KEY`) lewat header `Authorization: Bearer <API_KEY>`.',
  },
  servers: [{ url: 'http://localhost:3000', description: 'Lokal' }],
  tags: [
    { name: 'Auth' }, { name: 'Parking' }, { name: 'Report' }, { name: 'Android' },
  ],
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer' } },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: { error: { type: 'string' }, details: { type: 'array', items: { type: 'object' } } },
        required: ['error'],
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'integer' }, fullName: { type: 'string' }, email: { type: 'string' },
          role: { type: 'string', enum: ['USER', 'ADMIN'] }, createdAt: { type: 'string', format: 'date-time' },
        },
      },
      AuthResponse: {
        type: 'object',
        properties: { token: { type: 'string' }, user: ref('User') },
      },
      RegisterRequest: {
        type: 'object', required: ['fullName', 'email', 'password'],
        properties: {
          fullName: { type: 'string', example: 'Dave Bryan' },
          email: { type: 'string', example: 'dave@student.ciputra.ac.id' },
          password: { type: 'string', example: 'password123' },
          confirmPassword: { type: 'string', example: 'password123' },
        },
      },
      LoginRequest: {
        type: 'object', required: ['email', 'password'],
        properties: {
          email: { type: 'string', example: 'dave@student.ciputra.ac.id' },
          password: { type: 'string', example: 'password123' },
        },
      },
      SlotDTO: {
        type: 'object',
        description: 'Sama dengan ParkingSlotDTO.kt di Android',
        properties: { code: { type: 'string', example: 'A03' }, is_occupied: { type: 'boolean' } },
      },
      Slot: {
        type: 'object',
        properties: {
          id: { type: 'integer' }, code: { type: 'string', example: 'A03' },
          letter: { type: 'string', example: 'A' }, number: { type: 'integer', example: 3 },
          sector: { type: 'string', enum: ['utara', 'samping', 'depan'] },
          isOccupied: { type: 'boolean' }, updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Sector: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'utara' }, name: { type: 'string', example: 'Utara' },
          range: { type: 'string', example: 'A-H' }, total: { type: 'integer', example: 200 },
          occupied: { type: 'integer', example: 171 }, available: { type: 'integer', example: 29 },
        },
      },
      ParkingSummary: {
        type: 'object',
        properties: {
          area: {
            type: 'object',
            properties: {
              id: { type: 'string' }, name: { type: 'string', example: 'UC Parkiran Lapangan Basket' },
              shortName: { type: 'string', example: 'Lapangan Basket' }, badge: { type: 'string', example: 'LB' },
            },
          },
          total: { type: 'integer', example: 284 },
          available: { type: 'integer', example: 39 },
          occupied: { type: 'integer', example: 245 },
          lastUpdated: { type: 'string', format: 'date-time', nullable: true },
          sectors: { type: 'array', items: ref('Sector') },
        },
      },
      Report: {
        type: 'object',
        properties: {
          id: { type: 'integer' }, author: { type: 'string', example: 'Dave Bryan' },
          timeAgo: { type: 'string', example: '20 menit lalu' },
          title: { type: 'string', example: 'Status slot belum sesuai' },
          description: { type: 'string' },
          status: { type: 'string', enum: ['Menunggu', 'Diproses', 'Selesai'] },
          isMine: { type: 'boolean' },
          imageUrl: { type: 'string', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  },
  paths: {
    '/auth/register': {
      post: {
        tags: ['Auth'], summary: 'Daftar akun (email harus @student.ciputra.ac.id)',
        requestBody: { required: true, content: json(ref('RegisterRequest')) },
        responses: { 201: { description: 'Akun dibuat', content: json(ref('AuthResponse')) }, 400: err('Validasi gagal'), 409: err('Email sudah terdaftar') },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'], summary: 'Masuk',
        requestBody: { required: true, content: json(ref('LoginRequest')) },
        responses: { 200: { description: 'Berhasil', content: json(ref('AuthResponse')) }, 400: err('Validasi gagal'), 401: err('Email/kata sandi salah') },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'], summary: 'Profil saya', security: secured,
        responses: { 200: { description: 'OK', content: json(ref('User')) }, 401: err('Belum login') },
      },
      patch: {
        tags: ['Auth'], summary: 'Edit nama lengkap (email tidak bisa diubah)', security: secured,
        requestBody: { required: true, content: json({ type: 'object', properties: { fullName: { type: 'string', example: 'Dave B.' } } }) },
        responses: { 200: { description: 'OK', content: json(ref('User')) }, 400: err('Nama kosong') },
      },
    },
    '/api/slots': {
      get: {
        tags: ['Android'], summary: 'Semua slot (format ParkingSlotDTO untuk Retrofit)', security: readable,
        responses: { 200: { description: 'OK', content: json({ type: 'array', items: ref('SlotDTO') }) }, 401: err('Belum login / API key salah') },
      },
    },
    '/parking/summary': {
      get: {
        tags: ['Parking'], summary: 'Ringkasan: slot kosong, terisi, total + per sektor', security: readable,
        responses: { 200: { description: 'OK', content: json(ref('ParkingSummary')) } },
      },
    },
    '/parking/sectors': {
      get: {
        tags: ['Parking'], summary: 'Daftar sektor (Utara / Samping lapangan / Depan Lapangan)', security: readable,
        responses: { 200: { description: 'OK', content: json({ type: 'array', items: ref('Sector') }) } },
      },
    },
    '/parking/slots': {
      get: {
        tags: ['Parking'], summary: 'Daftar slot (bisa difilter)', security: readable,
        parameters: [
          { name: 'sector', in: 'query', schema: { type: 'string', enum: ['utara', 'samping', 'depan'] } },
          { name: 'letter', in: 'query', schema: { type: 'string', example: 'A' } },
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['kosong', 'terisi'] } },
        ],
        responses: {
          200: {
            description: 'OK',
            content: json({
              type: 'object',
              properties: {
                total: { type: 'integer' }, available: { type: 'integer' }, occupied: { type: 'integer' },
                slots: { type: 'array', items: ref('Slot') },
              },
            }),
          },
        },
      },
    },
    '/parking/slots/{code}': {
      get: {
        tags: ['Parking'], summary: 'Detail satu slot', security: readable, parameters: [codeParam],
        responses: { 200: { description: 'OK', content: json(ref('Slot')) }, 404: err('Tidak ada') },
      },
      patch: {
        tags: ['Parking'], summary: 'Set slot terisi/kosong (ADMIN)', security: secured, parameters: [codeParam],
        requestBody: { required: true, content: json({ type: 'object', required: ['isOccupied'], properties: { isOccupied: { type: 'boolean', example: false } } }) },
        responses: { 200: { description: 'OK', content: json(ref('Slot')) }, 403: err('Bukan admin'), 404: err('Tidak ada') },
      },
    },
    '/parking/slots/{code}/toggle': {
      post: {
        tags: ['Parking'], summary: 'Balik status slot hijau <-> merah (ADMIN)', security: secured, parameters: [codeParam],
        responses: { 200: { description: 'OK', content: json(ref('Slot')) }, 403: err('Bukan admin') },
      },
    },
    '/reports': {
      get: {
        tags: ['Report'], summary: 'Semua report terbaru', security: secured,
        responses: { 200: { description: 'OK', content: json({ type: 'object', properties: { total: { type: 'integer' }, reports: { type: 'array', items: ref('Report') } } }) } },
      },
      post: {
        tags: ['Report'], summary: 'Buat report (multipart/form-data)', security: secured,
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object', required: ['title', 'description'],
                properties: {
                  title: { type: 'string', example: 'Slot terisi tapi terlihat kosong' },
                  description: { type: 'string', example: 'Slot B-12 di Lapangan Basket sudah terisi...' },
                  image: { type: 'string', format: 'binary', description: 'Opsional. JPG/PNG maks 5 MB' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Dibuat', content: json(ref('Report')) }, 400: err('Validasi gagal') },
      },
    },
    '/reports/{id}': {
      get: {
        tags: ['Report'], summary: 'Detail report', security: secured, parameters: [idParam],
        responses: { 200: { description: 'OK', content: json(ref('Report')) }, 404: err('Tidak ada') },
      },
      delete: {
        tags: ['Report'], summary: 'Hapus report (pemilik / admin)', security: secured, parameters: [idParam],
        responses: { 204: { description: 'Terhapus' }, 403: err('Bukan milikmu'), 404: err('Tidak ada') },
      },
    },
    '/reports/{id}/status': {
      patch: {
        tags: ['Report'], summary: 'Ubah status report (ADMIN)', security: secured, parameters: [idParam],
        requestBody: { required: true, content: json({ type: 'object', required: ['status'], properties: { status: { type: 'string', enum: ['MENUNGGU', 'DIPROSES', 'SELESAI'] } } }) },
        responses: { 200: { description: 'OK', content: json(ref('Report')) }, 403: err('Bukan admin') },
      },
    },
  },
} as const;
