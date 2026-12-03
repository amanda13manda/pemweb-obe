<?php
declare(strict_types=1);

// api/_inti.php
// Fungsi bantu yang dipakai semua endpoint: header JSON, format response, dan validasi dasar.

ini_set('display_errors', '0'); // error PHP jangan ikut tampil di response, cukup masuk log
header('Content-Type: application/json; charset=utf-8');
if (!headers_sent()) {
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    header('Referrer-Policy: strict-origin-when-cross-origin');
}

const STATUS_KEHADIRAN = ['Akan Hadir', 'Berhalangan', 'Tentatif'];
const MAKS_PAX = 5;

// Dilempar kalau input gagal validasi, nanti jadi response 422
class ValidasiError extends Exception
{
    public array $fields;

    public function __construct(array $fields)
    {
        parent::__construct('Data tidak valid');
        $this->fields = $fields;
    }
}

function kirim(int $status, array $isi): void
{
    http_response_code($status);
    echo json_encode($isi, JSON_UNESCAPED_UNICODE);
    exit;
}

function kirimKosong(): void
{
    http_response_code(204);
    exit;
}

// Format error yang sama di semua endpoint: {error:{code,message,fields}}
function kirimError(int $status, string $kode, string $pesan, array $fields = []): void
{
    $error = ['code' => $kode, 'message' => $pesan];
    if ($fields) {
        $error['fields'] = $fields;
    }
    kirim($status, ['error' => $error]);
}

// Semua error yang tidak ditangkap berakhir di sini.
// Detail aslinya hanya masuk log server, client cuma dapat pesan umum.
set_exception_handler(function (Throwable $e): void {
    if ($e instanceof ValidasiError) {
        kirimError(422, 'VALIDASI_GAGAL', 'Periksa kembali data yang diisi.', $e->fields);
    }
    error_log((string) $e);
    kirimError(500, 'SERVER_ERROR', 'Terjadi kesalahan internal pada server.');
});

// koneksi database dipanggil setelah handler di atas, supaya error .env juga ditangkap
require_once dirname(__DIR__) . '/config/database.php';

// ---------- session & autentikasi / RBAC ----------

if (session_status() === PHP_SESSION_NONE) {
    $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['SERVER_PORT'] ?? '') === '443');

    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'domain' => '',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function penggunaAktif(): ?array
{
    if (empty($_SESSION['user']) || !is_array($_SESSION['user'])) {
        return null;
    }

    $id = filter_var($_SESSION['user']['id'] ?? null, FILTER_VALIDATE_INT);
    $role = $_SESSION['user']['role'] ?? '';
    $nama = $_SESSION['user']['nama'] ?? '';
    $email = $_SESSION['user']['email'] ?? '';

    if ($id === false || $id <= 0 || !in_array($role, ['admin', 'petugas', 'viewer'], true)) {
        return null;
    }

    return [
        'id' => $id,
        'nama' => (string) $nama,
        'email' => (string) $email,
        'role' => $role,
    ];
}

function wajibLogin(): array
{
    $user = penggunaAktif();
    if ($user === null) {
        kirimError(401, 'BELUM_LOGIN', 'Silakan login terlebih dahulu.');
    }
    return $user;
}

function wajibPeran(array $peranDiizinkan): array
{
    $user = wajibLogin();
    if (!in_array($user['role'], $peranDiizinkan, true)) {
        kirimError(403, 'AKSES_DITOLAK', 'Anda tidak memiliki hak akses untuk tindakan ini.');
    }
    return $user;
}

// ---------- middleware sederhana ----------

function wajibMetode(array $boleh): void
{
    if (!in_array($_SERVER['REQUEST_METHOD'], $boleh, true)) {
        header('Allow: ' . implode(', ', $boleh));
        kirimError(405, 'METODE_TIDAK_DIIZINKAN', 'Method tidak diizinkan.');
    }
}

// Baca body JSON. Content-Type dicek dulu, JSON rusak = 400
function bacaJson(): array
{
    $tipe = $_SERVER['CONTENT_TYPE'] ?? '';
    if (stripos($tipe, 'application/json') !== 0) {
        kirimError(415, 'TIPE_TIDAK_DIDUKUNG', 'Content-Type harus application/json.');
    }

    try {
        $data = json_decode(file_get_contents('php://input'), true, 512, JSON_THROW_ON_ERROR);
    } catch (JsonException $e) {
        kirimError(400, 'JSON_RUSAK', 'Format JSON tidak valid.');
    }

    if (!is_array($data)) {
        kirimError(400, 'JSON_RUSAK', 'Body JSON harus berupa object.');
    }
    return $data;
}

// ---------- baca parameter URL ----------

function idDariQuery(): ?int
{
    if (!isset($_GET['id'])) {
        return null;
    }
    $id = filter_var($_GET['id'], FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($id === false) {
        kirimError(400, 'ID_TIDAK_VALID', 'Parameter id tidak valid.');
    }
    return $id;
}

// Untuk limit / page. Kalau tidak diisi pakai nilai bawaan, kalau salah = 400
function angkaQuery(string $nama, int $bawaan, int $min, int $maks): int
{
    if (!isset($_GET[$nama]) || $_GET[$nama] === '') {
        return $bawaan;
    }
    $nilai = filter_var($_GET[$nama], FILTER_VALIDATE_INT);
    if ($nilai === false || $nilai < $min || $nilai > $maks) {
        kirimError(400, 'PARAMETER_TIDAK_VALID', "Parameter {$nama} harus angka {$min} sampai {$maks}.");
    }
    return $nilai;
}

// ---------- fungsi validasi kecil ----------

function teks(array $input, string $kunci): string
{
    $nilai = $input[$kunci] ?? '';
    return is_scalar($nilai) ? trim((string) $nilai) : '';
}

function panjangWajar(string $s, int $min, int $maks): bool
{
    $n = mb_strlen($s);
    return $n >= $min && $n <= $maks;
}

function tanggalValid(string $s): bool
{
    $d = DateTime::createFromFormat('Y-m-d', $s);
    return $d !== false && $d->format('Y-m-d') === $s;
}

function jamValid(string $s): bool
{
    return (bool) preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $s);
}

// jam dari MySQL formatnya 09:00:00, dipotong jadi 09:00
function potongJam(?string $jam): ?string
{
    return $jam === null ? null : substr($jam, 0, 5);
}

// Pasang nilai ke prepared statement. Angka diikat sebagai INT, sisanya STRING.
function ikatNilai(PDOStatement $stmt, array $param): void
{
    foreach ($param as $nama => $nilai) {
        $stmt->bindValue(':' . $nama, $nilai, is_int($nilai) ? PDO::PARAM_INT : PDO::PARAM_STR);
    }
}
