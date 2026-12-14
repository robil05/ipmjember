# Website Resmi PD IPM Kabupaten Jember

Portal web resmi **Pimpinan Daerah Ikatan Pelajar Muhammadiyah (PD IPM) Kabupaten Jember** yang dibangun dengan Next.js (App Router), Tailwind CSS, Drizzle ORM (SQLite/LibSQL siap Turso & Vercel), serta autentikasi Google OAuth (NextAuth).

---

## Fitur Utama

1. **Halaman Publik PD IPM Kabupaten Jember**
   - **Beranda** (`/`): Sorotan berita utama, berita gerakan terbaru, mimbar opini pelajar, kalender agenda mendatang, dan ringkasan visi organisasi.
   - **Profil Organisasi** (`/profil`): Visi, misi, sejarah singkat, Bidang Pengurus Harian dan 10 bidang gerakan PD IPM Jember, struktur pimpinan dinamis, dan kontak sekretariat.
   - **Berita Gerakan** (`/berita` & `/berita/[slug]`): Filter kategori, pencarian, jumlah pembaca, dan profil penulis.
   - **Opini Pelajar** (`/opini` & `/opini/[slug]`): Kanal esai dan gagasan pelajar dengan tipografi baca editorial (`Lora`).
   - **Agenda Kegiatan** (`/agenda` & `/agenda/[slug]`): Tab *Akan Datang*, *Selesai*, dan *Semua Agenda* lengkap dengan lokasi, narahubung, dan tautan pendaftaran.
   - **Profil Penulis / Pimpinan** (`/penulis/[id]`): Biodata pimpinan dan daftar karya tulisan yang telah tayang.

2. **Login Akun Google & Manajemen Peran (User & Admin)**
   - Sistem login disederhanakan menjadi 2 peran: **User** (`USER`) dan **Admin** (`ADMIN`).
   - Setiap akun Google yang baru masuk otomatis aktif sebagai **User** tanpa perlu menunggu persetujuan Admin, dan dapat langsung menulis berita/opini serta mengajukan agenda.
   - **Kelola Pengguna**: Admin dapat mendaftarkan akun lebih awal atau mengubah peran antara `USER` dan `ADMIN` melalui `/admin/pengguna`.
   - **Profil Saya** (`/profil-saya`): Setiap akun yang masuk dapat mengelola nama, jabatan, bidang, asal pimpinan, bio, WhatsApp, Instagram, dan foto profil.

3. **Alur Persetujuan Konten (Approval Workflow)**
   - Akun **User** dapat langsung menulis **Berita**, **Opini Pelajar**, dan mengajukan **Agenda Kegiatan** melalui `/dashboard`.
   - User hanya dapat menyimpan sebagai **Draft** (`DRAFT`) atau **Mengajukan ke Admin** (`PENDING`) — sistem di server menolak segala upaya publikasi langsung oleh non-Admin.
   - **Admin** meninjau antrean di `/admin` dengan modal pratinjau penuh, lalu memilih **Setujui & Tayangkan** (`PUBLISHED`) atau **Minta Revisi** (`REJECTED`) disertai catatan perbaikan.
   - Jika suatu tulisan yang sudah tayang diedit ulang oleh User, statusnya otomatis kembali menjadi `PENDING` untuk verifikasi ulang Admin.

---

## Cara Menjalankan di Lokal

1. Pastikan dependensi terpasang:
   ```bash
   npm install
   ```
2. Salin `.env.example` menjadi `.env.local` (jika belum ada) dan lengkapi variabel lingkungan:
   ```bash
   cp .env.example .env.local
   ```
3. Buat tabel database lokal (`./data/ipm-jember.db`) dan isi data awal PD IPM Jember:
   ```bash
   npm run db:push
   npm run db:seed
   ```
4. Jalankan server development:
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000).

---

## Panduan Konfigurasi Login Google (Google Cloud Console)

Agar tombol **"Masuk dengan Akun Google"** aktif secara penuh:

1. Buka [Google Cloud Console](https://console.cloud.google.com/) dan buat atau pilih *Project*.
2. Masuk ke menu **APIs & Services → OAuth consent screen**:
   - Pilih **External** (atau Internal jika memakai Google Workspace organisasi).
   - Isi nama aplikasi (misal: `Portal PD IPM Kabupaten Jember`), email dukungan, dan simpan.
3. Masuk ke menu **APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   - Application type: **Web application**
   - Authorized JavaScript origins:
     - `http://localhost:3000` (lokal)
     - `https://domain-anda.vercel.app` (produksi)
   - Authorized redirect URIs:
     - `http://localhost:3000/api/auth/callback/google` (lokal)
     - `https://domain-anda.vercel.app/api/auth/callback/google` (produksi)
4. Salin **Client ID** dan **Client Secret** ke `.env.local`:
   ```env
   GOOGLE_CLIENT_ID="isi-client-id-anda.apps.googleusercontent.com"
   GOOGLE_CLIENT_SECRET="isi-client-secret-anda"
   ADMIN_EMAILS="email-ketua@gmail.com,email-sekretaris@gmail.com"
   ```
5. Siapa pun yang email-nya tercantum pada `ADMIN_EMAILS` otomatis ditetapkan sebagai **Admin PD IPM** saat pertama kali login dengan Google.

---

## Akun Uji Coba Lokal (Dev Login)

Selama `ENABLE_DEV_LOGIN="true"` di `.env.local`, halaman `/login` menyediakan akses cepat pengujian lokal untuk dua peran (`ADMIN` & `USER`):

- **Admin PD IPM**: `admin@ipmjember.or.id`
- **User**: `pip@ipmjember.or.id`

> **Penting untuk Produksi:** Pastikan `ENABLE_DEV_LOGIN="false"` (atau hapus variabelnya) saat website di-deploy ke server publik/Vercel agar login hanya menggunakan Google OAuth.

---

## Panduan Deploy ke Vercel + Turso (LibSQL)

Karena Vercel bersifat *serverless* (tidak menyimpan file SQLite lokal secara permanen), gunakan database **Turso** (LibSQL) yang kompatibel langsung dengan skema Drizzle proyek ini serta **Vercel Blob** untuk unggahan gambar:

1. Buat database baru di [Turso](https://turso.tech/) dan ambil `DATABASE_URL` (`libsql://...turso.io`) serta `DATABASE_AUTH_TOKEN`.
2. Jalankan migrasi skema & seed ke Turso dari komputer Anda (PowerShell):
   ```powershell
   $env:DATABASE_URL="libsql://..."
   $env:DATABASE_AUTH_TOKEN="..."
   npm run db:push
   npm run db:seed
   ```
   *(Di Linux/macOS Bash, jalankan `DATABASE_URL="libsql://..." DATABASE_AUTH_TOKEN="..." npm run db:push && ... npm run db:seed`.)*
3. Hubungkan repositori GitHub ke **Vercel** lalu aktifkan **Vercel Blob Storage** dari menu **Storage → Create → Blob** (variabel `BLOB_READ_WRITE_TOKEN` otomatis ditambahkan ke proyek).
4. Pastikan seluruh *Environment Variables* berikut terisi di **Project Settings → Environment Variables**:
   - `DATABASE_URL`
   - `DATABASE_AUTH_TOKEN`
   - `NEXTAUTH_URL` (contoh: `https://ipmjember.or.id` atau sementara `https://nama-proyek.vercel.app`)
   - `NEXTAUTH_SECRET` (string acak 32+ karakter)
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `ADMIN_EMAILS`
   - `ENABLE_DEV_LOGIN="false"`
   - `BLOB_READ_WRITE_TOKEN` *(otomatis dari Vercel Blob Storage)*
5. **Hubungkan Domain Kustom**:
   - Buka **Vercel → Project → Settings → Domains → Add** dan masukkan domain organisasi Anda (misal `ipmjember.or.id`).
   - Tambahkan DNS record (`A` untuk `@` dan `CNAME` untuk `www`) di panel registrar/DNS domain sesuai nilai yang ditampilkan Vercel, lalu tunggu propagasi DNS selesai (SSL/HTTPS aktif otomatis).
6. **Perbarui Google OAuth untuk Domain Produksi**:
   - Di Google Cloud Console → **Credentials → OAuth 2.0 Client ID**, tambahkan `https://domain-anda` pada *Authorized JavaScript origins* dan `https://domain-anda/api/auth/callback/google` pada *Authorized redirect URIs*.
   - Pastikan `NEXTAUTH_URL` di Vercel sesuai domain produksi lalu lakukan **Redeploy**.
