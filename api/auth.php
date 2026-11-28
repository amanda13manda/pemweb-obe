<?php
declare(strict_types=1);

// api/auth.php
// Endpoint autentikasi panitia/admin:
// - GET  : cek status sesi aktif (mengembalikan { user: ... | null })
// - POST : login (email + password) atau logout (action: 'logout')

require_once __DIR__ . '/_inti.php';

wajibMetode(['GET', 'POST']);

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    kirim(200, ['user' => penggunaAktif()]);
}

$data = bacaJson();
$aksi = strtolower(teks($data, 'action'));

if ($aksi === 'logout') {
    $userAktif = penggunaAktif();

    $_SESSION = [];

    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(
            session_name(),
            '',
            [
                'expires' => time() - 42000,
                'path' => $params['path'] ?: '/',
                'domain' => $params['domain'] ?: '',
                'secure' => (bool) $params['secure'],
                'httponly' => (bool) $params['httponly'],
                'samesite' => $params['samesite'] ?: 'Lax',
            ]
        );
    }

    session_destroy();

    kirim(200, [
        'user' => null,
        'message' => $userAktif ? 'Berhasil logout.' : 'Sesi sudah berakhir.',
    ]);
}

// Default POST action: login menggunakan email + password
$email = strtolower(teks($data, 'email'));
$password = isset($data['password']) && is_scalar($data['password'])
    ? (string) $data['password']
    : '';

$fields = [];
if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $fields['email'] = 'Masukkan alamat email yang valid.';
}
if ($password === '') {
    $fields['password'] = 'Password wajib diisi.';
}
if ($fields) {
    throw new ValidasiError($fields);
}

$stmt = db()->prepare(
    'SELECT id, nama, email, password_hash, role
     FROM users
     WHERE email = :email
     LIMIT 1'
);
$stmt->execute(['email' => $email]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$user || !password_verify($password, (string) $user['password_hash'])) {
    kirimError(401, 'LOGIN_GAGAL', 'Email atau password salah.');
}

$role = (string) $user['role'];
if (!in_array($role, ['admin', 'petugas', 'viewer'], true)) {
    kirimError(403, 'ROLE_TIDAK_VALID', 'Peran akun tidak dikenali.');
}

session_regenerate_id(true);

$_SESSION['user'] = [
    'id' => (int) $user['id'],
    'nama' => (string) $user['nama'],
    'email' => (string) $user['email'],
    'role' => $role,
];

kirim(200, [
    'user' => $_SESSION['user'],
    'message' => 'Login berhasil.',
]);
