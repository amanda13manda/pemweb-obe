<?php
declare(strict_types=1);

// api/me.php
// Mengembalikan profil user yang sedang login (tanpa password_hash).

require_once __DIR__ . '/_inti.php';

wajibMetode(['GET']);
$sesiUser = wajibLogin();

$stmt = db()->prepare('SELECT id, nama, email, role FROM users WHERE id = :id LIMIT 1');
$stmt->execute(['id' => $sesiUser['id']]);
$profil = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$profil) {
    kirimError(404, 'TIDAK_DITEMUKAN', 'Akun pengguna tidak ditemukan.');
}

$profil['id'] = (int) $profil['id'];

kirim(200, [
    'data' => $profil,
]);
