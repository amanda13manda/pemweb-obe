-- data/migrasi_kata_pengantar.sql
-- Tambah kolom untuk kalimat di kartu ajakan (halaman Informasi Acara) yang bisa diedit admin.
-- Kalau dikosongkan, halaman undangan memakai teks bawaan.
-- Jalankan SEKALI saja di HeidiSQL (File -> Load SQL file -> F9).

-- USE pemweb_obe;

ALTER TABLE kegiatan
    ADD COLUMN kata_pengantar VARCHAR(500) NULL AFTER tempat;
