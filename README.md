# Identitas Mata Kuliah & Akademik
Amanda (NIM: 2440304008) Praktikum Pemrograman Web
Mata Kuliah: Pemrograman Web
Kode Mata Kuliah: 26TJ453127
Program Studi: Sarjana Teknik Komputer
Institusi: Fakultas Teknik, Universitas Borneo Tarakan
Dosen Pengampu: Kharis Hudaiby Hanif, S.Pd., M.Kom.

## Deskripsi Singkat Proyek
Proyek ini merupakan hasil praktikum Pemrograman Web yang dibuat untuk mempelajari dasar pembuatan dan pengujian halaman web menggunakan lingkungan server lokal. Proyek dijalankan menggunakan Laragon 5 dan diakses melalui localhost.

## Teknologi yang Digunakan
HTML
PHP 8.4
Apache
Laragon 5
Visual Studio Code

## Cara Menjalankan Proyek
1. Jalankan Laragon 5
2. Klik Start All untuk menjalankan Apache
3. Pastikan Apache sudah berjalan dengan membuka `http://localhost`.
4. Pastikan versi PHP yang aktif adalah PHP 8.4
5. Pastikan folder proyek berada di:
   `C:\laragon\www\pemweb-obe`
6. Buka browser.
7. Akses URL proyek melalui:
   `http://localhost/pemweb-obe/`

## Pengujian
Proyek telah diuji melalui browser menggunakan alamat:
http://localhost/pemweb-obe/

---

## Progres Pertemuan 2 - Struktur HTML5 & Aksesibilitas
- Menerapkan struktur HTML5 semantik (header, nav, main, section, article, form, footer).
- Melakukan pengujian aksesibilitas navigasi berbasis keyboard menggunakan tombol Tab.

## Fitur Halaman Web
1. Navigasi Utama (`<nav>`): Menu tautan cepat ke bagian informasi, susunan acara, RSVP, dan bantuan.
2. Identitas Tamu & QR Code: Kartu informasi beserta kode QR unik untuk pemindaian saat kedatangan di acara.
3. Informasi Kegiatan (`<article>` & `<section>`): Rincian pelaksanaan kegitan.
4. Susunan Acara (`<table>`): Jadwal kegiatan terstruktur dari registrasi hingga penutup.
5. Formulir RSVP (`<form>`): Input data instansi, nama perwakilan delegasi, jumlah hadir, dan status konfirmasi.
6. Pusat Bantuan: Informasi panitia di meja registrasi.
7. Aksesibilitas Dasar: Atribut `lang="id"`, *skip link* (*tautan lewati ke konten utama*), label form interaktif, dan teks alternatif (`alt`) pada gambar.

## Alur Kerja Version Control (Git)
- Pengerjaan fitur menggunakan *branch* khusus: `feature/struktur-home`
- Riwayat *commit* terstruktur dan bermakna.
- Digabungkan ke *branch* utama (`main`) melalui proses merge.
---

## Progres Pertemuan 3 - CSS Responsive UIUX
Proyek ini adalah landing page responsif dan aksesibel untuk sistem manajemen undangan dan presensi kegiatan Seminar Himpunan Mahasiswa Teknik Komputer (HMTK). Desain antarmuka dirancang dengan tema warna resmi Canva (kombinasi biru pastel `#9dc7e8`, krem `#f6ecdb`, dan aksen emas `#f4a82a`), serta menerapkan tata letak vertikal elegan yang adaptif pada semua ukuran layar perangkat.

## Fitur dan Implementasi 

1. Semantic HTML5 & Hierarki Konten:
   - Menggunakan tag struktural semantik: `<header>`, `<main>`, `<section>`, `<nav>`, `<table>`, `<form>`, dan `<footer>`.
   - Struktur heading terurut logis mulai dari `<h1>` hingga `<h4>`.

2. CSS Custom Properties (`:root`):
   - Manajemen palet warna terpusat (`--blue-bg`, `--creme-bg`, `--gold-accent`, `--blue-accent`, dll.).
   - Standardisasi font kustom (*Playfair Display* dan *Plus Jakarta Sans*).

3. Responsive Layout (Flexbox & CSS Grid):
   - Flexbox: Digunakan untuk penataan cover hero di tengah dan navigasi pill bawah dengan `flex-wrap: wrap` (mencegah *horizontal scrolling*).
   - CSS Grid: Digunakan pada 3 kartu informasi kegiatan (`.info-grid-cards`) dengan pembagian unit fraksi `fr`.
   - Media Queries: Mengatur transisi tata letak kartu dari 1 kolom pada mobile (< 480px) menjadi 3 kolom sejajar pada tablet/desktop (>= 480px).
   - Full-Width Section: Latar belakang tiap section membentang penuh ke tepi layar, sementara konten utama tetap terpusat secara rapi.

4. Komponen Reusable:
   - Card Component: Wadah informasi dengan border kontras dan aksen drop-shadow khas sketsa.
   - Button Component: Tombol bergaya kapsul (pill shape) untuk aksi utama dan menu pintasan.
   - Form Group Component: Baris input minimalis dengan border bawah dan label kapital terstruktur.

5. Aksesibilitas (A11y):
   - Skip Link (`Lewati ke konten utama`) untuk pembaca layar (screen reader).
   - Indikator fokus keyboard visual yang jelas via `:focus-visible`.
   - Atribut `alt` deskriptif pada gambar QR Code dan logo.
   - Lolos audit otomatis Google Lighthouse dengan skor Aksesibilitas 94.
---

## Progres Pertemuan 5 - DOM, EVENT, WEB STORAGE, DAN DYNAMIC UI
implementasi lanjutan dari interaksi DOM dinamis, penggunaan Event Listener, serta penerapan Web Storage sederhana untuk pengaturan tema aplikasi (Light/Dark Mode).

## Dokumentasi Alur Event 
Sistem pada aplikasi ini menggunakan 3 interaksi utama berbasis DOM Events:

### 1. Alur Event: Filter Status Kehadiran (`click`)
* Elemen Terkait: Kumpulan tombol filter (`Semua`, `Akan Hadir`, `Berhalangan`).
* Alur Eksekusi:
  1. Pengguna mengklik salah satu tombol filter status kehadiran.
  2. *Event listener* tipe `'click'` mendeteksi klik dan membaca atribut data dari tombol tersebut (`button.dataset.filter`).
  3. Berdasarkan nilai filter, data array tamu (`dataTamuUnangan`) disaring menggunakan metode `.filter()`.
  4. Fungsi `renderItems(hasil)` dipanggil untuk menghapus elemen lama dan merender ulang kartu tamu yang sesuai ke dalam DOM secara dinamis.

### 2. Alur Event: Pencarian Real-Time (`input`)
* Elemen Terkait: Kolom input pencarian (`searchInput`).
* Alur Eksekusi:
  1. Pengguna mengetikkan nama delegasi atau instansi pada kolom pencarian.
  2. Event listener tipe `'input'` memicu fungsi setiap kali ada perubahan nilai teks pada input.
  3. Nilai input diubah menjadi huruf kecil (lowercase) untuk pencarian yang case-insensitive.
  4. Data tamu disaring berdasarkan kecocokan string pada atribut `delegasi` atau `instansi`.
  5. Fungsi `renderItems(hasilPencarian)` mengeksekusi pembaruan tampilan kartu tamu di layar seketika tanpa *reload* halaman.

### 3. Alur Event: Tombol Detail Interaktif (*Event Delegation* - `click`)
* Elemen Terkait: Kontainer daftar tamu (`daftar`) dan tombol "Detail Tamu".
* Alur Eksekusi:
  1. Pengguna mengklik tombol "Detail Tamu" pada salah satu kartu.
  2. Alih-alih memasang event listener di setiap tombol, teknik Event Delegation mendeteksi klik pada kontainer utama yang mengarah ke elemen ber-atribut `[data-detail]`.
  3. Skrip mencari elemen detail terdekat (`.card-detail-content`) dari kartu yang diklik.
  4. Status tampilan (display style) diubah secara kondisional (`'block'` / `'none'`), teks tombol berganti antara "Detail Tamu" dan "Tutup Detail", serta tata letak CSS grid disesuaikan secara dinamis.


## Penerapan State Sederhana / Web Storage
* Aplikasi menggunakan `localStorage` untuk menyimpan preferensi tema pengguna (`theme: 'light'` atau `'theme' : 'dark'`).
* Saat halaman dimuat ulang (refresh), skrip membaca state dari `localStorage` agar preferensi tema pengguna tetap terjaga secara konsisten.
---
## Peer / Code Review dan Validasi Form (pertemuan 6)
* Komponen Terkait: Form RSVP (`#form-rsvp`), fungsi validasi bisnis (`validateForm`), serta atribut aksesibilitas (`aria-invalid` dan pengelolaan fokus).
* Alur Peninjauan & Perbaikan:
  1. *Peer review* dilakukan untuk mengevaluasi pengalaman pengguna dan aksesibilitas form saat terjadi kesalahan pengisian data.
  2. Atribut HTML `novalidate` diterapkan untuk menonaktifkan validasi bawaan peramban agar digantikan dengan logika penanganan kustom di JavaScript.
  3. Pesan *error* dipisahkan secara spesifik antara kondisi *field* kosong dan panjang karakter minimum yang tidak sesuai.
  4. Atribut aksesibilitas `aria-invalid="true"` ditambahkan secara dinamis dan peramban diarahkan memindahkan fokus kursor secara otomatis ke *field* error pertama menggunakan fungsi `.focus()`.
---

## Dokumentasi REST API & Integration State (Pertemuan 7)
- **Endpoint / Source:** `js/data/guests.json` (Local Mock API)
- **HTTP Method:** `GET`
- **Format Data:** `JSON (Array of Objects)`

### Pengelolaan State Komunikasi API:
1. **Loading State:**
   - Menampilkan kotak indikator `#api-status-box` dengan teks *"Memuat data tamu dari server..."* saat proses asynchronous `fetch()` sedang berjalan.
2. **Success State:**
   - Menyembunyikan indikator status, melakukan *parsing* JSON ke array `dataTamuUndangan`, dan memanggil fungsi render untuk menampilkan seluruh kartu tamu ke antarmuka.
3. **Error State & Retry:**
   - Jika *request* gagal (HTTP Status error atau path file salah), sistem menangkap pesan kesalahan melalui blok `catch(error)`.
   - Menampilkan kotak status berwarna merah (*"Data gagal dimuat. Periksa koneksi atau path file JSON."*) dan memunculkan tombol Retry (`#btn-retry`) untuk memfasilitasi pengulangan *request*.
4. **Empty State:**
   - Ketika proses pencarian atau pemfilteran menghasilkan array kosong, antarmuka akan merender pesan khusus: *"Tidak ada data tamu yang ditemukan."*
   ---

   ## Dokumentasi Back-End PHP dan REST API (Pertemuan 9)
* **Endpoint / Source:** `api/health.php` & `api/tamu.php` (Laragon Apache Server)
* **HTTP Method:** `GET`, `POST`, serta penanganan method (`405`)
* **Format Data:** `JSON` (Strict Types & Content-Type Middleware)

### Pengelolaan Back-End & Validasi API:
1. **Health Check Endpoint:**
   - Menyediakan `api/health.php` untuk memastikan status server berjalan dengan baik melalui respons JSON `{"status":"ok"}`.
2. **REST API & Validasi Input (`tamu.php`):**
   - Menerapkan middleware header `Content-Type: application/json` di awal skrip.
   - Menangani *request* `GET` untuk mengambil daftar data tamu sementara.
   - Menangani *request* `POST` dengan validasi ketat: mendeteksi format JSON rusak (`400`), serta validasi aturan bisnis seperti panjang nama maksimal 100 karakter dan jumlah pax minimal 1 (`422`).
3. **Konfigurasi Lingkungan & Package Management:**
   - Inisialisasi dependensi menggunakan Composer (`composer.json`).
   - Menerapkan konfigurasi sensitif pada file `.env` dan menyediakan template `.env.example`, serta mengamankan file lokal melalui `.gitignore`.
---

## Dokumentasi Basis Data & Integration State (Pertemuan 10)

- **Database Server:** MySQL / MariaDB via Laragon (`127.0.0.1`)
- **Database Name:** `pemweb_obe`
- **ORM / Database Access Layer:** PDO (PHP Data Objects)

### Perancangan & Integrasi Basis Data:
1. **Struktur Relasi & ERD:**
   - Membangun 3 tabel utama yang saling berelasi: `users` (Admin/Petugas), `kategori_tamu` (Kategori Undangan), dan `tamu_undangan` (Data Tamu).
   - Menetapkan integritas data menggunakan `FOREIGN KEY` dengan aturan `ON DELETE CASCADE` antara `tamu_undangan` dan `kategori_tamu` serta `users`.
2. **Optimasi Kinerja (Indexing):**
   - Menambahkan indeks pada kolom `instansi` (`idx_instansi`) dan `delegasi` (`idx_delegasi`) pada tabel `tamu_undangan` untuk mempercepat query pencarian (*WHERE/LIKE*) dan menghindari *Full Table Scan*.
3. **Keamanan Environment & Credentials:**
   - Mengisolasi kredensial basis data pada file `.env` di luar repositori Git dan mengonfigurasi `config/database.php` dengan penanganan enkapsulasi exception `PDO::ATTR_ERRMODE`.
4. **Proteksi Prepared Statement:**
   - Menerapkan query terparameterisasi (*Prepared Statements*) pada endpoint API `api/tamu.php` untuk memisahkan logika SQL dari data input pengguna, sehingga mencegah celah keamanan **SQL Injection**.
---
## Dokumentasi CRUD Full-Stack & Error Handling (Pertemuan 11)

- **Endpoint / Source:** `api/tamu.php` & `js/app.js`
- **HTTP Method:** `GET`, `POST`, `PUT`, `PATCH`, `DELETE`
- **Format Data:** `JSON` (Consistent Response Envelope)

### Implementasi CRUD Full-Stack & Keamanan:
1. **Operasi Read, Search & Pagination (`GET`):**
   - Mendukung pengambilan daftar tamu beserta relasi kategori dari database MySQL, pencarian dinamis (`q`), serta pembatasan jumlah data (`LIMIT` & `OFFSET`) menggunakan *Prepared Statements*.
2. **Operasi Create (`POST`) & Validasi Input:**
   - Menerima payload JSON dari form RSVP secara asinkron, melakukan validasi *server-side* (wajib diisi, panjang karakter maksimal 100, minimal `jumlah_pax` 1 dengan respons error `422 Unprocessable Entity`), dan menyimpan data ke database (`201 Created`).
3. **Operasi Update (`PUT`/`PATCH`) & Delete (`DELETE`):**
   - Melakukan validasi parameter ID (`400`) serta pemeriksaan keberadaan data (*existence check*) sebelum pembaruan atau penghapusan, dengan mengembalikan status `404 Not Found` apabila ID tidak terdaftar.
4. **Error Handling Boundary (`try/catch`):**
   - Membungkus alur utama API dengan blok `try/catch` (`JsonException` dan `Throwable`) untuk mencegah kebocoran *stack trace* maupun kredensial database, serta mengembalikan pesan generik aman dengan status `500 Internal Server Error`.
5. **Integrasi Frontend (`app.js`):**
   - Menghubungkan form RSVP, pemuatan daftar kartu tamu, filter/pencarian, dan penghapusan data (dengan konfirmasi `confirm()`) langsung ke API backend menggunakan `fetch()` dan `async/await`.
---

## Dokumentasi Authentication & Authorization (Pertemuan 12)

- **Endpoint / Source:** `api/auth.php`, `api/_inti.php`, `api/me.php`, `api/tamu.php`, `api/kegiatan.php`, `data/seed_users.php` & `js/admin.js`
- **HTTP Method:** `GET`, `POST`, `PUT`, `DELETE`
- **Format Data:** `JSON` & PHP Session Cookie (`HttpOnly`, `SameSite=Lax`)

### Implementasi Authentication, Session & RBAC:
1. **Password Hashing & Account Seeding (`data/seed_users.php`):**
   - Menyediakan skrip *seeding* CLI untuk menginisialisasi akun pengguna dengan peran berbeda (`admin`, `petugas`, `viewer`) serta menyimpan kata sandi secara aman menggunakan `password_hash(..., PASSWORD_DEFAULT)`.
2. **Autentikasi Login, Logout & Profil (`api/auth.php` & `api/me.php`):**
   - Menangani proses login melalui pencarian email dan verifikasi kata sandi dengan `password_verify()`, dilanjutkan regenerasi ID sesi (`session_regenerate_id(true)`) untuk mencegah *session fixation*.
   - Menyediakan endpoint `GET /api/me.php` untuk mengambil profil pengguna aktif (`id`, `nama`, `email`, `role`) tanpa mengekspos kolom `password_hash`.
   - Menangani logout berbasis `POST` dengan mengosongkan `$_SESSION`, menghapus cookie sesi, dan memanggil `session_destroy()`.
3. **Konfigurasi Session & Middleware Otorisasi (`api/_inti.php`):**
   - Mengonfigurasi parameter cookie sesi (`HttpOnly`, `SameSite=Lax`, dan `Secure` saat HTTPS) sebelum memanggil `session_start()`.
   - Menerapkan fungsi helper `wajibLogin()` (mengembalikan `401 BELUM_LOGIN`) dan `wajibPeran([...])` (mengembalikan `403 AKSES_DITOLAK`) untuk menegakkan kontrol akses berbasis peran (*Role-Based Access Control*) di sisi server.
4. **Proteksi Endpoint & Penyesuaian Antarmuka (`api/tamu.php`, `api/kegiatan.php` & `js/admin.js`):**
   - Membatasi operasi `POST` dan `DELETE` kegiatan/tamu hanya untuk peran `admin`, mengizinkan pembaruan data tamu (`PUT`) bagi `admin` dan `petugas`, serta membatasi peran `viewer` pada akses baca (`GET`).
   - Menyesuaikan visibilitas tombol aksi di frontend sesuai peran aktif tanpa mengandalkan penyembunyian UI sebagai satu-satunya mekanisme keamanan.
---

## Dokumentasi Security Review & Remediation (Pertemuan 13)
- **Branch Kerja:** `security-review`
- **Target / Komponen Terkait:** `api/_inti.php`, `data/seed_users.php`, `composer.json`, `composer.lock`, `.env`, serta alur frontend & endpoint API (`api/auth.php`, `api/me.php`, `api/tamu.php`, `api/kegiatan.php`, `api/kalender.php`)

### Implementasi Security Review, Audit Dependensi & Remediation:
1. **OWASP / Security Checklist & Dependency Audit:**
   - Memverifikasi penggunaan *prepared statements* pada query SQL, penggunaan `.textContent` pada manipulasi DOM frontend, respons `401` saat belum login / sesi tidak valid, serta respons `403` saat peran tidak berwenang (`viewer` mencoba `DELETE`).
   - Melakukan audit dependensi secara manual pada `composer.json` dan `composer.lock` (karena `composer audit` tidak tersedia pada lingkungan Composer lokal), mengonfirmasi paket `vlucas/phpdotenv` (`^5.8` / `v5.8.0`) berstatus `stable` tanpa `packages-dev` tambahan.
2. **Temuan T-01 (`data/seed_users.php` — Kredensial Default & Konteks CLI):**
   - Menambahkan pengecekan `if (PHP_SAPI !== 'cli')` untuk menghentikan eksekusi di luar CLI (dengan `http_response_code(403)` sebagai pelengkap non-CLI) serta mengambil password seeder dari *environment variable* (`SEED_ADMIN_PASSWORD`, `SEED_PETUGAS_PASSWORD`, `SEED_VIEWER_PASSWORD`) dengan *fallback* khusus pengujian lokal.
3. **Temuan T-02 (`api/_inti.php` — Baseline HTTP Security Headers):**
   - Menambahkan header `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, dan `Referrer-Policy: strict-origin-when-cross-origin` di dalam blok `if (!headers_sent())` sebelum pemrosesan sesi/request.
4. **Retest & Risiko Residual:**
   - Memverifikasi eksekusi `php data/seed_users.php` via Cmder berjalan lancar (`Lewati (sudah ada)` untuk akun yang sudah terdaftar) dan memverifikasi kemunculan ketiga *response headers* di DevTools ke Network (`tamu.php?limit=10&page=1`) saat aplikasi berjalan normal.
   - Mencatat risiko residual: *fallback* password lokal pada seeder hanya untuk pengembangan lokal, header lanjutan seperti CSP/HSTS perlu disesuaikan untuk *production* HTTPS, dan permintaan `favicon.ico` sempat tercatat `404` saat pengujian lokal.