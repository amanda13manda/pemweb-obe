# AI Usage Log
## Penggunaan AI 1
- Tanggal: 26 Agustus 2026
- Tujuan Penggunaan AI:
Membantu membuat README.md.
- Prompt Ringkas:
Membuat README proyek Pemrograman Web.
- Hasil:
AI memberikan struktur README yang berisi identitas, deskripsi proyek, teknologi, cara menjalankan proyek, dan URL lokal.
- Verifikasi:
Isi README diperiksa dan disesuaikan dengan langkah praktikum.
- Keputusan Mahasiswa:
Digunakan setelah diperiksa dan disesuaikan.

## Penggunaan AI 2
- Tanggal: 26 Agustus 2026
- Tujuan Penggunaan AI:
Membantu menganalisis hasil pengujian halaman web.
- Prompt Ringkas:
Mencatat Request URL, Request Method, Status Code, Content-Type, dan waktu response dari tab Network.
-Hasil:
Informasi request berhasil dicatat berdasarkan hasil pengujian pada browser.
- Verifikasi:
Hasil diperiksa kembali melalui tab Network pada browser.
- Keputusan Mahasiswa:
Digunakan sebagai dokumentasi hasil praktikum.
---
## Pertemuan 2 - Modul 02: Struktur HTML5 dan Aksesibilitas Web Dasar
- **Tanggal:** 2 September 2026
- **Tools AI yang Digunakan:** Gemini AI
- **Tujuan Penggunaan:** 
  - Konsultasi ide proyek individu (Sistem Presensi On-The-Spot Kegiatan Himpunan).
  - Memahami panduan refactoring struktur `<div>` ke elemen semantik HTML5.
  - Mempelajari aturan penulisan variasi atribut `alt` pada gambar dan prosedur pengujian navigasi keyboard (Tab).
- **Prompt yang Diberikan:**
  - "nah saya ada kepikiran untuk himpunan saya sendiri... apakah ide yang saya berikan ini telah sesuai panduan proyeknya?"
  - "berikan langkah langkah untuk mengerjakan latihannya... apakah harus mengerjakan juga bagian D?"
  - "Uji Keyboard itu yang mana ya di gambar?"
- **Hasil yang Diadopsi:**
  - Struktur kode HTML5 semantik pada file `index.html`.
  - Jawaban perbandingan kode semantik, 5 contoh alt text, serta hasil uji keyboard untuk laporan Bagian E. Latihan.
- **Verifikasi Mandiri:**
  - Memverifikasi struktur semantik dengan menjalankan halaman di Laragon `http://localhost/pemweb-obe/`.
  - Menguji langsung perpindahan fokus keyboard menggunakan tombol Tab di Google Chrome.
  - Memeriksa keabsahan branch, commit, dan push pada terminal Git.

===
- Tanggal: 8 September 2026
- Tujuan Penggunaan: 
  - Konsultasi penyesuaian judul dan struktur proyek menjadi sistem undangan digital berstandar QR Code dan form RSVP delegasi instansi.
  - Memahami panduan refactoring elemen HTML5 semantik, pembuatan tabel rundown, dan checklist aksesibilitas web dasar.
  - Mempelajari urutan perintah terminal Git untuk pembuatan branch, commit bertahap, dan merge.
---

## Pertemuan 3 - Modul 03: CSS_Responsive_UIUX
* Tanggal: 14 September 2026

### 1. Review dan Penyelarasan Latihan Modul 3
* Topik: Review dan Penyesuaian CSS
* Prompt Utama: Menyesuaikan kode `style.css` agar memenuhi rubrik latihan CSS Grid, navigasi wrap, dan komparasi satuan ukuran CSS.
* Kontribusi AI: Memberikan struktur kode penanda komentar khusus untuk jawaban Latihan 1, 2, dan 3.
* Validasi Mandiri: Memeriksa kembali isi file `style.css`, memastikan tidak ada properti duplikat, dan menguji penerapannya di browser.

### 2. Analisis Kebutuhan Tugas OBE
* Topik: Pemahaman Instruksi Tugas 3 OBE
* Prompt Utama: Membedah maksud instruksi Tugas 3 OBE dengan penjelasan analogi yang mudah dipahami.
* Kontribusi AI: Menguraikan konsep landing page satu halaman, fungsi responsivitas Flexbox/Grid, peran state fokus `:focus-visible`, serta kriteria minimal tiga komponen reusable.
* Validasi Mandiri: Menentukan strategi implementasi komponen kartu (card), tombol (button), dan isian formulir (form group) sebelum memodifikasi markup HTML.

### 3. Integrasi Desain Visual Canva
* Topik: Penerapan Layout dan Kode Warna Spesifik
* Prompt Utama: Mengonversi layout visual dari Canva ke dalam Semantic HTML & CSS menggunakan kode warna HEX presisi dan padanan tipografi.
* Kontribusi AI: Memetakan skema warna (`#9dc7e8`, `#f6ecdb`, `#f4a82a`, `#4f7b9d`), menyusun HTML semantik, dan menambahkan Google Fonts (*Playfair Display* dan *Plus Jakarta Sans*).
* Validasi Mandiri: Menguji tampilan dan mengoreksi pembungkus section agar warna latar membentang penuh (full-width) ke tepi layar sementara konten tetap terpusat di tengah.

### 4. Responsivitas dan Penataan Media Query
* Topik: Pengaturan Breakpoint Mobile ke Desktop
* Prompt Utama: Mengatur kartu informasi agar tidak berdesakan saat diakses melalui perangkat berlayar sempit.
* Kontribusi AI: Menyusun aturan media query dengan pendekatan mobile-first (1 kolom default pada mobile dan 3 kolom sejajar pada layar lebih lebar menggunakan CSS Grid).
* Validasi Mandiri: Menguji perubahan breakpoint menggunakan Google Chrome DevTools pada ukuran 320px, 768px, dan mode desktop penuh.

### 5. Pengujian Aksesibilitas Web
* Topik: Audit Aksesibilitas (A11y)
* Prompt Utama: Melakukan pengujian aksesibilitas menggunakan navigasi keyboard dan audit Google Lighthouse.
* Kontribusi AI: Memberikan panduan pengujian tombol `Tab` (skip-link dan focus ring) serta langkah konfigurasi audit kategori Accessibility pada panel Lighthouse.
* Validasi Mandiri: Menjalankan audit mandiri hingga menghasilkan skor aksesibilitas 94 dan mendokumentasikan hasil tangkapan layar untuk laporan.
---

## Pertemuan 5 - DOM, EVENT, WEB STORAGE, DAN DYNAMIC UI
* Tanggal: 23-27 September 2026

### 1. Analisis Kebutuhann
* Diskusi Logika Interaksi DOM: Membantu memvalidasi struktur kode untuk 3 interaksi bermakna (Filter, Real-time Search, dan Event Delegation).
* Penerapan Web Storage: Membantu merumuskan logika penyimpanan preferensi tema (Light/Dark mode) menggunakan `localStorage.getItem` dan `setItem`.
* Penyusunan Format Dokumentasi: Membantu menstrukturkan laporan alur event agar sesuai dengan rubrik penilaian tugas OBE.

### 2. Verifikasi dan Pengujian
* Seluruh potongan kode yang disarankan telah diuji secara mandiri (self-tested) dengan menjalankan proyek secara lokal melalui server lokal / browser.
* Memastikan tab Console pada Developer Tools bebas dari pesan galat (error bebas) dan fungsi berjalan sesuai harapan.
---
## Pertemuan 6 - FORM, VALIDASI, ACCESSIBILITY, DAN INPUT HANDLING 
* Tanggal: 30 September-4 Oktober 2026
### 1. Analisis Kebutuhan
  * *Validasi Bisnis dan Aksesibilitas:* Membantu merumuskan logika penanganan *error* bersyarat, penerapan atribut `aria-invalid`, serta pemindahan fokus otomatis untuk mendukung navigasi *keyboard* pembaca layar.
  * *Penyusunan Dokumentasi Review:* Membantu menyusun temuan hasil peninjauan kode dan perbaikan form agar sesuai dengan rubrik Tugas OBE.

### 2. Verifikasi dan Pengujian
  * *Pengujian Mandiri:* Seluruh penyesuaian kode pada `index.html` dan `app.js` telah diuji secara lokal di peramban web untuk memastikan pesan kesalahan muncul dengan benar.
  * *Penyimpanan Commit:* Memastikan riwayat perbaikan dicatat dan disimpan ke dalam repositori Git lokal.
---

## Pertemuan 7 - REST API INTEGRATION, ASYNC/AWAIT, DAN STATE MANAGEMENT
* **Tanggal:** 7-11 Oktober 2026

### 1. Analisis Kebutuhan
* **Integrasi Fetch & Async/Await:** Membantu menyusun struktur fungsi `loadTamuData()` asinkron untuk penarikan data dari mock API JSON.
* **Pengelolaan State UI Kompleks:** Merumuskan logika pengubahan tampilan antarmuka untuk 4 state dinamis: *Loading*, *Success*, *Error (dengan tombol Retry)*, serta *Empty State*.
* **Penanganan Galat (Error Handling):** Menyusun blok `try...catch` dan pemeriksaan `response.ok` untuk mengantisipasi kegagalan jaringan atau kesalahan path file.

### 2. Verifikasi dan Pengujian
* **Pengujian State Komunikasi:** Menguji transisi *Loading State* ke *Success State* serta menyimulasikan kegagalan *fetch* untuk memverifikasi penampilan *Error State* dan tombol *Retry*.
* **Verifikasi Filter & Search Lokal:** Memastikan proses pemfilteran dan pencarian data dilakukan dari memori *array* lokal tanpa melakukan panggilan API berulang (*keypress*).
---

## Pertemuan 9 - BACK-END PHP DAN REST API
* **Tanggal:** 25 Oktober 2026

### 1. Analisis Kebutuhan
* **Struktur Server PHP Laragon:** Membantu menyiapkan direktori proyek pada `C:\laragon\www\pemweb-obe` dan mengonfigurasi endpoint berbasis Apache.
* **Middleware & Header Content-Type:** Merumuskan penempatan header `application/json` agar setiap respons API konsisten secara global.
* **Validasi & Error Handling:** Menyusun blok try-catch untuk menangkap JSON rusak (`400`), validasi panjang nama & pax (`422`), serta penanganan method tidak diizinkan (`405`).

### 2. Verifikasi dan Pengujian
* **Pengujian Endpoint via Console/Network:** Memverifikasi status code HTTP (`200`, `201`, `400`, `422`, `405`) menggunakan *fetch* di *Browser Console* dan *DevTools Network*.
* **Konfigurasi Git & Environment:** Memastikan file `.env` terabaikan oleh `.gitignore` sementara `.composer.json` dan `.env.example` tercatat dengan baik.
---

## Pertemuan 10 - BASIS DATA, ERD, DAN SECURITY INTEGRATION
* **Tanggal:** 6-7 November 2026

### 1. Analisis Kebutuhan
* **Perancangan ERD & Skema Relasi:** Membantu memvalidasi kardinalitas *One-to-Many* (1:N) antar 3 tabel utama (`users`, `kategori_tamu`, dan `tamu_undangan`) serta memastikan penggunaan constraint `ON DELETE CASCADE` dan tipe data `ENUM` yang tepat.
* **Optimasi Query Performance:** Merumuskan penambahan *index* pada kolom pencarian utama (`instansi` dan `delegasi`) untuk efisiensi eksekusi kueri MySQL.
* **Keamanan & Arsitektur Kode:** Membantu mengonfigurasi koneksi PDO aman melalui file `.env` dan menyusun struktur *prepared statements* untuk pengamanan dari ancaman SQL Injection.

### 2. Verifikasi dan Pengujian
* **Pengujian Relasi & Index di Client Database:** Memverifikasi struktur tabel, *Primary Key*, *Foreign Key*, dan indeks langsung pada HeidiSQL dan MySQL Workbench.
* **Pengujian API & Prepared Statements:** Memastikan endpoint API (`api/tamu.php`) dapat mengembalikan respons JSON secara dinamis sesuai filter tanpa ada celah manipulasi string SQL.
* **Penyimpanan Commit:** Memastikan perubahan struktur basis data, file `.env.example`, dan dokumentasi ERD tercatat dengan rapi di repositori Git lokal.
---

## Pertemuan 11 - CRUD FULL-STACK, VALIDASI, DAN ERROR HANDLING
* **Tanggal:** 11 November 2026

### 1. Analisis Kebutuhan
* **Endpoint CRUD Lengkap & Pagination:** Membantu merancang arsitektur metode `GET` (dengan parameter `LIMIT` dan `OFFSET`), `POST`, `PUT/PATCH`, dan `DELETE` pada `api/tamu.php` menggunakan *Prepared Statements*.
* **Error Handling Boundary:** Merumuskan penerapan blok `try/catch` (`Throwable` dan `JsonException`) untuk mengamankan API dari kebocoran pesan galat internal dengan respons generik (`500`).
* **Integrasi Frontend Asinkron:** Membantu menyusun fungsi `tambahTamuKeDatabase()` dan `hapusTamuDariDatabase()` di `js/app.js` agar terhubung langsung dengan endpoint PHP dan memperbarui tampilan DOM secara dinamis.

### 2. Verifikasi dan Pengujian
* **Pengujian Test Matrix (Valid & Invalid):** Memverifikasi langsung kode status HTTP melalui Browser Console dan DevTools Network (`200 OK` untuk Read, `201 Created` untuk Create valid, `422 Unprocessable Entity` untuk input `jumlah_pax` tidak valid, dan `404 Not Found` untuk penghapusan ID `9999` yang tidak ada).
* **Penyimpanan Commit:** Memastikan seluruh pembaruan backend (`api/tamu.php`), frontend (`js/app.js`), dan dokumentasi tercatat rapi di repositori Git lokal.
---

## Pertemuan 12 - AUTHENTICATION, SESSION MANAGEMENT, DAN ROLE-BASED ACCESS CONTROL (RBAC)
* **Tanggal:** 28 November 2026

### 1. Analisis Kebutuhan
* **Alur Autentikasi & Keamanan Sesi:** Membantu memetakan konfigurasi cookie sesi (`HttpOnly`, `SameSite=Lax`, `Secure`), penggunaan `session_regenerate_id(true)` saat login, serta pembersihan sesi dan cookie saat logout (`POST`) pada `api/auth.php` dan `api/_inti.php`.
* **Endpoint Profil Terproteksi (`/api/me.php`):** Merumuskan endpoint `GET /api/me.php` yang dilindungi `wajibLogin()` untuk mengembalikan data profil pengguna aktif tanpa menyertakan `password_hash`.
* **Proteksi Endpoint & RBAC:** Membantu memetakan penerapan helper `wajibLogin()` (`401`) dan `wajibPeran()` (`403`) pada endpoint `api/tamu.php` dan `api/kegiatan.php` untuk peran `admin`, `petugas`, dan `viewer`, serta menyusun perbandingan alur autentikasi berbasis *Session* (stateful) dan *JWT* (stateless).

### 2. Verifikasi dan Pengujian
* **Pengujian Hashing & Kredensial:** Memverifikasi hasil *seeding* akun (`admin`, `petugas`, `viewer`) pada tabel `users` di database `pemweb_obe` untuk memastikan kolom `password_hash` tersimpan dalam bentuk terenkripsi.
* **Pengujian Perbedaan Status `401` dan `403`:** Memverifikasi langsung melalui *Browser*, *DevTools Network*, dan *DevTools Console* bahwa akses tanpa login ke `/api/me.php` maupun `api/tamu.php` menghasilkan `401` (`BELUM_LOGIN`), sedangkan permintaan `DELETE` oleh akun `viewer` ditolak server dengan status `403` (`AKSES_DITOLAK`).
* **Penyimpanan Commit:** Memastikan seluruh pembaruan backend (`api/auth.php`, `api/_inti.php`, `api/me.php`, `api/tamu.php`, `api/kegiatan.php`), *seed script*, dan dokumentasi tercatat rapi di repositori Git lokal.
---

## Pertemuan 13 - SECURITY REVIEW DAN REMEDIATION
* **Tanggal:** 2-4 Desember 2026

### 1. Analisis Kebutuhan & Perancangan Perbaikan
* **Security Review & Dependency Audit:** Membantu menyusun struktur pemeriksaan keamanan (SQLi/`prepare`, XSS/`textContent`, `401`/`403`, `.env`, dan audit manual `composer.json` & `composer.lock` untuk `vlucas/phpdotenv` v5.8.0).
* **Perumusan Temuan Nyata (`T-01` & `T-02`):** Membantu merancang perbaikan pada `data/seed_users.php` (pengecekan `PHP_SAPI !== 'cli'` dan pembacaan password dari *environment variable* dengan *fallback* lokal) serta `api/_inti.php` (penambahan `X-Content-Type-Options`, `X-Frame-Options`, dan `Referrer-Policy` lewat `if (!headers_sent())`).
* **Dokumentasi Before–After, Risiko Residual & Refleksi:** Membantu merapikan narasi temuan, daftar bukti *before–after* dan *retest*, catatan risiko residual, serta kerangka refleksi mahasiswa untuk laporan OBE.

### 2. Verifikasi dan Pengujian
* **Verifikasi Kode & CLI (`T-01`):** Memeriksa langsung penempatan kode di VS Code dan menjalankan `php data/seed_users.php` melalui terminal Cmder Laragon pada branch `security-review` untuk memastikan skrip berjalan tanpa error.
* **Verifikasi Browser & Headers (`T-02` & Access Control):** Memverifikasi status `401`/`403` di DevTools Console serta mengecek `Response Headers` pada DevTools Network (`tamu.php?limit=10&page=1`) setelah login admin untuk memastikan header keamanan terkirim dan fitur aplikasi tetap berjalan normal.
* **Penyimpanan Commit:** Memastikan perubahan kode, dokumentasi OBE, `README.md`, dan `AI_USAGE_LOG.md` tercatat rapi di repositori Git pada branch `security-review`.