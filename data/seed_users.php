<?php
declare(strict_types=1);

// data/seed_users.php
// Jalankan via CLI untuk mengisi akun uji coba (admin, petugas, viewer).

require_once dirname(__DIR__) . '/config/database.php';

$pdo = db();

$akunAwal = [
    [
        'nama' => 'Admin HMTK',
        'email' => 'admin@hmtk.local',
        'password' => 'AdminHMTK#2026',
        'role' => 'admin',
    ],
    [
        'nama' => 'Petugas Registrasi',
        'email' => 'petugas@hmtk.local',
        'password' => 'PetugasHMTK#2026',
        'role' => 'petugas',
    ],
    [
        'nama' => 'Viewer Panitia',
        'email' => 'viewer@hmtk.local',
        'password' => 'ViewerHMTK#2026',
        'role' => 'viewer',
    ],
];

$cek = $pdo->prepare('SELECT id FROM users WHERE email = :email');
$insert = $pdo->prepare(
    'INSERT INTO users (nama, email, password_hash, role) VALUES (:nama, :email, :password_hash, :role)'
);

foreach ($akunAwal as $akun) {
    $cek->execute(['email' => $akun['email']]);
    if ($cek->fetch()) {
        echo "Lewati (sudah ada): {$akun['email']} ({$akun['role']})\n";
        continue;
    }

    $hash = password_hash($akun['password'], PASSWORD_DEFAULT);
    $insert->execute([
        'nama' => $akun['nama'],
        'email' => $akun['email'],
        'password_hash' => $hash,
        'role' => $akun['role'],
    ]);

    echo "Berhasil dibuat: {$akun['email']} [{$akun['role']}]\n";
}
