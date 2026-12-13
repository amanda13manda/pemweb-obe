<?php
declare(strict_types=1);

// api/checkin.php
// Check-in tamu di lokasi acara, dipakai petugas setelah scan QR undangan.
//   POST          body {"kode": "..."}  -> tandai tamu hadir (admin, petugas), dipakai halaman Scan QR
//   DELETE ?kode= -> batalkan check-in (admin saja)

require_once __DIR__ . '/_inti.php';

wajibMetode(['POST', 'DELETE']);

function kodeValid(mixed $kode): bool
{
    return is_string($kode) && preg_match('/^[a-f0-9]{10}$/', $kode) === 1;
}

$pdo = db();
$method = $_SERVER['REQUEST_METHOD'];

// ===================== POST =====================
if ($method === 'POST') {
    $petugas = wajibPeran(['admin', 'petugas']);
    $input = bacaJson();
    $kode = $input['kode'] ?? '';

    if (!kodeValid($kode)) {
        kirimError(400, 'KODE_TIDAK_VALID', 'Kode undangan tidak valid.');
    }

    $stmt = $pdo->prepare('SELECT id, nama_tamu, hadir_at, hadir_oleh FROM kegiatan WHERE kode = :kode');
    $stmt->execute(['kode' => $kode]);
    $row = $stmt->fetch();
    if (!$row) {
        kirimError(404, 'TIDAK_DITEMUKAN', 'Undangan tidak ditemukan.');
    }

    // sudah pernah di-scan: jangan ditimpa, kasih tahu saja
    if ($row['hadir_at'] !== null) {
        kirim(200, [
            'message' => 'Tamu ini sudah check-in sebelumnya.',
            'data' => [
                'sudah_sebelumnya' => true,
                'nama_tamu' => $row['nama_tamu'],
                'hadir_at' => $row['hadir_at'],
                'hadir_oleh' => $row['hadir_oleh'],
            ],
        ]);
    }

    $sekarang = (new DateTime('now', new DateTimeZone('Asia/Makassar')))->format('Y-m-d H:i:s');

    // "AND hadir_at IS NULL" menjaga kalau dua petugas scan di detik yang sama
    $stmt = $pdo->prepare(
        'UPDATE kegiatan SET hadir_at = :waktu, hadir_oleh = :petugas WHERE id = :id AND hadir_at IS NULL'
    );
    $stmt->execute(['waktu' => $sekarang, 'petugas' => $petugas['nama'], 'id' => $row['id']]);

    if ($stmt->rowCount() === 0) {
        kirim(200, [
            'message' => 'Tamu ini sudah check-in sebelumnya.',
            'data' => ['sudah_sebelumnya' => true, 'nama_tamu' => $row['nama_tamu']],
        ]);
    }

    kirim(200, [
        'message' => 'Kehadiran tamu berhasil dicatat.',
        'data' => [
            'sudah_sebelumnya' => false,
            'nama_tamu' => $row['nama_tamu'],
            'hadir_at' => $sekarang,
            'hadir_oleh' => $petugas['nama'],
        ],
    ]);
}

// ===================== DELETE =====================
wajibPeran(['admin']);
$kode = $_GET['kode'] ?? '';
if (!kodeValid($kode)) {
    kirimError(400, 'KODE_TIDAK_VALID', 'Kode undangan tidak valid.');
}

$stmt = $pdo->prepare('SELECT id FROM kegiatan WHERE kode = :kode');
$stmt->execute(['kode' => $kode]);
if (!$stmt->fetch()) {
    kirimError(404, 'TIDAK_DITEMUKAN', 'Undangan tidak ditemukan.');
}

$stmt = $pdo->prepare('UPDATE kegiatan SET hadir_at = NULL, hadir_oleh = NULL WHERE kode = :kode');
$stmt->execute(['kode' => $kode]);
kirimKosong();
