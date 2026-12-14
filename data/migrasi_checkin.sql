-- data/migrasi_checkin.sql
-- Tambah kolom untuk mencatat tamu yang sudah hadir (check-in lewat scan QR).
-- Jalankan SEKALI saja di HeidiSQL (File -> Load SQL file -> F9).

-- USE pemweb_obe;

ALTER TABLE kegiatan
    ADD COLUMN hadir_at DATETIME NULL AFTER tempat,
    ADD COLUMN hadir_oleh VARCHAR(100) NULL AFTER hadir_at;
