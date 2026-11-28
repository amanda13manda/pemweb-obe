// js/api.js
// Fungsi bantu untuk memanggil API PHP, dipakai oleh app.js, admin.js, dan undangan.js

// Kode undangan dari link, contoh: index.html?u=b2cc86fc5e (kosong kalau link biasa)
export const kodeKegiatan = new URLSearchParams(window.location.search).get('u');

// buatUrl('tamu.php', { q: 'maya', page: 2 }) -> ./api/tamu.php?q=maya&page=2
// Nilai yang kosong tidak ikut ditempel
export function buatUrl(file, query = {}) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
        if (value !== '' && value !== null && value !== undefined) {
            params.set(key, value);
        }
    }
    const teksQuery = params.toString();
    return `./api/${file}` + (teksQuery ? `?${teksQuery}` : '');
}

// Satu fungsi untuk semua request. Hasilnya selalu object { ok, status, data, meta, message, error }
// Kalau server tidak bisa dihubungi, fetch melempar error, jadi pemanggil tetap perlu try/catch
export async function panggilApi(url, { method = 'GET', body = null } = {}) {
    const opsi = { method, headers: { Accept: 'application/json' } };

    if (body !== null) {
        opsi.headers['Content-Type'] = 'application/json';
        opsi.body = JSON.stringify(body);
    }

    const response = await fetch(url, opsi);

    // 204 (hapus berhasil) memang tidak punya body
    const payload = response.status === 204 ? {} : await response.json().catch(() => ({}));

    return {
        ok: response.ok,
        status: response.status,
        data: payload.data,
        meta: payload.meta,
        user: payload.user,
        message: payload.message,
        error: payload.error,
    };
}
