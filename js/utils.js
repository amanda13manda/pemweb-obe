/**
 * Menghitung ringkasan kehadiran dari data tamu yang sedang tampil
 * @param {Array} data - Array of objects data tamu (hasil dari api/tamu.php)
 * @returns {Object} Statistik kehadiran
 */
export function ringkasPresensi(data) {
    // Error Handling Dasar: Validasi tipe data input
    if (!Array.isArray(data)) {
        throw new TypeError('Data harus berupa array!');
    }

    // Menghitung total orang yang akan hadir (reduce)
    // Nama kolomnya mengikuti database: status_kehadiran dan jumlah_pax
    const totalOrangHadir = data.reduce((total, tamu) => {
        return tamu.status_kehadiran === 'Akan Hadir' ? total + tamu.jumlah_pax : total;
    }, 0);

    return {
        totalUndangan: data.length,
        totalOrangHadir: totalOrangHadir,
        jumlahHadir: data.filter(tamu => tamu.status_kehadiran === 'Akan Hadir').length,
        jumlahBerhalangan: data.filter(tamu => tamu.status_kehadiran === 'Berhalangan').length,
        jumlahTentatif: data.filter(tamu => tamu.status_kehadiran === 'Tentatif').length
    };
}

// 2026-09-13 -> Minggu, 13 September 2026
export function formatTanggal(teksTanggal) {
    const [tahun, bulan, hari] = teksTanggal.split('-').map(Number);
    const tanggal = new Date(tahun, bulan - 1, hari);
    return new Intl.DateTimeFormat('id-ID', { dateStyle: 'full' }).format(tanggal);
}

// (2026, 8, 13) -> 2026-09-13. Bulan dihitung dari 0 seperti di JavaScript
export function teksTanggal(tahun, bulan, hari) {
    return `${tahun}-${String(bulan + 1).padStart(2, '0')}-${String(hari).padStart(2, '0')}`;
}

// BARU: kalimat bawaan kartu ajakan, dipakai kalau kata pengantar dikosongkan admin
export function teksPengantarBawaan(namaKegiatan) {
    return `Dengan hormat, kami mengundang rekan-rekan untuk hadir di ${namaKegiatan || 'Seminar HMTK'} yang akan dilaksanakan pada:`;
}

// 09:00 -> 09.00
export function titikJam(jam) {
    return jam.replace(':', '.');
}
