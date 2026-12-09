# Aplikasi Media Sosial Sederhana (React + Go + MySQL)

Kerangka project aplikasi media sosial sederhana berbasis **React (Vite + TypeScript + Tailwind CSS)** untuk frontend, **Go (Gin + `database/sql` SQL eksplisit)** untuk backend, dan **MySQL / MariaDB** sesuai ERD pada `erd/project basis data.drawio` (halaman `Ilham medsos`).

## Struktur Direktori

```text
.
├── database/
│   ├── schema.sql           # DDL 6 tabel (users, profiles, posts, likes, comments, chats)
│   └── seed.sql             # Data awal opsional (password: "password")
├── backend/                 # REST API Go + Gin + database/sql (MySQL)
│   ├── cmd/server/main.go
│   ├── internal/
│   │   ├── config/          # Konfigurasi environment
│   │   ├── database/        # Koneksi & pool MySQL
│   │   ├── middleware/      # JWT Auth & CORS
│   │   ├── models/          # Struct model & DTO request
│   │   ├── repository/      # Query SQL eksplisit (JOIN, TX, UPSERT, soft delete)
│   │   ├── handlers/        # HTTP handlers Gin
│   │   └── routes/          # Definisi endpoint /api
│   ├── .env.example
│   └── go.mod
├── frontend/                # SPA React + TypeScript + Tailwind CSS
│   ├── src/
│   │   ├── api/             # Fetch client & wrapper endpoint
│   │   ├── components/      # Navbar, PostCard
│   │   ├── context/         # AuthContext (JWT state)
│   │   ├── pages/           # Feed, Login, Register, Profile, Chat
│   │   └── types/           # TypeScript interfaces
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts       # Proxy /api -> http://localhost:8080
├── erd/
│   └── project basis data.drawio
└── docker-compose.yml       # Opsional: jalankan MySQL 8.0 via Docker
```

## Prasyarat

- **Go** 1.24+
- **Node.js** 20+ & **npm**
- **MySQL 8.0+** atau **MariaDB 10.4+** (lokal / XAMPP / Laragon / Docker)

## Cara Menjalankan

### 1. Siapkan Database MySQL

**Opsi A — MySQL / MariaDB Lokal (XAMPP / Laragon / service lokal):**
```bash
mysql -u root -p < database/schema.sql
# Opsional: isi data contoh
mysql -u root -p < database/seed.sql
```

**Opsi B — Docker Compose:**
```bash
docker compose up -d
```
*(Otomatis membuat database `medsos_db` dan mengimpor `schema.sql` serta `seed.sql`.)*

### 2. Jalankan Backend (Go + Gin)

```bash
cd backend
cp .env.example .env
# Sesuaikan DB_USER, DB_PASS, DB_NAME, JWT_SECRET di backend/.env
go mod tidy
go run ./cmd/server
```
Server backend aktif di `http://localhost:8080` (cek `GET http://localhost:8080/api/health`).

### 3. Jalankan Frontend (React + Vite)

Buka terminal baru:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Aplikasi frontend aktif di `http://localhost:5173`. Request ke `/api/*` otomatis diteruskan ke `http://localhost:8080` lewat proxy Vite.

## Daftar Endpoint API

| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/health` | Publik | Cek status server & koneksi MySQL |
| `POST` | `/api/auth/register` | Publik | Daftar user + buat profil dalam 1 transaksi SQL |
| `POST` | `/api/auth/login` | Publik | Login via username/email, mengembalikan JWT |
| `GET` | `/api/auth/me` | JWT | Data user & profil yang sedang login |
| `GET` | `/api/users` | JWT | Daftar user lain (untuk memilih lawan chat) |
| `GET` | `/api/profiles/:username` | Publik | Lihat profil publik berdasarkan username |
| `PUT` | `/api/profiles/me` | JWT | Update biodata user & UPSERT profil |
| `GET` | `/api/posts` | Opsional | Feed postingan aktif + jumlah like & komentar |
| `POST` | `/api/posts` | JWT | Buat postingan baru |
| `DELETE` | `/api/posts/:id` | JWT | Soft delete postingan milik sendiri (`deleted_at`) |
| `POST` | `/api/posts/:id/like` | JWT | Toggle like/unlike postingan |
| `GET` | `/api/posts/:id/comments` | Publik | Daftar komentar pada suatu postingan |
| `POST` | `/api/posts/:id/comments` | JWT | Tambah komentar baru |
| `GET` | `/api/chats/:userId` | JWT | Riwayat chat antara user login & `userId` |
| `POST` | `/api/chats` | JWT | Kirim pesan chat ke user lain |
