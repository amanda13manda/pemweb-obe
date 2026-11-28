<?php
declare(strict_types=1);

// api/kalender.php
// CRUD kalender kegiatan HMTK.
//   GET            -> semua kegiatan (urut tanggal)
//   POST           -> tambah kegiatan
//   PUT    ?id=    -> ubah kegiatan
//   DELETE ?id=    -> hapus kegiatan

require_once __DIR__ . '/_inti.php';

wajibMetode(['GET', 'POST', 'PUT', 'DELETE']);

function validasiKalender(array $input): array
{
    $err = [];
    $d = [
        'judul' => teks($input, 'judul'),
        'tanggal' => teks($input, 'tanggal'),
        'keterangan' => teks($input, 'keterangan'),
    ];

    if (!panjangWajar($d['judul'], 3, 120)) {
        $err['judul'] = 'Judul kegiatan diisi 3 sampai 120 karakter.';
    }
    if (!tanggalValid($d['tanggal'])) {
        $err['tanggal'] = 'Tanggal belum diisi atau formatnya salah.';
    }
    if (mb_strlen($d['keterangan']) > 255) {
        $err['keterangan'] = 'Keterangan maksimal 255 karakter.';
    }

    if ($err) {
        throw new ValidasiError($err);
    }
    return $d;
}

$pdo = db();
$method = $_SERVER['REQUEST_METHOD'];
$id = idDariQuery();

if ($method === 'GET') {
    $rows = $pdo->query(
        'SELECT id, judul, tanggal, keterangan FROM kalender_kegiatan ORDER BY tanggal ASC, id ASC LIMIT 500'
    )->fetchAll();
    foreach ($rows as &$row) {
        $row['id'] = (int) $row['id'];
    }
    unset($row);
    kirim(200, ['data' => $rows]);
}

if ($method === 'POST') {
    $d = validasiKalender(bacaJson());
    $stmt = $pdo->prepare(
        'INSERT INTO kalender_kegiatan (judul, tanggal, keterangan) VALUES (:judul, :tanggal, :keterangan)'
    );
    $stmt->execute([
        'judul' => $d['judul'],
        'tanggal' => $d['tanggal'],
        'keterangan' => $d['keterangan'] === '' ? null : $d['keterangan'],
    ]);
    kirim(201, ['data' => ['id' => (int) $pdo->lastInsertId()]]);
}

// PUT dan DELETE wajib pakai ?id=
if ($id === null) {
    kirimError(400, 'ID_TIDAK_VALID', 'Parameter id wajib diisi.');
}
$cek = $pdo->prepare('SELECT id FROM kalender_kegiatan WHERE id = :id');
$cek->execute(['id' => $id]);
if (!$cek->fetch()) {
    kirimError(404, 'TIDAK_DITEMUKAN', 'Kegiatan tidak ditemukan.');
}

if ($method === 'PUT') {
    $d = validasiKalender(bacaJson());
    $stmt = $pdo->prepare(
        'UPDATE kalender_kegiatan SET judul = :judul, tanggal = :tanggal, keterangan = :keterangan WHERE id = :id'
    );
    $stmt->execute([
        'judul' => $d['judul'],
        'tanggal' => $d['tanggal'],
        'keterangan' => $d['keterangan'] === '' ? null : $d['keterangan'],
        'id' => $id,
    ]);
    kirim(200, ['data' => ['id' => $id]]);
}

// DELETE
$stmt = $pdo->prepare('DELETE FROM kalender_kegiatan WHERE id = :id');
$stmt->execute(['id' => $id]);
kirimKosong();
