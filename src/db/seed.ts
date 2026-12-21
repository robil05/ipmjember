import "./load-env";
import { eq, notInArray } from "drizzle-orm";
import { ensureDocumentsTable } from "./documents";
import { ensureOrgProfileStatsColumns } from "./org-profile";
import { db } from "./index";
import { agendas, articles, documents, orgProfile, users } from "./schema";

async function seed() {
  const now = new Date();
  const daysAgo = (days: number) =>
    new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  const daysFromNow = (days: number, hour = 8, minute = 0) => {
    const d = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    d.setHours(hour, minute, 0, 0);
    return d;
  };

  console.log("Menjalankan seed data PD IPM Kabupaten Jember...");

  await ensureOrgProfileStatsColumns();

  await db
    .insert(orgProfile)
    .values({
      id: "pd-ipm-jember",
      name: "Pimpinan Daerah Ikatan Pelajar Muhammadiyah Kabupaten Jember",
      shortName: "PD IPM Kab. Jember",
      periode: "Periode Musyda XXIV (2026–2028)",
      tagline: "Nuun, walqalami wama yasturun — Pelajar Jember Berkemajuan",
      about:
        "Pimpinan Daerah Ikatan Pelajar Muhammadiyah (PD IPM) Kabupaten Jember merupakan organisasi otonom Muhammadiyah di tingkat kabupaten yang menghimpun, membina, dan menggerakkan pelajar Muhammadiyah di seluruh sekolah, madrasah, dan cabang IPM se-Kabupaten Jember.",
      vision:
        "Terwujudnya pelajar Muslim Kabupaten Jember yang berakhlak mulia, berilmu, kritis, kreatif, serta menjadi pelopor gerakan dakwah dan literasi yang berkemajuan.",
      mission: [
        "1. Menguatkan sistem perkaderan Taruna Melati yang berkarakter dan membumi di setiap PC dan PR IPM se-Kabupaten Jember.",
        "2. Menghidupkan budaya literasi, kajian keilmuan, dan penulisan opini pelajar sebagai nafas gerakan ilmu.",
        "3. Mengembangkan dakwah pelajar yang menggembirakan, inklusif, dan adaptif terhadap perkembangan teknologi digital.",
        "4. Memelopori aksi kepedulian sosial, pelestarian lingkungan hidup, dan advokasi hak-hak pelajar yang ramah anak.",
      ].join("\n"),
      history:
        "Berdiri sebagai bagian tak terpisahkan dari sejarah Ikatan Pelajar Muhammadiyah sejak 18 Juli 1961, PD IPM Kabupaten Jember terus tumbuh mendampingi Pimpinan Cabang dan Pimpinan Ranting di berbagai kecamatan mulai dari Sumbersari, Patrang, Kaliwates, Ambulu, Wuluhan, Balung, hingga Tanggul. Dari rahim perkaderan IPM Jember lahir kader pelopor, pelangsung, dan penyempurna amanah Muhammadiyah.",
      address:
        "Gedung Dakwah Muhammadiyah Kabupaten Jember, Jl. Bondoyudo No. 11, Patrang, Kabupaten Jember, Jawa Timur 68111",
      email: "sekretariat@ipmjember.or.id",
      phone: "+62 852-3400-1961",
      instagram: "@pdipmjember",
      youtube: "PD IPM Jember Official",
      kaderAktif: "500+",
      pimpinanCabang: "12",
      pimpinanRanting: "30+",
      updatedAt: now,
    })
    .onConflictDoNothing();

  await db
    .update(orgProfile)
    .set({ periode: "Periode Musyda XXIV (2026–2028)" })
    .where(eq(orgProfile.periode, "Periode Musyda XXIV (2024–2026)"));

  const seedUsers = [
    {
      id: "user-admin-fauzan",
      email: "admin@ipmjember.or.id",
      name: "Ahmad Fauzan Al-Farisi",
      image: null,
      role: "ADMIN" as const,
      jabatan: "Ketua Umum",
      bidang: "Bidang Pengurus Harian",
      asalPimpinan: "PD IPM Kabupaten Jember",
      bio: "Pelajar dan aktivis dakwah Muhammadiyah asal Jember yang fokus pada penguatan ekosistem kaderisasi pelajar, tata kelola organisasi digital, dan kolaborasi antar-ranting se-Tapal Kuda.",
      phone: "085234001961",
      instagram: "@fauzanalfarisi.id",
      isActive: true,
      showInLeadership: true,
      leadershipOrder: 1,
      createdAt: daysAgo(60),
      updatedAt: now,
    },
    {
      id: "user-pimpinan-nabila",
      email: "sekretaris@ipmjember.or.id",
      name: "Nabila Zahra Putri",
      image: null,
      role: "USER" as const,
      jabatan: "Sekretaris Umum",
      bidang: "Bidang Pengurus Harian",
      asalPimpinan: "PD IPM Kabupaten Jember",
      bio: "Mengawal tertib administrasi organisasi, dokumentasi persidangan, dan pendampingan administrasi Pimpinan Cabang serta Pimpinan Ranting IPM di Kabupaten Jember.",
      phone: "085234001962",
      instagram: "@nabilazahra.ipm",
      isActive: true,
      showInLeadership: true,
      leadershipOrder: 2,
      createdAt: daysAgo(58),
      updatedAt: now,
    },
    {
      id: "user-pimpinan-rafi",
      email: "pip@ipmjember.or.id",
      name: "Muhammad Rafi Pratama",
      image: null,
      role: "USER" as const,
      jabatan: "Ketua Bidang PIP",
      bidang: "Bidang Pengkajian Ilmu Pengetahuan (PIP)",
      asalPimpinan: "PD IPM Kabupaten Jember",
      bio: "Penggiat komunitas baca pelajar dan jurnalisme muda Jember. Aktif menulis esai pendidikan, literasi digital, serta menginisiasi Lingkar Pena Pelajar Muhammadiyah.",
      phone: "085234001963",
      instagram: "@rafipratama.pip",
      isActive: true,
      showInLeadership: true,
      leadershipOrder: 3,
      createdAt: daysAgo(55),
      updatedAt: now,
    },
    {
      id: "user-pimpinan-aisyah",
      email: "perkaderan@ipmjember.or.id",
      name: "Siti Aisyah Rahmawati",
      image: null,
      role: "USER" as const,
      jabatan: "Ketua Bidang Perkaderan",
      bidang: "Bidang Perkaderan",
      asalPimpinan: "PD IPM Kabupaten Jember",
      bio: "Fasilitator Taruna Melati dan pendamping kader muda di sekolah-sekolah Muhammadiyah Kabupaten Jember. Percaya bahwa perkaderan yang hangat melahirkan pemimpin yang tangguh.",
      phone: "085234001964",
      instagram: "@aisyah.perkaderan",
      isActive: true,
      showInLeadership: true,
      leadershipOrder: 4,
      createdAt: daysAgo(52),
      updatedAt: now,
    },
    {
      id: "user-anggota-dimas",
      email: "kader@ipmjember.or.id",
      name: "Dimas Arya Saputra",
      image: null,
      role: "USER" as const,
      jabatan: "Anggota Kader",
      bidang: "Bidang Kajian Dakwah Islam (KDI)",
      asalPimpinan: "PC IPM Sumbersari",
      bio: "Kader aktif Pimpinan Cabang IPM Sumbersari yang sedang mempersiapkan kontribusi tulisan di portal pelajar PD IPM Jember.",
      phone: "085234001965",
      instagram: "@dimasarya.jbr",
      isActive: true,
      showInLeadership: false,
      leadershipOrder: 100,
      createdAt: daysAgo(15),
      updatedAt: now,
    },
  ];

  for (const u of seedUsers) {
    await db.insert(users).values(u).onConflictDoNothing();
  }

  await db.update(users).set({ role: "USER" }).where(notInArray(users.role, ["ADMIN","EDITOR","USER"]));

  const legacyBidangMigrations: Array<[string, string]> = [
    ["Pimpinan Harian", "Bidang Pengurus Harian"],
    ["Bidang Ipmawati", "Bidang Pengarusutamaan Gender (PUG)"],
    [
      "Bidang Pengembangan Kreativitas dan Kewirausahaan (PKK)",
      "Bidang Ekonomi Kreatif (Ekraf)",
    ],
    ["Bidang Apresiasi Seni, Budaya, dan Olahraga (ASBO)", "Bidang Seni Budaya"],
  ];
  for (const [legacyBidang, nextBidang] of legacyBidangMigrations) {
    await db
      .update(users)
      .set({ bidang: nextBidang })
      .where(eq(users.bidang, legacyBidang));
  }

  const seedArticles = [
    {
      id: "art-berita-1",
      type: "BERITA" as const,
      title:
        "PD IPM Kabupaten Jember Gelar Rakerda XXIV, Fokus Penguatan Ranting dan Gerakan Literasi Pelajar",
      slug: "pd-ipm-jember-gelar-rakerda-xxiv-penguatan-ranting-literasi",
      excerpt:
        "Rapat Kerja Daerah (Rakerda) PD IPM Jember resmi menetapkan empat program prioritas strategis untuk mengawal akselerasi dakwah pelajar di 21 Pimpinan Cabang dan Ranting.",
      content: `## Konsolidasi Gerakan Pelajar Jember

Pimpinan Daerah Ikatan Pelajar Muhammadiyah (PD IPM) Kabupaten Jember sukses menyelenggarakan **Rapat Kerja Daerah (Rakerda) XXIV** di Aula Gedung Dakwah Muhammadiyah Jember, Minggu lalu. Kegiatan ini dihadiri oleh seluruh jajaran pimpinan daerah serta delegasi Pimpinan Cabang (PC) dan Pimpinan Ranting (PR) IPM dari berbagai kecamatan di Kabupaten Jember.

Mengusung semangat *"Pelajar Berkemajuan, Menggerakkan Perubahan"*, forum musyawarah program kerja ini menjadi momentum menyelaraskan langkah seluruh bidang selama satu periode ke depan.

### Empat Fokus Strategis Periode Ini

Dalam sambutannya, Ketua Umum PD IPM Jember Ahmad Fauzan Al-Farisi menekankan bahwa kekuatan IPM terletak pada ranting-ranting sekolah yang hidup dan dekat dengan keseharian pelajar.

> "IPM tidak boleh hanya ramai di tingkat daerah. Ranting di SMP, MTs, SMA, SMK, dan MA Muhammadiyah se-Jember harus menjadi rumah tumbuh yang menyenangkan bagi bakat, iman, dan nalar kritis pelajar."

Beberapa program unggulan yang disepakati dalam Rakerda antara lain:

- **Turba & Pendampingan Ranting Terpadu**: Pendampingan administrasi dan perkaderan ke cabang dan ranting di wilayah Jember bagian selatan, timur, dan barat.
- **Lingkar Pena Pelajar Jember**: Wadah penulisan opini, buletin sekolah, dan majalah digital pelajar di bawah koordinasi Bidang PIP.
- **Standarisasi Taruna Melati I & II**: Kurikulum perkaderan yang memadukan penguatan ideologi Muhammadiyah dengan keterampilan kepemimpinan abad ke-21.
- **Gerakan Sekolah Hijau Pelajar**: Kolaborasi Bidang Lingkungan Hidup dengan sekolah Muhammadiyah untuk pengurangan sampah plastik sekali pakai.

Rakerda ditutup dengan penandatanganan komitmen bersama seluruh bidang agar setiap agenda kegiatan terpublikasi secara tertib melalui portal resmi PD IPM Kabupaten Jember.`,
      coverImage: "/images/banner-rakerda.svg",
      category: "Organisasi",
      tags: "Rakerda, PD IPM Jember, Konsolidasi, Program Kerja",
      status: "PUBLISHED" as const,
      featured: true,
      authorId: "user-pimpinan-nabila",
      reviewedById: "user-admin-fauzan",
      reviewNote: "Rilis resmi hasil Rakerda telah terverifikasi.",
      reviewedAt: daysAgo(12),
      publishedAt: daysAgo(12),
      views: 342,
      createdAt: daysAgo(13),
      updatedAt: daysAgo(12),
    },
    {
      id: "art-berita-2",
      type: "BERITA" as const,
      title:
        "Pelatihan Kader Taruna Melati I Zona Selatan Sukses Lahirkan 64 Kader Pelopor Baru",
      slug: "taruna-melati-i-zona-selatan-lahirkan-64-kader-pelopor",
      excerpt:
        "Sebanyak 64 pelajar dari Ambulu, Wuluhan, Balung, dan Puger mengikuti Pengkaderan Taruna Melati I selama tiga hari dengan materi keislaman, ke-IPM-an, dan kepemimpinan.",
      content: `## Regenerasi Kader di Jember Selatan

Bidang Perkaderan PD IPM Kabupaten Jember bersama PC IPM Zona Selatan menggelar **Perkaderan Taruna Melati I (TM I)** yang diikuti oleh 64 peserta dari berbagai Pimpinan Ranting se-Ambulu, Wuluhan, Balung, dan Kencong.

Kegiatan yang berlangsung selama tiga hari dua malam ini menghadirkan tim fasilitator daerah yang membimbing peserta melalui pendekatan dialogis, simulasi kepemimpinan, dan tadabur alam.

### Kurikulum yang Membumi

Ketua Bidang Perkaderan PD IPM Jember, Siti Aisyah Rahmawati, menyampaikan bahwa materi TM I dirancang agar tidak kaku dan relevan dengan tantangan pelajar hari ini.

- Pengenalan nilai dasar perjuangan dan khittah Ikatan Pelajar Muhammadiyah
- Retorika, manajemen forum, dan teknik kepemimpinan kolaboratif
- Etika bermedia sosial bagi pelajar Muslim berkemajuan
- Rencana Tindak Lanjut (RTL) pendirian komunitas belajar di masing-masing ranting

Pada malam pengukuhan, para peserta berkomitmen membentuk kelompok kajian rutin bulanan di sekolah masing-masing serta aktif menyuarakan gerakan anti-perundungan di lingkungan belajar.`,
      coverImage: "/images/banner-taruna-melati.svg",
      category: "Perkaderan",
      tags: "Taruna Melati, Perkaderan, Jember Selatan",
      status: "PUBLISHED" as const,
      featured: false,
      authorId: "user-pimpinan-aisyah",
      reviewedById: "user-admin-fauzan",
      reviewNote: null,
      reviewedAt: daysAgo(9),
      publishedAt: daysAgo(9),
      views: 218,
      createdAt: daysAgo(10),
      updatedAt: daysAgo(9),
    },
    {
      id: "art-berita-3",
      type: "BERITA" as const,
      title:
        "Bidang PIP Luncurkan Lingkar Baca dan Kelas Menulis Opini Pelajar se-Kabupaten Jember",
      slug: "bidang-pip-luncurkan-lingkar-baca-dan-kelas-menulis-opini",
      excerpt:
        "Menjawab tantangan rendahnya minat baca panjang di era media sosial, Bidang PIP PD IPM Jember membuka kelas kepenulisan rutin dan mimbar opini pelajar.",
      content: `## Menghidupkan Semangat Iqra dan Al-Qalam

Mengusung semboyan *"Nuun, walqalami wama yasturun"*, Bidang Pengkajian Ilmu Pengetahuan (PIP) PD IPM Kabupaten Jember resmi meluncurkan program **Lingkar Baca & Kelas Menulis Opini Pelajar**.

Peluncuran program ini dihadiri perwakilan tim literasi dari 15 sekolah Muhammadiyah serta pegiat perpustakaan komunitas di Kabupaten Jember.

### Dari Pembaca Menjadi Penulis Gagasan

Ketua Bidang PIP Muhammad Rafi Pratama menjelaskan bahwa setiap peserta akan mendapatkan pendampingan penyusunan esai populer, teknik riset sederhana, hingga penyuntingan naskah.

> "Pelajar tidak cukup hanya menjadi konsumen konten singkat di layar gawai. Kita harus melatih diri merumuskan gagasan utuh secara jernih dan bertanggung jawab."

Karya terbaik para peserta nantinya akan dimuat secara berkala pada kanal **Opini Pelajar** di website resmi PD IPM Kabupaten Jember setelah melalui proses kurasi dan persetujuan redaksi admin.`,
      coverImage: "/images/banner-literasi.svg",
      category: "Literasi & PIP",
      tags: "Literasi, PIP, Menulis, Pelajar Jember",
      status: "PUBLISHED" as const,
      featured: false,
      authorId: "user-pimpinan-rafi",
      reviewedById: "user-admin-fauzan",
      reviewNote: null,
      reviewedAt: daysAgo(6),
      publishedAt: daysAgo(6),
      views: 175,
      createdAt: daysAgo(7),
      updatedAt: daysAgo(6),
    },
    {
      id: "art-berita-4",
      type: "BERITA" as const,
      title:
        "Aksi Peduli Ekologi: Kader IPM Jember Tanam 300 Bibit Mangrove dan Bersih Pantai Payangan",
      slug: "aksi-peduli-ekologi-tanam-bibit-mangrove-pantai-payangan",
      excerpt:
        "Ratusan pelajar Muhammadiyah se-Jember bergotong royong menanam bibit pohon pesisir dan membersihkan kawasan Pantai Payangan sebagai wujud dakwah ekologis.",
      content: `## Dakwah Lingkungan dari Pesisir Jember

Sebagai bentuk kepedulian terhadap kelestarian pesisir selatan Jawa Timur, PD IPM Kabupaten Jember menginisiasi aksi **Pelajar Peduli Ekologi** di kawasan Pantai Payangan, Kecamatan Ambulu.

Sebanyak 300 bibit tanaman pesisir ditanam bersama relawan Muhammadiyah Disaster Management Center (MDMC) Jember, pembina sekolah, serta siswa-siswi SMA/SMK Muhammadiyah.

### Gerakan Kurangi Plastik Sekali Pakai

Selain penanaman bibit, para kader juga melakukan pemilahan sampah anorganik di sepanjang garis pantai serta mengampanyekan penggunaan botol minum guna ulang (tumbler) di setiap agenda kegiatan IPM.

Kegiatan ini diharapkan menjadi pemantik kesadaran bahwa menjaga alam merupakan amanah kekhalifahan yang harus dimulai sejak bangku sekolah.`,
      coverImage: "/images/banner-lingkungan.svg",
      category: "Sosial & Lingkungan",
      tags: "Ekologi, Lingkungan Hidup, Payangan, Bakti Sosial",
      status: "PUBLISHED" as const,
      featured: false,
      authorId: "user-admin-fauzan",
      reviewedById: "user-admin-fauzan",
      reviewNote: null,
      reviewedAt: daysAgo(3),
      publishedAt: daysAgo(3),
      views: 149,
      createdAt: daysAgo(4),
      updatedAt: daysAgo(3),
    },
    {
      id: "art-opini-1",
      type: "OPINI" as const,
      title:
        "Mengembalikan Ruh Literasi Pelajar di Tengah Derasnya Arus Video Singkat",
      slug: "mengembalikan-ruh-literasi-pelajar-di-tengah-video-singkat",
      excerpt:
        "Pelajar hari ini hidup di tengah banjir informasi berdurasi 15 detik. Bagaimana kader IPM Jember menjaga daya nalar kritis dan kesabaran membaca?",
      content: `## Krisis Perhatian di Bangku Sekolah

Setiap pagi sebelum bel masuk berbunyi, pemandangan di banyak sudut sekolah hampir selalu seragam: jempol yang terus menggulir layar tanpa henti. Algoritma media sosial hari ini dirancang bukan untuk membantu kita berpikir mendalam, melainkan untuk membuat kita betah berpindah dari satu potongan video singkat ke potongan lainnya.

Dampaknya perlahan terasa di ruang-ruang kelas dan forum diskusi pelajar. Membaca satu bab buku terasa melelahkan, menulis satu halaman esai dianggap berat, dan kesabaran menyimak argumen yang utuh kian menipis.

### Kembali pada Semangat Nuun Walqalam

Bagi kader Ikatan Pelajar Muhammadiyah, tantangan ini bukanlah alasan untuk membenci teknologi. Sebaliknya, semboyan **Nuun, walqalami wama yasturun** — demi pena dan apa yang mereka tuliskan — seharusnya menjadi kompas moral dan intelektual kita.

Menulis dan membaca teks panjang bukan sekadar hobi kutu buku. Ia adalah latihan menata pikiran agar tidak mudah terseret arus hoaks, emosi sesaat, atau tren yang dangkal.

### Jalan Kecil dari Ranting ke Ranting

Menghidupkan budaya literasi di Jember tidak selalu membutuhkan gedung perpustakaan megah. Ia bisa dimulai dari langkah sederhana di tingkat ranting:

1. **Menyediakan 15 menit bedah bacaan** sebelum rapat rutin pengurus IPM dimulai.
2. **Menerbitkan buletin dinding atau portal opini sekolah** agar suara siswa terbiasa dirumuskan secara tertulis.
3. **Menjadikan diskusi buku sebagai budaya nongkrong pelajar**, bukan sesuatu yang kaku dan menakutkan.

Jika setiap sekolah Muhammadiyah di Jember melahirkan sedikitnya lima penulis pelajar yang tekun setiap tahun, maka dalam satu periode kita telah menanam ratusan benih pemikir muda yang siap memajukan daerah.`,
      coverImage: "/images/banner-opini.svg",
      category: "Literasi & Budaya",
      tags: "Opini, Literasi, Pelajar Digital, PIP",
      status: "PUBLISHED" as const,
      featured: false,
      authorId: "user-pimpinan-rafi",
      reviewedById: "user-admin-fauzan",
      reviewNote: null,
      reviewedAt: daysAgo(8),
      publishedAt: daysAgo(8),
      views: 264,
      createdAt: daysAgo(9),
      updatedAt: daysAgo(8),
    },
    {
      id: "art-opini-2",
      type: "OPINI" as const,
      title:
        "Sekolah Ramah Anak dan Peran Aktif Kader IPM Menghentikan Perundungan",
      slug: "sekolah-ramah-anak-dan-peran-aktif-kader-ipm-anti-perundungan",
      excerpt:
        "Perundungan di sekolah sering tersembunyi di balik candaan. Kader IPM harus berani menjadi sahabat sebaya yang menjaga martabat sesama pelajar.",
      content: `## Luka yang Sering Dianggap Bercanda

Dalam banyak kasus perundungan di lingkungan pelajar, pelaku maupun saksi sering bersembunyi di balik kalimat klasik: *"Cuma bercanda, kok baper."* Padahal, bagi siswa yang menjadi sasaran ejekan fisik, pengucilan di grup percakapan, atau perundungan verbal, dampaknya dapat merusak rasa percaya diri hingga semangat belajar mereka.

Sebagai organisasi pelajar yang menjunjung tinggi nilai akhlak mulia, IPM tidak boleh diam atau sekadar memasang spanduk slogan tanpa keberanian bersikap.

### Menjadi Teman Sebaya yang Berpihak

Kader IPM hadir di tengah-tengah siswa setiap hari—di kelas, di kantin, maupun di lapangan olahraga. Posisi strategis ini memberi peluang besar untuk membangun budaya pertemanan yang sehat:

- **Menolak menertawakan penghinaan**, sekecil apa pun bentuknya, baik di dunia nyata maupun di grup WhatsApp sekolah.
- **Membuka ruang curhat sebaya (peer counseling)** yang aman bagi teman yang mengalami tekanan psikologis.
- **Bekerja sama dengan guru BK dan pimpinan sekolah** untuk menyusun tata tertib ramah anak yang adil dan mendidik.

Dakwah pelajar yang sejati bukan hanya berbicara di atas mimbar, melainkan memastikan tidak ada satu pun teman kita di sekolah yang merasa sendirian dan tidak aman saat menuntut ilmu.`,
      coverImage: "/images/banner-taruna-melati.svg",
      category: "Pendidikan",
      tags: "Anti Perundungan, Sekolah Ramah Anak, Advokasi",
      status: "PUBLISHED" as const,
      featured: false,
      authorId: "user-pimpinan-aisyah",
      reviewedById: "user-admin-fauzan",
      reviewNote: null,
      reviewedAt: daysAgo(5),
      publishedAt: daysAgo(5),
      views: 193,
      createdAt: daysAgo(6),
      updatedAt: daysAgo(5),
    },
    {
      id: "art-opini-3",
      type: "OPINI" as const,
      title:
        "Dakwah Digital Pelajar Jember: Santun di Kolom Komentar, Kreatif di Ruang Karya",
      slug: "dakwah-digital-pelajar-jember-santun-dan-kreatif",
      excerpt:
        "Ruang digital telah menjadi halaman rumah baru bagi pelajar. Sudah saatnya kader IPM menghadirkan konten keislaman yang sejuk, cerdas, dan membumi.",
      content: `## Wajah Islam Pelajar di Era Media Sosial

Lebih dari separuh waktu luang pelajar masa kini bersinggungan dengan layar ponsel. Artinya, medan dakwah tidak lagi terbatas pada ruang masjid dan aula sekolah, melainkan hadir di beranda media sosial yang diakses setiap jam.

Sayangnya, percakapan keagamaan di ruang digital sering kali diwarnai perdebatan kasar, saling menyalahkan, serta penyebaran informasi yang belum tentu sahih sumbernya.

### Tiga Prinsip Dakwah Digital Berkemajuan

Kader IPM Kabupaten Jember perlu membawa napas Islam yang ramah dan mencerahkan ke ruang digital dengan berpegang pada tiga hal:

> "Kebenaran yang disampaikan dengan kesantunan dan kreativitas akan jauh lebih mudah mengetuk hati sesama remaja."

1. **Tabayyun sebelum membagikan**: Memastikan setiap kutipan dalil maupun berita memiliki rujukan yang jelas.
2. **Estetika yang segar**: Mengemas pesan kebaikan melalui desain poster, infografik, siniar pelajar, dan esai pendek yang enak dibaca.
3. **Etika bermedia**: Menghindari komentar yang merendahkan orang lain meski berbeda pendapat.

Mari jadikan akun-akun resmi PC dan PR IPM se-Kabupaten Jember sebagai oase inspirasi bagi pelajar yang sedang mencari jati diri.`,
      coverImage: "/images/banner-rakerda.svg",
      category: "Keislaman & Dakwah",
      tags: "Dakwah Digital, KDI, Media Sosial Pelajar",
      status: "PUBLISHED" as const,
      featured: false,
      authorId: "user-pimpinan-nabila",
      reviewedById: "user-admin-fauzan",
      reviewNote: null,
      reviewedAt: daysAgo(2),
      publishedAt: daysAgo(2),
      views: 128,
      createdAt: daysAgo(3),
      updatedAt: daysAgo(2),
    },
    {
      id: "art-pending-berita",
      type: "BERITA" as const,
      title:
        "Rapat Koordinasi Persiapan Olimpiade Pelajar Muhammadiyah Jember 2027",
      slug: "rakor-persiapan-olimpiade-pelajar-muhammadiyah-jember-2027",
      excerpt:
        "Panitia bersama perwakilan guru pembina menyusun petunjuk teknis cabang lomba karya tulis ilmiah, pidato tiga bahasa, dan tahfidz pelajar.",
      content: `## Sinergi Daerah dan Sekolah Muhammadiyah

Menyambut awal semester genap, PD IPM Kabupaten Jember mengadakan rapat koordinasi teknis bersama perwakilan Majelis Dikdasmen dan pembina kesiswaan sekolah Muhammadiyah se-Kabupaten Jember.

Fokus pembahasan meliputi penyelarasan jadwal, juri independen, serta kuota peserta dari jenjang SMP/MTs hingga SMA/SMK/MA.

### Cabang Lomba Unggulan

Beberapa kategori yang disiapkan meliputi:

- Karya Tulis Ilmiah Remaja (KTIR) bertema lingkungan dan teknologi tepat guna
- Pidato Keislaman dan Kebangsaan
- Musabaqah Tilawatil Qur'an dan Tahfidz Pelajar
- Desain Poster Dakwah Digital

Buku panduan lomba direncanakan segera diedarkan setelah mendapat pengesahan akhir dari jajaran pimpinan.`,
      coverImage: "/images/banner-literasi.svg",
      category: "Prestasi & Ranting",
      tags: "Olimpiade Pelajar, Rakor, Prestasi",
      status: "PENDING" as const,
      featured: false,
      authorId: "user-pimpinan-rafi",
      reviewedById: null,
      reviewNote: null,
      reviewedAt: null,
      publishedAt: null,
      views: 0,
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
    {
      id: "art-pending-opini",
      type: "OPINI" as const,
      title:
        "Belajar Berorganisasi Sejak SMP: Investasi Kepemimpinan Masa Depan Jember",
      slug: "belajar-berorganisasi-sejak-smp-investasi-kepemimpinan-jember",
      excerpt:
        "Banyak siswa ragu bergabung dengan IPM karena takut nilai akademik turun. Padahal pengalaman mengelola kegiatan melatih kemandirian yang tak diajarkan di buku teks.",
      content: `## Mengelola Waktu Sejak Dini

Setiap kali masa pengenalan lingkungan sekolah tiba, pertanyaan yang paling sering muncul dari siswa baru maupun orang tua adalah kekhawatiran bahwa aktif berorganisasi akan mengganggu prestasi belajar di kelas.

Padahal, jika dikelola dengan pendampingan yang tepat, berorganisasi di IPM justru melatih kedisiplinan waktu, keberanian berbicara di depan umum, serta kemampuan bekerja dalam tim.

### Keseimbangan Belajar dan Mengabdi

Kader IPM diajarkan untuk menunaikan tanggung jawab akademik terlebih dahulu sebelum mengurus agenda kegiatan. Ketika seorang siswa mampu menyusun proposal kegiatan, memimpin rapat dengan tertib, dan tetap tuntas mengerjakan tugas sekolah, di situlah karakter pemimpin sedang ditempa.

Sudah saatnya ranting IPM di tingkat SMP dan MTs di Jember diberi ruang berkarya yang proporsional namun bermakna.`,
      coverImage: "/images/banner-opini.svg",
      category: "Refleksi Kader",
      tags: "Organisasi Pelajar, Ranting SMP, Kepemimpinan",
      status: "PENDING" as const,
      featured: false,
      authorId: "user-pimpinan-aisyah",
      reviewedById: null,
      reviewNote: null,
      reviewedAt: null,
      publishedAt: null,
      views: 0,
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
    {
      id: "art-rejected-berita",
      type: "BERITA" as const,
      title: "Diskusi Publik Pelajar Jember Bahas Transparansi OSIS dan Ranting",
      slug: "diskusi-publik-pelajar-jember-transparansi-osis-ranting",
      excerpt:
        "Forum dialog pelajar lintas cabang membahas pengelolaan program kerja siswa yang akuntabel dan partisipatif.",
      content: `## Dialog Terbuka Kader Pelajar

Bidang Advokasi dan PIP menginisiasi forum diskusi terbuka mengenai tata kelola kegiatan kesiswaan dan ranting di tingkat cabang kota.

Peserta berbagi pengalaman tentang bagaimana merancang kegiatan yang diminati siswa sekaligus tertib pelaporan keuangannya.`,
      coverImage: "/images/banner-rakerda.svg",
      category: "Organisasi",
      tags: "Diskusi, Ranting, Tata Kelola",
      status: "REJECTED" as const,
      featured: false,
      authorId: "user-pimpinan-rafi",
      reviewedById: "user-admin-fauzan",
      reviewNote:
        "Mohon lengkapi jumlah peserta PC IPM yang hadir, tanggal pelaksanaan kegiatan, dan tambahkan kutipan narasumber sebelum diajukan ulang.",
      reviewedAt: daysAgo(2),
      publishedAt: null,
      views: 0,
      createdAt: daysAgo(4),
      updatedAt: daysAgo(2),
    },
  ];

  for (const a of seedArticles) {
    await db.insert(articles).values(a).onConflictDoNothing();
  }

  const seedAgendas = [
    {
      id: "agd-1",
      title: "Taruna Melati II PD IPM Kabupaten Jember 2026",
      slug: "taruna-melati-ii-pd-ipm-kabupaten-jember-2026",
      description:
        "Perkaderan tingkat lanjutan bagi kader Pimpinan Cabang dan Pimpinan Ranting se-Kabupaten Jember untuk menyiapkan instruktur muda, penggerak dakwah, dan pemimpin pelajar berkemajuan.\n\nPersyaratan utama: telah lulus Taruna Melati I (dibuktikan syahadah/surat keterangan PC), membawa surat mandat pimpinan, serta menyusun esai refleksi gerakan pelajar.",
      coverImage: "/images/banner-taruna-melati.svg",
      startDate: daysFromNow(8, 8, 0),
      endDate: daysFromNow(10, 15, 0),
      timeText: "08.00 WIB – Selesai (3 Hari 2 Malam)",
      location: "Kompleks Perguruan Muhammadiyah Ambulu, Kab. Jember",
      organizer: "Bidang Perkaderan PD IPM Kab. Jember",
      category: "Perkaderan",
      registrationUrl: "https://forms.gle/daftar-tm2-ipmjember",
      contactPerson: "Ipmawati Aisyah (0852-3400-1964)",
      status: "PUBLISHED" as const,
      authorId: "user-pimpinan-aisyah",
      reviewedById: "user-admin-fauzan",
      reviewNote: null,
      reviewedAt: daysAgo(5),
      publishedAt: daysAgo(5),
      createdAt: daysAgo(6),
      updatedAt: daysAgo(5),
    },
    {
      id: "agd-2",
      title: "Kopdar Literasi & Bedah Buku Pelajar Jember #4",
      slug: "kopdar-literasi-dan-bedah-buku-pelajar-jember-4",
      description:
        "Diskusi buku bulanan dan klinik penulisan opini pelajar bersama Bidang PIP PD IPM Jember. Terbuka bagi seluruh pelajar Muhammadiyah maupun umum yang ingin mengasah keterampilan menulis esai dan resensi buku.\n\nPeserta diharapkan membawa satu buku bacaan favorit untuk sesi bertukar ulasan singkat.",
      coverImage: "/images/banner-literasi.svg",
      startDate: daysFromNow(15, 13, 30),
      endDate: daysFromNow(15, 16, 30),
      timeText: "13.30 – 16.30 WIB",
      location: "Perpustakaan Daerah / Gedung Dakwah Muhammadiyah Jember, Patrang",
      organizer: "Bidang PIP PD IPM Kab. Jember",
      category: "Kajian & Diskusi",
      registrationUrl: "https://forms.gle/kopdar-literasi-jember",
      contactPerson: "Ipmawan Rafi (0852-3400-1963)",
      status: "PUBLISHED" as const,
      authorId: "user-pimpinan-rafi",
      reviewedById: "user-admin-fauzan",
      reviewNote: null,
      reviewedAt: daysAgo(3),
      publishedAt: daysAgo(3),
      createdAt: daysAgo(4),
      updatedAt: daysAgo(3),
    },
    {
      id: "agd-3",
      title: "Pelatihan Desain Konten Dakwah Digital & Jurnalistik Ranting",
      slug: "pelatihan-desain-konten-dakwah-digital-jurnalistik-ranting",
      description:
        "Workshop intensif bagi tim media PC dan PR IPM se-Kabupaten Jember untuk memproduksi konten berita kegiatan, poster dakwah, dan dokumentasi visual yang etis dan menarik.\n\nSetiap cabang diminta mengirimkan minimal dua delegasi bidang PIP atau KDI.",
      coverImage: "/images/banner-agenda.svg",
      startDate: daysFromNow(24, 8, 30),
      endDate: daysFromNow(24, 15, 0),
      timeText: "08.30 – 15.00 WIB",
      location: "Aula SMA Muhammadiyah 3 Jember, Jl. Mastrip",
      organizer: "Bidang KDI & PIP PD IPM Kab. Jember",
      category: "Pelatihan & Workshop",
      registrationUrl: null,
      contactPerson: "Ipmawati Nabila (0852-3400-1962)",
      status: "PUBLISHED" as const,
      authorId: "user-pimpinan-nabila",
      reviewedById: "user-admin-fauzan",
      reviewNote: null,
      reviewedAt: daysAgo(2),
      publishedAt: daysAgo(2),
      createdAt: daysAgo(3),
      updatedAt: daysAgo(2),
    },
    {
      id: "agd-4",
      title: "Rapat Kerja Daerah (Rakerda) XXIV PD IPM Kabupaten Jember",
      slug: "rakerda-xxiv-pd-ipm-kabupaten-jember",
      description:
        "Forum perumusan kalender gerakan dan sinkronisasi program kerja antar bidang PD IPM Kabupaten Jember bersama seluruh ketua Pimpinan Cabang.",
      coverImage: "/images/banner-rakerda.svg",
      startDate: daysAgo(14),
      endDate: daysAgo(14),
      timeText: "08.00 – 16.00 WIB",
      location: "Gedung Dakwah Muhammadiyah Kabupaten Jember",
      organizer: "Bidang Pengurus Harian PD IPM Kab. Jember",
      category: "Musyawarah & Rapat",
      registrationUrl: null,
      contactPerson: "Sekretariat PD IPM Jember",
      status: "PUBLISHED" as const,
      authorId: "user-pimpinan-nabila",
      reviewedById: "user-admin-fauzan",
      reviewNote: null,
      reviewedAt: daysAgo(20),
      publishedAt: daysAgo(20),
      createdAt: daysAgo(21),
      updatedAt: daysAgo(20),
    },
    {
      id: "agd-5-pending",
      title: "Pekan Olahraga dan Seni Pelajar Muhammadiyah (PORSEMA) Jember",
      slug: "pekan-olahraga-dan-seni-pelajar-muhammadiyah-jember",
      description:
        "Ajang silaturahmi bakat seni islami, cipta puisi, futsal pelajar, dan bulu tangkis antar Pimpinan Ranting IPM tingkat SMP dan SMA se-Kabupaten Jember.",
      coverImage: "/images/banner-agenda.svg",
      startDate: daysFromNow(36, 7, 30),
      endDate: daysFromNow(37, 16, 0),
      timeText: "07.30 – 16.00 WIB",
      location: "GOR PKPSO Kaliwates & Lapangan Perguruan Muhammadiyah Jember",
      organizer: "Bidang Seni Budaya & PPK PD IPM Kab. Jember",
      category: "Seni & Olahraga",
      registrationUrl: null,
      contactPerson: "Ipmawati Nabila (0852-3400-1962)",
      status: "PENDING" as const,
      authorId: "user-pimpinan-nabila",
      reviewedById: null,
      reviewNote: null,
      reviewedAt: null,
      publishedAt: null,
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
  ];

  for (const ag of seedAgendas) {
    await db.insert(agendas).values(ag).onConflictDoNothing();
  }

  const legacyOrganizerMigrations: Array<[string, string]> = [
    [
      "Pimpinan Harian PD IPM Kab. Jember",
      "Bidang Pengurus Harian PD IPM Kab. Jember",
    ],
    [
      "Bidang ASBO PD IPM Kab. Jember",
      "Bidang Seni Budaya & PPK PD IPM Kab. Jember",
    ],
  ];
  for (const [legacyOrg, nextOrg] of legacyOrganizerMigrations) {
    await db
      .update(agendas)
      .set({ organizer: nextOrg })
      .where(eq(agendas.organizer, legacyOrg));
  }

  await ensureDocumentsTable();
  await db
    .insert(documents)
    .values({
      id: "doc-logo-ipm-jember",
      title: "Logo Resmi PD IPM Kabupaten Jember (Griya Nawasena)",
      description:
        "Aset logo resmi Pimpinan Daerah Ikatan Pelajar Muhammadiyah Kabupaten Jember beresolusi tinggi (format PNG transparan) untuk keperluan kop surat, publikasi, dan banner kegiatan.",
      category: "Desain & Logo",
      fileUrl: "/images/logo-ipm-jember.png",
      fileName: "logo-ipm-jember.png",
      fileType: "PNG",
      fileSize: 233869,
      downloadCount: 0,
      uploadedById: "user-admin-fauzan",
      createdAt: daysAgo(5),
    })
    .onConflictDoNothing();

  console.log("Seed data PD IPM Kabupaten Jember selesai!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Gagal menjalankan seed:", err);
  process.exit(1);
});
