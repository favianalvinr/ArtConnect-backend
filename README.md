# ArtConnect Backend API

Backend untuk platform ArtConnect menggunakan Node.js, Express, Sequelize, dan PostgreSQL.

Base URL (default): `http://localhost:3000`

---

## 1. Autentikasi & Role

### Register
- **POST** `/api/auth/register`
- **Body (JSON)**:
```json
{
  "name": "User Satu",
  "email": "user1@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```
- **Respons**: 201, data user baru.

### Login
- **POST** `/api/auth/login`
- **Body (JSON)**:
```json
{
  "email": "user1@example.com",
  "password": "password123"
}
```
- **Respons**:
```json
{
  "message": "Login berhasil",
  "token": "<JWT>",
  "user": {
    "id": 1,
    "name": "User Satu",
    "avatar": "...",
    "role": "user" | "admin"
  }
}
```

### Logout
- **POST** `/api/auth/logout`
- Hanya mengembalikan pesan, klien yang menghapus token di sisi mereka.

### Verify Token
- **GET** `/api/auth/verify`
- **Header**: `Authorization: Bearer <token>`
- **Respons**:
```json
{ "message": "Token valid", "userId": 1 }
```

### Endpoint Khusus Admin (contoh)
- **GET** `/api/auth/admin/test`
- **Header**: `Authorization: Bearer <token_admin>`
- Hanya bisa diakses jika `role` di JWT = `admin`.

---

## 2. User, Profil & Portofolio

### Lihat Profil Sendiri
- **GET** `/api/users/me`
- **Header**: `Authorization: Bearer <token>`
- **Respons**:
```json
{
  "id": 1,
  "name": "User Satu",
  "email": "user1@example.com",
  "bio": "...",
  "avatar": "...",
  "role": "user"
}
```

### Edit Profil Sendiri
- **PUT** `/api/users/me`
- **Header**: `Authorization: Bearer <token>`
- **Body (JSON)** – semua opsional, hanya yang dikirim yang akan diupdate:
```json
{
  "name": "Nama Baru",
  "bio": "Bio baru",
  "avatar": "https://example.com/avatar.png"
}
```

### Lihat Profil User Lain
- **GET** `/api/users/:id`
- **Respons** (tanpa email/role):
```json
{
  "id": 2,
  "name": "User Lain",
  "bio": "...",
  "avatar": "..."
}
```

### Lihat Portofolio User (Karya Milik User)
- **GET** `/api/users/:id/arts`
- Mengembalikan array `Artworks` milik user tersebut.

---

## 3. Karya (Artworks)

### Upload Karya Baru
- **POST** `/api/arts`
- **Header**:
  - `Authorization: Bearer <token>`
- **Body**: `form-data`
  - `title` (Text) – wajib
  - `description` (Text)
  - `category` (Text, jika digunakan di frontend)
  - `imageUrl` (File) – wajib, di-upload via Cloudinary
- **Respons**:
```json
{
  "message": "karya berhasil diunggah",
  "art": { ... }
}
```

### Lihat Semua Karya
- **GET** `/api/arts`
- **Respons**: array karya dengan include user pemilik.

### Lihat Detail Karya
- **GET** `/api/arts/:id`

### Edit Karya (Hanya Pemilik)
- **PUT** `/api/arts/:id`
- **Header**: `Authorization: Bearer <token>`
- **Body (JSON)**, contoh:
```json
{
  "title": "Judul Baru",
  "description": "Deskripsi baru"
}
```

### Hapus Karya (Hanya Pemilik)
- **DELETE** `/api/arts/:id`
- **Header**: `Authorization: Bearer <token>`

---

## 4. Like Karya

### Like Karya
- **POST** `/api/arts/:id/like`
- **Header**: `Authorization: Bearer <token>`
- **Respons**:
  - Pertama kali:
    ```json
    { "message": "karya berhasil di-like" }
    ```
  - Jika sudah pernah:
    ```json
    { "message": "karya sudah di-like sebelumnya" }
    ```

### Unlike Karya
- **DELETE** `/api/arts/:id/like`
- **Header**: `Authorization: Bearer <token>`
- **Respons**:
```json
{ "message": "like berhasil dihapus" }
```

---

## 5. Komentar Karya

### Lihat Komentar Karya
- **GET** `/api/arts/:id/comments`
- **Respons**: array komentar untuk karya tersebut.

### Tambah Komentar
- **POST** `/api/arts/:id/comments`
- **Header**: `Authorization: Bearer <token>`
- **Body (JSON)**:
```json
{ "content": "Komentar saya" }
```

### Hapus Komentar
- **DELETE** `/api/arts/:artId/comments/:commentId`
- **Header**: `Authorization: Bearer <token>`
- Hanya pemilik komentar atau admin yang bisa menghapus.

---

## 6. Event (Pameran)

### Buat Event Baru
- **POST** `/api/events`
- **Header**: `Authorization: Bearer <token>` (penyelenggara)
- **Body**: `form-data`
  - `title` (Text) – wajib
  - `description` (Text)
  - `date` (Text, misal `2025-12-20`)
  - `location` (Text)
  - `price` (Text / number)
  - `organizerName` (Text)
  - `imageUrl` (File) – gambar poster event

### Lihat Semua Event
- **GET** `/api/events`
- Mengembalikan array event + data organizer.

### Lihat Detail Event
- **GET** `/api/events/:id`
- Mengembalikan:
  - data event
  - `organizer` (User penyelenggara)
  - `artworks`: daftar karya yang terkait dengan event tersebut.

### Edit Event (Hanya Penyelenggara)
- **PUT** `/api/events/:id`
- **Header**: `Authorization: Bearer <token>`
- **Body (JSON)**: field yang ingin diubah.

### Hapus Event (Hanya Penyelenggara)
- **DELETE** `/api/events/:id`
- **Header**: `Authorization: Bearer <token>`

---

## 7. Pendaftaran Event (Registrasi)

### Daftar ke Event
- **POST** `/api/events/:id/register`
- **Header**: `Authorization: Bearer <token>`
- **Respons**:
  - Jika berhasil daftar pertama kali:
    ```json
    { "message": "berhasil mendaftar ke event", "registration": { ... } }
    ```
  - Jika sudah terdaftar:
    ```json
    { "message": "kamu sudah terdaftar di event ini" }
    ```

### Batalkan Pendaftaran Event
- **DELETE** `/api/events/:id/register`
- **Header**: `Authorization: Bearer <token>`
- **Respons**:
```json
{ "message": "berhasil membatalkan pendaftaran event" }
```

### Lihat Daftar Peserta Event
- **GET** `/api/events/:id/registrations`
- **Header**: `Authorization: Bearer <token>`
- Hanya **admin** atau **organizer event** yang boleh mengakses.
- **Respons**: array registrasi + user (id, name, email).

---

## 8. Karya di Dalam Event (Detail Event Lanjutan)

### Tambah Karya ke Event
- **POST** `/api/events/:id/artworks`
- **Header**: `Authorization: Bearer <token_admin_atau_organizer>`
- **Body (JSON)**:
```json
{ "artId": 10 }
```
- `artId` = ID karya yang ingin dimasukkan ke event.

### Lihat Event + Karya di Dalamnya
- **GET** `/api/events/:id`
- Field `artworks` di response menunjukkan daftar karya dalam event tersebut.

---

## 9. Catatan Testing (Postman)

1. **Login** → ambil `token`.
2. Setiap endpoint yang butuh auth, tambahkan header:
   - `Authorization: Bearer <token>`
3. Untuk upload gambar (`/api/arts`, `/api/events`), gunakan **Body = form-data** dan set field file `imageUrl` sebagai **File**.
4. Untuk endpoint lain yang memakai body JSON, gunakan **Body = raw, JSON**.

---

## 10. Setup Singkat

1. Install dependency:
```bash
npm install
```
2. Pastikan PostgreSQL jalan, buat database sesuai `.env`, dan jalankan `database.sql` + tabel tambahan (ArtLikes, ArtComments, EventRegistrations, EventArtworks).
3. Jalankan server:
```bash
npm start
```
4. Test API dengan Postman menggunakan dokumentasi di atas.
