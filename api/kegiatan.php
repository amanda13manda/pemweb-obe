<?php
declare(strict_types=1);

// api/kegiatan.php
// CRUD kegiatan (isi undangan) beserta rundown acaranya.
//   GET                -> daftar semua kegiatan
//   GET    ?id=        -> satu kegiatan + rundown
//   GET    ?kode=      -> satu kegiatan + rundown, dipakai halaman undangan yang dibuka tamu
//                         (status hadir hanya ikut kalau yang membuka admin/petugas)
//   POST               -> buat kegiatan baru
//   PUT    ?id=        -> ubah kegiatan
//   DELETE ?id=        -> hapus kegiatan

require_once __DIR__ . '/_inti.php';

wajibMetode(['GET', 'POST', 'PUT', 'DELETE']);

function validasiKegiatan(array $input): array
{
    $err = [];
    $d = [
        'nama_tamu' => teks($input, 'nama_tamu'),
        'nama_kegiatan' => teks($input, 'nama_kegiatan'),
        'tanggal' => teks($input, 'tanggal'),
        'waktu_mulai' => teks($input, 'waktu_mulai'),
        'waktu_selesai' => teks($input, 'waktu_selesai'),
        'tempat' => teks($input, 'tempat'),
        'kata_pengantar' => teks($input, 'kata_pengantar'), // BARU: kalimat di kartu ajakan, boleh kosong
    ];

    if (!panjangWajar($d['nama_tamu'], 3, 100)) {
        $err['nama_tamu'] = 'Nama tamu diisi 3 sampai 100 karakter.';
    }
    if (!panjangWajar($d['nama_kegiatan'], 3, 120)) {
        $err['nama_kegiatan'] = 'Nama kegiatan diisi 3 sampai 120 karakter.';
    }
    if (!tanggalValid($d['tanggal'])) {
        $err['tanggal'] = 'Tanggal belum diisi atau formatnya salah.';
    }
    if (!jamValid($d['waktu_mulai'])) {
        $err['waktu_mulai'] = 'Jam mulai belum diisi atau formatnya salah.';
    }
    if ($d['waktu_selesai'] !== '') {
        if (!jamValid($d['waktu_selesai'])) {
            $err['waktu_selesai'] = 'Format jam selesai salah.';
        } elseif (!isset($err['waktu_mulai']) && $d['waktu_selesai'] <= $d['waktu_mulai']) {
            $err['waktu_selesai'] = 'Jam selesai harus setelah jam mulai.';
        }
    }
    if (!panjangWajar($d['tempat'], 3, 150)) {
        $err['tempat'] = 'Tempat diisi 3 sampai 150 karakter.';
    }
    // BARU: kata pengantar boleh kosong (nanti dipakai teks bawaan), maksimal 500 karakter
    if ($d['kata_pengantar'] !== '' && !panjangWajar($d['kata_pengantar'], 5, 500)) {
        $err['kata_pengantar'] = 'Kata pengantar diisi 5 sampai 500 karakter, atau kosongkan untuk teks bawaan.';
    }

    // rundown: minimal 1 baris, maksimal 20
    $d['rundown'] = [];
    $mentah = $input['rundown'] ?? null;
    if (!is_array($mentah) || count($mentah) < 1 || count($mentah) > 20) {
        $err['rundown'] = 'Rundown diisi minimal 1 dan maksimal 20 baris.';
    } else {
        foreach ($mentah as $baris) {
            $jam = is_array($baris) ? teks($baris, 'jam') : '';
            $acara = is_array($baris) ? teks($baris, 'acara') : '';
            if (!panjangWajar($jam, 1, 30) || !panjangWajar($acara, 1, 150)) {
                $err['rundown'] = 'Setiap baris rundown harus punya waktu (maks 30 karakter) dan acara (maks 150 karakter).';
                break;
            }
            $d['rundown'][] = ['jam' => $jam, 'acara' => $acara];
        }
    }

    if ($err) {
        throw new ValidasiError($err);
    }
    return $d;
}

function simpanRundown(PDO $pdo, int $kegiatanId, array $rundown): void
{
    $stmt = $pdo->prepare(
        'INSERT INTO rundown_acara (kegiatan_id, urutan, jam, acara) VALUES (:kegiatan_id, :urutan, :jam, :acara)'
    );
    foreach ($rundown as $i => $baris) {
        $stmt->execute([
            'kegiatan_id' => $kegiatanId,
            'urutan' => $i + 1,
            'jam' => $baris['jam'],
            'acara' => $baris['acara'],
        ]);
    }
}

function rapikanKegiatan(array $row): array
{
    $row['id'] = (int) $row['id'];
    $row['waktu_mulai'] = potongJam($row['waktu_mulai']);
    $row['waktu_selesai'] = potongJam($row['waktu_selesai']);
    if (isset($row['jumlah_tamu'])) {
        $row['jumlah_tamu'] = (int) $row['jumlah_tamu'];
    }
    return $row;
}

// ambil satu kegiatan lengkap dengan rundown-nya, null kalau tidak ada
function ambilKegiatan(PDO $pdo, string $kolom, string|int $nilai): ?array
{
    $sql = 'SELECT id, kode, nama_kegiatan, nama_tamu, tanggal, waktu_mulai, waktu_selesai, tempat, kata_pengantar, hadir_at, hadir_oleh
            FROM kegiatan WHERE ' . ($kolom === 'kode' ? 'kode' : 'id') . ' = :nilai';
    $stmt = $pdo->prepare($sql);
    $stmt->execute(['nilai' => $nilai]);
    $row = $stmt->fetch();
    if (!$row) {
        return null;
    }

    $stmt = $pdo->prepare('SELECT jam, acara FROM rundown_acara WHERE kegiatan_id = :id ORDER BY urutan');
    $stmt->execute(['id' => $row['id']]);
    $row = rapikanKegiatan($row);
    $row['rundown'] = $stmt->fetchAll();
    return $row;
}

$pdo = db();
$method = $_SERVER['REQUEST_METHOD'];
$id = idDariQuery();

// ===================== GET =====================
if ($method === 'GET') {
    $kode = isset($_GET['kode']) && is_string($_GET['kode']) ? $_GET['kode'] : '';
    if ($kode !== '') {
        if (!preg_match('/^[a-f0-9]{10}$/', $kode)) {
            kirimError(400, 'KODE_TIDAK_VALID', 'Kode undangan tidak valid.');
        }
        $data = ambilKegiatan($pdo, 'kode', $kode);
        if ($data === null) {
            kirimError(404, 'TIDAK_DITEMUKAN', 'Undangan tidak ditemukan.');
        }
        // status check-in hanya untuk admin/petugas, tamu biasa tidak perlu tahu
        $user = penggunaAktif();
        if ($user === null || !in_array($user['role'], ['admin', 'petugas'], true)) {
            unset($data['hadir_at'], $data['hadir_oleh']);
        }
        kirim(200, ['data' => $data]);
    }

    wajibLogin();

    if ($id !== null) {
        $data = ambilKegiatan($pdo, 'id', $id);
        if ($data === null) {
            kirimError(404, 'TIDAK_DITEMUKAN', 'Kegiatan tidak ditemukan.');
        }
        kirim(200, ['data' => $data]);
    }

    $rows = $pdo->query(
        'SELECT k.id, k.kode, k.nama_kegiatan, k.nama_tamu, k.tanggal, k.waktu_mulai, k.waktu_selesai, k.tempat, k.kata_pengantar,
                k.hadir_at, k.hadir_oleh,
                (SELECT COUNT(*) FROM tamu_undangan t WHERE t.kegiatan_id = k.id) AS jumlah_tamu
         FROM kegiatan k
         ORDER BY k.tanggal DESC, k.id DESC'
    )->fetchAll();
    kirim(200, ['data' => array_map('rapikanKegiatan', $rows)]);
}

// ===================== POST =====================
if ($method === 'POST') {
    wajibPeran(['admin']);
    $d = validasiKegiatan(bacaJson());
    $kode = bin2hex(random_bytes(5)); // 10 karakter, dipakai di link undangan

    // kegiatan dan rundown harus tersimpan bersama, jadi pakai transaksi
    $pdo->beginTransaction();
    try {
        $stmt = $pdo->prepare(
            'INSERT INTO kegiatan (kode, nama_kegiatan, nama_tamu, tanggal, waktu_mulai, waktu_selesai, tempat, kata_pengantar)
             VALUES (:kode, :nama_kegiatan, :nama_tamu, :tanggal, :waktu_mulai, :waktu_selesai, :tempat, :kata_pengantar)'
        );
        $stmt->execute([
            'kode' => $kode,
            'nama_kegiatan' => $d['nama_kegiatan'],
            'nama_tamu' => $d['nama_tamu'],
            'tanggal' => $d['tanggal'],
            'waktu_mulai' => $d['waktu_mulai'],
            'waktu_selesai' => $d['waktu_selesai'] === '' ? null : $d['waktu_selesai'],
            'tempat' => $d['tempat'],
            'kata_pengantar' => $d['kata_pengantar'] === '' ? null : $d['kata_pengantar'], // BARU
        ]);
        $baruId = (int) $pdo->lastInsertId();
        simpanRundown($pdo, $baruId, $d['rundown']);
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }

    kirim(201, ['message' => 'Undangan berhasil dibuat', 'data' => ['id' => $baruId, 'kode' => $kode]]);
}

// PUT dan DELETE wajib pakai ?id=
if ($id === null) {
    kirimError(400, 'ID_TIDAK_VALID', 'Parameter id wajib diisi.');
}
$cek = $pdo->prepare('SELECT id FROM kegiatan WHERE id = :id');
$cek->execute(['id' => $id]);
if (!$cek->fetch()) {
    kirimError(404, 'TIDAK_DITEMUKAN', 'Kegiatan tidak ditemukan.');
}

wajibPeran(['admin']);
// ===================== PUT =====================
if ($method === 'PUT') {
    $d = validasiKegiatan(bacaJson());

    $pdo->beginTransaction();
    try {
        $stmt = $pdo->prepare(
            'UPDATE kegiatan
             SET nama_kegiatan = :nama_kegiatan, nama_tamu = :nama_tamu, tanggal = :tanggal,
                 waktu_mulai = :waktu_mulai, waktu_selesai = :waktu_selesai, tempat = :tempat,
                 kata_pengantar = :kata_pengantar
             WHERE id = :id'
        );
        $stmt->execute([
            'nama_kegiatan' => $d['nama_kegiatan'],
            'nama_tamu' => $d['nama_tamu'],
            'tanggal' => $d['tanggal'],
            'waktu_mulai' => $d['waktu_mulai'],
            'waktu_selesai' => $d['waktu_selesai'] === '' ? null : $d['waktu_selesai'],
            'tempat' => $d['tempat'],
            'kata_pengantar' => $d['kata_pengantar'] === '' ? null : $d['kata_pengantar'], // BARU
            'id' => $id,
        ]);

        // rundown lama dihapus, lalu diisi ulang dari form
        $hapus = $pdo->prepare('DELETE FROM rundown_acara WHERE kegiatan_id = :id');
        $hapus->execute(['id' => $id]);
        simpanRundown($pdo, $id, $d['rundown']);
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }

    kirim(200, ['message' => 'Undangan berhasil diperbarui', 'data' => ['id' => $id]]);
}

// ===================== DELETE =====================
$stmt = $pdo->prepare('DELETE FROM kegiatan WHERE id = :id');
$stmt->execute(['id' => $id]);
kirimKosong();
