<?php
declare(strict_types=1);

// api/tamu.php
// CRUD tamu undangan (data RSVP).
//   GET    ?id=            -> satu tamu
//   GET    ?q=&status=&kode=&kegiatan_id=&limit=&page=  -> daftar (cari, filter, pagination)
//   POST                   -> tamu mengirim konfirmasi kehadiran
//   PUT    ?id=            -> ubah data tamu
//   DELETE ?id=            -> hapus tamu

require_once __DIR__ . '/_inti.php';

wajibMetode(['GET', 'POST', 'PUT', 'DELETE']);

$pdo = db();
$method = $_SERVER['REQUEST_METHOD'];
$id = idDariQuery();

// Kolom yang diambil untuk tampilan (digabung dengan nama kategori)
const SELECT_TAMU = 'SELECT t.id, t.kategori_id, k.nama_kategori, t.kegiatan_id,
                            t.instansi, t.delegasi, t.jumlah_pax, t.status_kehadiran
                     FROM tamu_undangan t
                     JOIN kategori_tamu k ON k.id = t.kategori_id';

function rapikanTamu(array $row): array
{
    $row['id'] = (int) $row['id'];
    $row['kategori_id'] = (int) $row['kategori_id'];
    $row['kegiatan_id'] = $row['kegiatan_id'] === null ? null : (int) $row['kegiatan_id'];
    $row['jumlah_pax'] = (int) $row['jumlah_pax'];
    return $row;
}

// cari id kegiatan dari kode di link undangan
function idKegiatanDariKode(PDO $pdo, string $kode): int
{
    if (!preg_match('/^[a-f0-9]{10}$/', $kode)) {
        kirimError(400, 'KODE_TIDAK_VALID', 'Kode undangan tidak valid.');
    }
    $stmt = $pdo->prepare('SELECT id FROM kegiatan WHERE kode = :kode');
    $stmt->execute(['kode' => $kode]);
    $row = $stmt->fetch();
    if (!$row) {
        kirimError(404, 'TIDAK_DITEMUKAN', 'Kegiatan tidak ditemukan.');
    }
    return (int) $row['id'];
}

// Validasi input POST dan PUT. $lama diisi saat PUT (data tamu sebelum diubah).
function validasiTamu(PDO $pdo, array $input, ?array $lama): array
{
    $err = [];
    $d = [
        'instansi' => teks($input, 'instansi'),
        'delegasi' => teks($input, 'delegasi'),
        'status_kehadiran' => teks($input, 'status_kehadiran'),
    ];

    if (!panjangWajar($d['instansi'], 3, 150)) {
        $err['instansi'] = 'Asal instansi diisi 3 sampai 150 karakter.';
    }
    if (!panjangWajar($d['delegasi'], 3, 120)) {
        $err['delegasi'] = 'Nama delegasi diisi 3 sampai 120 karakter.';
    }

    $pax = filter_var($input['jumlah_pax'] ?? null, FILTER_VALIDATE_INT);
    if ($pax === false || $pax < 1 || $pax > MAKS_PAX) {
        $err['jumlah_pax'] = 'Jumlah yang hadir harus angka 1 sampai ' . MAKS_PAX . '.';
        $pax = 1;
    }
    $d['jumlah_pax'] = $pax;

    if (!in_array($d['status_kehadiran'], STATUS_KEHADIRAN, true)) {
        $err['status_kehadiran'] = 'Pilih status kehadiran dulu.';
    }

    // kategori: kalau tidak dikirim, pakai yang lama (PUT) atau "Undangan Umum" (POST)
    $kategoriMentah = $input['kategori_id'] ?? '';
    if ($kategoriMentah !== '' && $kategoriMentah !== null) {
        $kategoriId = filter_var($kategoriMentah, FILTER_VALIDATE_INT);
        $cek = $pdo->prepare('SELECT id FROM kategori_tamu WHERE id = :id');
        $cek->execute(['id' => $kategoriId === false ? 0 : $kategoriId]);
        if ($kategoriId === false || !$cek->fetch()) {
            $err['kategori_id'] = 'Kategori tamu tidak ditemukan.';
            $kategoriId = 0;
        }
    } elseif ($lama !== null) {
        $kategoriId = (int) $lama['kategori_id'];
    } else {
        $stmt = $pdo->prepare('SELECT id FROM kategori_tamu WHERE nama_kategori = :nama');
        $stmt->execute(['nama' => 'Undangan Umum']);
        $baris = $stmt->fetch();
        if (!$baris) {
            $err['kategori_id'] = 'Kategori tamu belum dipilih.';
            $kategoriId = 0;
        } else {
            $kategoriId = (int) $baris['id'];
        }
    }
    $d['kategori_id'] = $kategoriId;

    if ($err) {
        throw new ValidasiError($err);
    }
    return $d;
}

function ambilTamu(PDO $pdo, int $id): ?array
{
    $stmt = $pdo->prepare(SELECT_TAMU . ' WHERE t.id = :id');
    $stmt->execute(['id' => $id]);
    $row = $stmt->fetch();
    return $row ? rapikanTamu($row) : null;
}

// ===================== GET =====================
if ($method === 'GET') {
    wajibLogin();
    if ($id !== null) {
        $tamu = ambilTamu($pdo, $id);
        if ($tamu === null) {
            kirimError(404, 'TIDAK_DITEMUKAN', 'Data tamu tidak ditemukan.');
        }
        kirim(200, ['data' => $tamu]);
    }

    $where = [];
    $param = [];

    // pencarian nama delegasi / instansi
    $q = isset($_GET['q']) && is_string($_GET['q']) ? trim($_GET['q']) : '';
    if ($q !== '') {
        $where[] = '(t.delegasi LIKE :q1 OR t.instansi LIKE :q2)';
        $param['q1'] = '%' . $q . '%';
        $param['q2'] = '%' . $q . '%';
    }

    // filter status kehadiran
    $status = isset($_GET['status']) && is_string($_GET['status']) ? $_GET['status'] : '';
    if ($status !== '') {
        if (!in_array($status, STATUS_KEHADIRAN, true)) {
            kirimError(400, 'PARAMETER_TIDAK_VALID', 'Parameter status tidak valid.');
        }
        $where[] = 't.status_kehadiran = :status';
        $param['status'] = $status;
    }

    // filter per kegiatan: lewat kode (halaman undangan) atau id (halaman admin)
    $kode = isset($_GET['kode']) && is_string($_GET['kode']) ? $_GET['kode'] : '';
    if ($kode !== '') {
        $where[] = 't.kegiatan_id = :kegiatan_id';
        $param['kegiatan_id'] = idKegiatanDariKode($pdo, $kode);
    } elseif (isset($_GET['kegiatan_id']) && $_GET['kegiatan_id'] !== '') {
        $kid = filter_var($_GET['kegiatan_id'], FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        if ($kid === false) {
            kirimError(400, 'PARAMETER_TIDAK_VALID', 'Parameter kegiatan_id tidak valid.');
        }
        $where[] = 't.kegiatan_id = :kegiatan_id';
        $param['kegiatan_id'] = $kid;
    }

    $limit = angkaQuery('limit', 5, 1, 100);
    $page = angkaQuery('page', 1, 1, 100000);
    $offset = ($page - 1) * $limit;

    $sqlWhere = $where ? ' WHERE ' . implode(' AND ', $where) : '';

    // total data (untuk pagination)
    $stmt = $pdo->prepare('SELECT COUNT(*) FROM tamu_undangan t' . $sqlWhere);
    ikatNilai($stmt, $param);
    $stmt->execute();
    $total = (int) $stmt->fetchColumn();

    // data halaman yang diminta
    $stmt = $pdo->prepare(SELECT_TAMU . $sqlWhere . ' ORDER BY t.id DESC LIMIT :limit OFFSET :offset');
    ikatNilai($stmt, $param + ['limit' => $limit, 'offset' => $offset]);
    $stmt->execute();
    $rows = array_map('rapikanTamu', $stmt->fetchAll());

    kirim(200, [
        'data' => $rows,
        'meta' => [
            'total' => $total,
            'page' => $page,
            'limit' => $limit,
            'total_pages' => max(1, (int) ceil($total / $limit)),
        ],
    ]);
}

// ===================== POST =====================
if ($method === 'POST') {
    $input = bacaJson();
    $d = validasiTamu($pdo, $input, null);

    // kalau form dikirim dari link undangan, tamu dihubungkan ke kegiatannya
    $kegiatanId = null;
    $kode = teks($input, 'kode_kegiatan');
    if ($kode !== '') {
        $kegiatanId = idKegiatanDariKode($pdo, $kode);
    }

    $stmt = $pdo->prepare(
        'INSERT INTO tamu_undangan (kategori_id, kegiatan_id, instansi, delegasi, jumlah_pax, status_kehadiran)
         VALUES (:kategori_id, :kegiatan_id, :instansi, :delegasi, :jumlah_pax, :status_kehadiran)'
    );
    $stmt->bindValue(':kategori_id', $d['kategori_id'], PDO::PARAM_INT);
    $stmt->bindValue(':kegiatan_id', $kegiatanId, $kegiatanId === null ? PDO::PARAM_NULL : PDO::PARAM_INT);
    $stmt->bindValue(':instansi', $d['instansi']);
    $stmt->bindValue(':delegasi', $d['delegasi']);
    $stmt->bindValue(':jumlah_pax', $d['jumlah_pax'], PDO::PARAM_INT);
    $stmt->bindValue(':status_kehadiran', $d['status_kehadiran']);
    $stmt->execute();

    kirim(201, [
        'message' => 'Konfirmasi kehadiran berhasil disimpan',
        'data' => ambilTamu($pdo, (int) $pdo->lastInsertId()),
    ]);
}

// PUT dan DELETE wajib pakai ?id=
if ($id === null) {
    kirimError(400, 'ID_TIDAK_VALID', 'Parameter id wajib diisi.');
}

$tamuLama = ambilTamu($pdo, $id);
if ($tamuLama === null) {
    kirimError(404, 'TIDAK_DITEMUKAN', 'Data tamu tidak ditemukan.');
}

// ===================== PUT =====================
if ($method === 'PUT') {
    wajibPeran(['admin', 'petugas']);
    $d = validasiTamu($pdo, bacaJson(), $tamuLama);

    $stmt = $pdo->prepare(
        'UPDATE tamu_undangan
         SET kategori_id = :kategori_id, instansi = :instansi, delegasi = :delegasi,
             jumlah_pax = :jumlah_pax, status_kehadiran = :status_kehadiran
         WHERE id = :id'
    );
    $stmt->bindValue(':kategori_id', $d['kategori_id'], PDO::PARAM_INT);
    $stmt->bindValue(':instansi', $d['instansi']);
    $stmt->bindValue(':delegasi', $d['delegasi']);
    $stmt->bindValue(':jumlah_pax', $d['jumlah_pax'], PDO::PARAM_INT);
    $stmt->bindValue(':status_kehadiran', $d['status_kehadiran']);
    $stmt->bindValue(':id', $id, PDO::PARAM_INT);
    $stmt->execute();

    kirim(200, ['message' => 'Data tamu berhasil diperbarui', 'data' => ambilTamu($pdo, $id)]);
}

// ===================== DELETE =====================
wajibPeran(['admin']);
$stmt = $pdo->prepare('DELETE FROM tamu_undangan WHERE id = :id');
$stmt->execute(['id' => $id]);
kirimKosong();
