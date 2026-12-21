# Website Resmi PD IPM Kabupaten Jember

Portal web resmi **Pimpinan Daerah Ikatan Pelajar Muhammadiyah (PD IPM) Kabupaten Jember** yang dibangun dengan Next.js (App Router), Tailwind CSS, Drizzle ORM (SQLite/LibSQL siap Turso & Vercel), serta autentikasi Google OAuth (NextAuth).

---

## V2.0 — Direktori PC dan PR

- Buka `/direktori` untuk mencari nama pimpinan atau sekolah, memilih kecamatan di peta, dan menyaring daftar berdasarkan tingkat atau cabang induk. Detail publik ada di `/direktori/[id]`. Hasil pencarian portal dan sitemap hanya menyertakan entri yang ditampilkan.
- Admin mengelola data dari `/admin/direktori`. Entri baru dimulai sebagai draf. Periksa nama lengkap, tingkat PC atau PR, kecamatan, dan cabang induk. Gunakan hanya alamat sekretariat dan kontak organisasi yang boleh diumumkan. Jangan memasukkan alamat rumah atau kontak pribadi pelajar.
- Aktifkan **Tampilkan di direktori publik** untuk menerbitkan. Matikan pilihan tersebut untuk menyimpan draf. Sebelum menghapus cabang, pindahkan atau lepaskan semua hubungan ranting. Cabang dengan ranting publik tidak dapat disembunyikan.
- Peta memakai batas kecamatan yang disederhanakan. Angka menunjukkan jumlah hasil pencarian, bukan koordinat sekretariat. Titik merah hanya muncul jika admin mengisi kedua koordinat desimal. Kecamatan ranting pada referensi awal dapat mengikuti cabang induknya. Entri tanpa kecamatan masih tersedia lewat pencarian.
- Angka pada direktori menghitung entri publik. Statistik beranda tetap mengikuti Profil Organisasi. Data awal merupakan referensi sebagian jaringan dan tidak membuktikan kepengurusan aktif. Akun ganda yang merujuk pada nama pimpinan yang sama digabung. Periksa data dengan pengurus sebelum peluncuran.
- Daftar awal disimpan di `src/lib/directory.ts`. Tabel `directory_units` menyimpan entri tambahan dan perubahan admin, termasuk penanda penghapusan agar referensi yang dihapus tidak muncul lagi. Tabel dibuat saat penyimpanan pertama jika belum tersedia. Database memerlukan izin pembuatan tabel atau migrasi skema terlebih dahulu. Tidak perlu menjalankan seed ulang.

### Rujukan direktori

- [PD IPM Kabupaten Jember di My IPM](https://my.ipm.or.id/user/pdipmkabupatenjember) dan daftar ranting [Wuluhan](https://my.ipm.or.id/user/pcipmwuluhan), [Tempurejo](https://my.ipm.or.id/user/pcipmtempurejo), [Rambipuji](https://my.ipm.or.id/user/pcipmrambipuji), serta [Watukebo](https://my.ipm.or.id/user/pcipmwatukebo).
- Pemetaan wilayah tambahan merujuk pada [Desa Paleran](https://ppid-desa.jemberkab.go.id/index.php/desa/paleran), [MA Muhammadiyah 1](https://www.mamusa.sch.id/p/identitas-sekolah.html), [Cakru](https://my.ipm.or.id/user/pcipmcakru), dan [SMA Muhammadiyah 3](https://referensi.data.kemendikdasmen.go.id/pendidikan/npsn/20523799).
- Peta bersumber dari [Indonesia GeoJSON oleh feiferry](https://github.com/feiferry/indonesia_geojson/tree/main/geojson_shp_kecamatan_simple), disaring untuk Kabupaten Jember dan dikonversi menjadi jalur SVG di `src/lib/jember-map.json`. Peta ini untuk navigasi direktori, bukan penentuan batas resmi.

## V1.3

- Admin dapat menetapkan peran Editor melalui Kelola Pengguna. Menu Meja redaksi menampilkan berita dan opini yang perlu ditinjau, dijadwalkan, atau telah terbit. Editor tidak dapat mengelola pengguna, mengakses aduan, atau menghapus tulisan milik orang lain.
- Pilih tanggal dan jam WIB di editor lalu klik Jadwalkan terbit. Publikasi memakai publishedAt dan diperiksa pada setiap permintaan. Halaman yang sudah terbuka perlu dimuat ulang. Mengatur jadwal baru untuk tulisan yang telah tayang menyembunyikannya hingga waktu tersebut. Untuk membatalkan, simpan sebagai draf.

- Menu **Statistik redaksi** di /dashboard/statistik menampilkan tayangan kumulatif dari berita dan opini yang masih terbit. Penulis melihat tulisan sendiri, admin dapat memilih cakupan seluruh penulis. Angka mencakup pembacaan berulang dan bukan ukuran pengunjung unik.
- Pilih teks lalu gunakan tombol format. Estimasi durasi membaca memakai 200 kata per menit. Tag berulang dirapikan saat disimpan.
- Pustaka sampul mengambil hingga 60 URL gambar unik dari artikel yang dapat dikelola akun.
- Riwayat menyimpan 10 versi sebelumnya sejak pembaruan artikel melalui editor. Pemulihan menyalin isi ke formulir dan penyimpanan lokal. Status persetujuan tidak dipulihkan.
- Tabel article_revisions dan indeksnya dibuat saat riwayat pertama diakses atau artikel pertama kali diubah. Akun database memerlukan izin pembuatan tabel dan indeks pada tahap itu. Tidak perlu melakukan seed ulang.

## V1.2

Beranda baru, pencarian lintas konten di `/cari`, tema gelap untuk halaman publik, progres membaca, dan daftar populer. Kalender di `/agenda/kalender` mengikuti WIB. Galeri di `/galeri` memakai sampul publikasi dan tautan YouTube dalam artikel atau deskripsi agenda terbit. Video dimuat setelah dipilih.

## V1.1

- Berita, opini, dan agenda ditampilkan per 12 entri. Status agenda mengikuti tanggal akhir (inklusif) dalam WIB. Tanpa tanggal akhir, agenda dianggap berlangsung satu hari.
- Editor menyimpan salinan di browser per akun dan artikel. Satu akun memiliki satu slot untuk artikel baru. Gunakan satu tab per naskah. Gunakan **Simpan Draft** untuk menyimpan di server. Salinan lokal bisa tetap ada setelah keluar dari akun, jadi hindari perangkat bersama.
- Dashboard menampilkan tiga hasil peninjauan terbaru saat dibuka. Notifikasi ini tidak dikirim lewat email.
- Tiket aduan baru hanya disimpan di browser jika pengguna memilihnya. Tiket lama dapat dihapus melalui daftar tiket pada perangkat.
- Unggahan gambar statis JPG, PNG, dan WebP dibatasi 3 MB dan 25 megapiksel. Server mengonversi gambar menjadi WebP dengan sisi terpanjang maksimal 1920 piksel. Gambar eksternal tetap dimuat langsung dari sumbernya.
- Login demo hanya untuk server pengembangan lokal. Jalankan dengan `npm run dev -- -H 127.0.0.1` dan gunakan data contoh terpisah. Jangan membuka akses jaringan untuk mode ini.

### Pemeriksaan sebelum rilis

Jalankan `npm test`, `npm run lint -- --max-warnings 0`, lalu `npm run build`. Gunakan database uji untuk pemeriksaan berikut.

1. Masuk sebagai kontributor, tulis naskah, muat ulang, pulihkan salinan, lalu ajukan ke admin.
2. Gunakan browser terpisah untuk meminta revisi sebagai admin. Periksa tautan dan catatan revisi pada dashboard penulis. Ajukan ulang, setujui, lalu buka artikel dari halaman publik.
3. Kirim aduan contoh. Pastikan tiket belum tersimpan sampai pengguna memilih penyimpanan di perangkat.
4. Periksa navigasi halaman dengan lebih dari 12 entri dan periksa agenda lintas hari pada tanggal terakhir.

## Fitur Utama

1. **Halaman Publik PD IPM Kabupaten Jember**
   - **Beranda** (`/`): Sorotan berita utama, berita gerakan terbaru, mimbar opini pelajar, kalender agenda mendatang, dan ringkasan visi organisasi.
   - **Profil Organisasi** (`/profil`): Visi, misi, sejarah singkat, Bidang Pengurus Harian dan 10 bidang gerakan PD IPM Jember, struktur pimpinan dinamis, dan kontak sekretariat.
   - **Berita Gerakan** (`/berita` & `/berita/[slug]`): Filter kategori, pencarian, jumlah pembaca, dan profil penulis.
   - **Opini Pelajar** (`/opini` & `/opini/[slug]`): Kanal esai dan gagasan pelajar dengan tipografi baca editorial (`Lora`).
   - **Agenda Kegiatan** (`/agenda` & `/agenda/[slug]`): Tab *Berlangsung & Akan Datang*, *Selesai*, dan *Semua Agenda* lengkap dengan lokasi, narahubung, dan tautan pendaftaran.
   - **Profil Penulis / Pimpinan** (`/penulis/[id]`): Biodata pimpinan dan daftar karya tulisan yang telah tayang.

2. **Login Akun Google & Manajemen Peran (User, Editor, Admin)**
   - Tiga peran tersedia, yaitu User (USER), Editor (EDITOR), dan Admin (ADMIN).
   - Setiap akun Google yang baru masuk otomatis aktif sebagai **User** tanpa perlu menunggu persetujuan Admin, dan dapat langsung menulis berita/opini serta mengajukan agenda.
   - **Kelola Pengguna**: Admin dapat mendaftarkan akun lebih awal atau menetapkan peran User, Editor, atau Admin melalui `/admin/pengguna`.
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

Saat menjalankan `npm run dev` dengan `NEXTAUTH_URL=http://localhost:3000` dan `ENABLE_DEV_LOGIN="true"` di `.env.local`, halaman `/login` menyediakan akses cepat pengujian lokal untuk dua peran (`ADMIN` & `USER`):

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
