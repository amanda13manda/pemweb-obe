<?php
declare(strict_types=1);

// api/kategori.php
// GET -> daftar kategori tamu (dipakai untuk pilihan dropdown di halaman admin)

require_once __DIR__ . '/_inti.php';

wajibMetode(['GET']);

$rows = db()->query('SELECT id, nama_kategori FROM kategori_tamu ORDER BY id')->fetchAll();
foreach ($rows as &$row) {
    $row['id'] = (int) $row['id'];
}
unset($row);

kirim(200, ['data' => $rows]);
