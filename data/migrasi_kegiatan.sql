-- data/migrasi_kegiatan.sql
-- Tambahan tabel untuk fitur admin (kegiatan, rundown, kalender).
-- Jalankan SEKALI di HeidiSQL (tab Query), setelah tabel users, kategori_tamu, tamu_undangan ada.

-- USE pemweb_obe;

-- 1. Kegiatan / undangan. nama_tamu = tulisan "Kepada:" di halaman beranda
CREATE TABLE IF NOT EXISTS kegiatan (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    kode VARCHAR(10) NOT NULL UNIQUE,
    nama_kegiatan VARCHAR(120) NOT NULL,
    nama_tamu VARCHAR(100) NOT NULL,
    tanggal DATE NOT NULL,
    waktu_mulai TIME NOT NULL,
    waktu_selesai TIME NULL,
    tempat VARCHAR(150) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_kegiatan_tanggal (tanggal)
);

-- 2. Rundown acara milik satu kegiatan (ikut terhapus kalau kegiatannya dihapus)
CREATE TABLE IF NOT EXISTS rundown_acara (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    kegiatan_id BIGINT UNSIGNED NOT NULL,
    urutan INT UNSIGNED NOT NULL DEFAULT 1,
    jam VARCHAR(30) NOT NULL,
    acara VARCHAR(150) NOT NULL,
    CONSTRAINT fk_rundown_kegiatan FOREIGN KEY (kegiatan_id)
        REFERENCES kegiatan(id) ON DELETE CASCADE
);

-- 3. Kalender kegiatan himpunan
CREATE TABLE IF NOT EXISTS kalender_kegiatan (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    judul VARCHAR(120) NOT NULL,
    tanggal DATE NOT NULL,
    keterangan VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_kalender_tanggal (tanggal)
);

-- 4. Hubungkan tamu_undangan dengan kegiatan.
-- Boleh kosong (NULL) supaya data tamu lama tetap aman.
-- Kalau kegiatan dihapus, data tamunya tidak ikut hilang (SET NULL).
ALTER TABLE tamu_undangan
    ADD COLUMN kegiatan_id BIGINT UNSIGNED NULL AFTER kategori_id,
    ADD INDEX idx_tamu_kegiatan (kegiatan_id),
    ADD CONSTRAINT fk_tamu_kegiatan FOREIGN KEY (kegiatan_id)
        REFERENCES kegiatan(id) ON DELETE SET NULL;
