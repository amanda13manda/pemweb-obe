<?php
declare(strict_types=1);

// 1. Middleware Header JSON & CORS
header('Content-Type: application/json; charset=utf-8');

// Panggil file koneksi database PDO dari folder config
require_once dirname(__DIR__) . '/config/database.php';

$method = $_SERVER['REQUEST_METHOD'];

try {
    $pdo = db(); // Mengambil instance PDO
    
    // ==========================================
    // A. METHOD GET: Read Data (List, Search & Pagination)
    // ==========================================
    if ($method === 'GET') {
        $search = $_GET['q'] ?? null;
        $limit = filter_var($_GET['limit'] ?? 5, FILTER_VALIDATE_INT);
        $page = filter_var($_GET['page'] ?? 1, FILTER_VALIDATE_INT);
        $offset = ($page - 1) * $limit;

        if ($search) {
            // Pencarian dengan filter LIKE serta pembatasan LIMIT dan OFFSET
            $stmt = $pdo->prepare('
                SELECT t.id, t.instansi, t.delegasi, t.jumlah_pax, t.status_kehadiran, k.nama_kategori 
                FROM tamu_undangan t 
                JOIN kategori_tamu k ON k.id = t.kategori_id 
                WHERE t.delegasi LIKE :search OR t.instansi LIKE :search 
                ORDER BY t.id DESC
                LIMIT :limit OFFSET :offset
            ');
            $stmt->bindValue(':search', '%' . $search . '%', PDO::PARAM_STR);
            $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
            $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
            $stmt->execute();
        } else {
            // Ambil semua data tamu dengan pagination LIMIT dan OFFSET
            $stmt = $pdo->prepare('
                SELECT t.id, t.instansi, t.delegasi, t.jumlah_pax, t.status_kehadiran, k.nama_kategori 
                FROM tamu_undangan t 
                JOIN kategori_tamu k ON k.id = t.kategori_id 
                ORDER BY t.id DESC
                LIMIT :limit OFFSET :offset
            ');
            $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
            $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
            $stmt->execute();
        }

        $data = $stmt->fetchAll();
        
        http_response_code(200);
        echo json_encode([
            'success' => true,
            'count' => count($data),
            'data' => $data
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // ==========================================
    // B. METHOD POST: Create Data Baru
    // ==========================================
    if ($method === 'POST') {
        $payload = json_decode(file_get_contents('php://input'), true, 512, JSON_THROW_ON_ERROR);

        if (!is_array($payload)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Body JSON harus berupa object']);
            exit;
        }

        // Validasi server-side
        $kategori_id = filter_var($payload['kategori_id'] ?? null, FILTER_VALIDATE_INT);
        $instansi = trim((string)($payload['instansi'] ?? ''));
        $delegasi = trim((string)($payload['delegasi'] ?? ''));
        $jumlah_pax = filter_var($payload['jumlah_pax'] ?? 1, FILTER_VALIDATE_INT);
        $status_kehadiran = trim((string)($payload['status_kehadiran'] ?? 'Akan Hadir'));

        if (!$kategori_id || $instansi === '' || $delegasi === '' || strlen($delegasi) > 100 || $jumlah_pax < 1) {
            http_response_code(422);
            echo json_encode([
                'success' => false, 
                'error' => 'Data tidak valid. Periksa kembali kategori, instansi, nama delegasi (maks 100 karakter), dan jumlah pax minimal 1.'
            ]);
            exit;
        }

        // Eksekusi INSERT dengan Prepared Statement
        $stmt = $pdo->prepare('
            INSERT INTO tamu_undangan (kategori_id, instansi, delegasi, jumlah_pax, status_kehadiran) 
            VALUES (:kategori_id, :instansi, :delegasi, :jumlah_pax, :status_kehadiran)
        ');
        $stmt->execute([
            'kategori_id' => $kategori_id,
            'instansi' => $instansi,
            'delegasi' => $delegasi,
            'jumlah_pax' => $jumlah_pax,
            'status_kehadiran' => $status_kehadiran
        ]);

        http_response_code(201);
        echo json_encode([
            'success' => true,
            'message' => 'Data tamu undangan berhasil ditambahkan',
            'data' => [
                'id' => (int)$pdo->lastInsertId(),
                'instansi' => $instansi,
                'delegasi' => $delegasi,
                'jumlah_pax' => $jumlah_pax
            ]
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // ==========================================
    // C. METHOD PUT / PATCH: Update Data
    // ==========================================
    if ($method === 'PUT' || $method === 'PATCH') {
        $id = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT);
        if (!$id) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'ID parameter tidak valid']);
            exit;
        }

        // Cek apakah data tamu dengan ID tersebut ada (Existence Check)
        $checkStmt = $pdo->prepare('SELECT id FROM tamu_undangan WHERE id = :id');
        $checkStmt->execute(['id' => $id]);
        if (!$checkStmt->fetch()) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Data tamu undangan tidak ditemukan']);
            exit;
        }

        $payload = json_decode(file_get_contents('php://input'), true, 512, JSON_THROW_ON_ERROR);
        
        $instansi = trim((string)($payload['instansi'] ?? ''));
        $delegasi = trim((string)($payload['delegasi'] ?? ''));
        $jumlah_pax = filter_var($payload['jumlah_pax'] ?? 1, FILTER_VALIDATE_INT);
        $status_kehadiran = trim((string)($payload['status_kehadiran'] ?? 'Akan Hadir'));

        if ($instansi === '' || $delegasi === '' || $jumlah_pax < 1) {
            http_response_code(422);
            echo json_encode(['success' => false, 'error' => 'Validasi gagal: Periksa input pembaruan data']);
            exit;
        }

        // Eksekusi UPDATE dengan Prepared Statement
        $stmt = $pdo->prepare('
            UPDATE tamu_undangan 
            SET instansi = :instansi, delegasi = :delegasi, jumlah_pax = :jumlah_pax, status_kehadiran = :status_kehadiran 
            WHERE id = :id
        ');
        $stmt->execute([
            'instansi' => $instansi,
            'delegasi' => $delegasi,
            'jumlah_pax' => $jumlah_pax,
            'status_kehadiran' => $status_kehadiran,
            'id' => $id
        ]);

        http_response_code(200);
        echo json_encode([
            'success' => true,
            'message' => 'Data tamu berhasil diperbarui'
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // ==========================================
    // D. METHOD DELETE: Hapus Data
    // ==========================================
    if ($method === 'DELETE') {
        $id = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT);
        if (!$id) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'ID parameter tidak valid']);
            exit;
        }

        // Existence check
        $checkStmt = $pdo->prepare('SELECT id FROM tamu_undangan WHERE id = :id');
        $checkStmt->execute(['id' => $id]);
        if (!$checkStmt->fetch()) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Data tamu tidak ditemukan']);
            exit;
        }

        $stmt = $pdo->prepare('DELETE FROM tamu_undangan WHERE id = :id');
        $stmt->execute(['id' => $id]);

        // Status 204 No Content untuk sukses hapus tanpa body response
        http_response_code(204);
        exit;
    }

    // Jika method di luar ketentuan (Misal: PUT tanpa ID, atau DELETE tanpa method valid)
    header('Allow: GET, POST, PUT, PATCH, DELETE');
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method tidak diizinkan']);
    exit;

} catch (JsonException $je) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Format JSON rusak atau tidak valid']);
    exit;
} catch (Throwable $e) {
    // Error Handling Aman: Catat detail asli di server log, tampilkan pesan generik ke client
    error_log((string)$e);
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Terjadi kesalahan internal pada server']);
    exit;
}
