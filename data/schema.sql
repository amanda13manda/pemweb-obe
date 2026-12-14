-- data/schema.sql
-- Skema lengkap database pemweb_obe (6 tabel) untuk pemasangan dari nol.
-- Kalau database kamu sudah punya users, kategori_tamu, dan tamu_undangan,
-- jangan pakai file ini. Pakai data/migrasi_kegiatan.sql saja.
--
-- Cara pakai: HeidiSQL > tab Query > buka file ini > klik Jalankan (F9).

-- CREATE DATABASE IF NOT EXISTS pemweb_obe CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE pemweb_obe;

-- 1. Akun panitia/admin (dipakai mulai Modul 12)
CREATE TABLE IF NOT EXISTS users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'petugas', 'viewer') NOT NULL DEFAULT 'viewer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_users_role (role)
);

-- 2. Kategori tamu
CREATE TABLE IF NOT EXISTS kategori_tamu (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nama_kategori VARCHAR(80) NOT NULL UNIQUE
);

-- 3. Kegiatan / undangan. Satu baris = satu link undangan.
--    nama_tamu = tulisan "Kepada:" di halaman beranda
CREATE TABLE IF NOT EXISTS kegiatan (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    kode VARCHAR(10) NOT NULL UNIQUE,
    nama_kegiatan VARCHAR(120) NOT NULL,
    nama_tamu VARCHAR(100) NOT NULL,
    tanggal DATE NOT NULL,
    waktu_mulai TIME NOT NULL,
    waktu_selesai TIME NULL,
    tempat VARCHAR(150) NOT NULL,
    kata_pengantar VARCHAR(500) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_kegiatan_tanggal (tanggal)
);

-- 4. Rundown acara milik satu kegiatan (ikut terhapus kalau kegiatannya dihapus)
CREATE TABLE IF NOT EXISTS rundown_acara (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    kegiatan_id BIGINT UNSIGNED NOT NULL,
    urutan INT UNSIGNED NOT NULL DEFAULT 1,
    jam VARCHAR(30) NOT NULL,
    acara VARCHAR(150) NOT NULL,
    CONSTRAINT fk_rundown_kegiatan FOREIGN KEY (kegiatan_id)
        REFERENCES kegiatan(id) ON DELETE CASCADE
);

-- 5. Tamu undangan (data RSVP)
--    kegiatan_id boleh kosong supaya data tamu lama tetap aman.
--    Kalau kegiatan dihapus, data tamunya tidak ikut hilang (SET NULL).
CREATE TABLE IF NOT EXISTS tamu_undangan (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    kategori_id BIGINT UNSIGNED NOT NULL,
    kegiatan_id BIGINT UNSIGNED NULL,
    instansi VARCHAR(150) NOT NULL,
    delegasi VARCHAR(120) NOT NULL,
    jumlah_pax INT UNSIGNED NOT NULL DEFAULT 1,
    status_kehadiran ENUM('Akan Hadir', 'Berhalangan', 'Tentatif') NOT NULL DEFAULT 'Akan Hadir',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_instansi (instansi),
    INDEX idx_delegasi (delegasi),
    INDEX idx_tamu_kegiatan (kegiatan_id),
    CONSTRAINT fk_tamu_kategori FOREIGN KEY (kategori_id) REFERENCES kategori_tamu(id),
    CONSTRAINT fk_tamu_kegiatan FOREIGN KEY (kegiatan_id) REFERENCES kegiatan(id) ON DELETE SET NULL
);

-- 6. Kalender kegiatan himpunan
CREATE TABLE IF NOT EXISTS kalender_kegiatan (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    judul VARCHAR(120) NOT NULL,
    tanggal DATE NOT NULL,
    keterangan VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_kalender_tanggal (tanggal)
);

-- Data awal kategori (INSERT IGNORE: aman dijalankan ulang)
INSERT IGNORE INTO kategori_tamu (nama_kategori) VALUES
    ('Internal HMTK'),
    ('BEM / DPM'),
    ('Undangan Umum');
