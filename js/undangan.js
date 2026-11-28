// js/undangan.js
// Kalau link undangan punya ?u=kode, isi halaman diambil dari database.
// Kalau tidak ada kode, isi bawaan di index.html tetap dipakai.

import { panggilApi, buatUrl, kodeKegiatan } from './api.js';
import { formatTanggal, titikJam } from './utils.js';

const elTamu = document.querySelector('.qr-guest-name');
const elKegiatan = document.querySelector('#nama-kegiatan');
const elTanggal = document.querySelector('#info-tanggal');
const elWaktu = document.querySelector('#info-waktu');
const elTempat = document.querySelector('#info-tempat');
const tabelRundown = document.querySelector('#tabel-rundown');
const elStatus = document.querySelector('#undangan-status');

function formatWaktu(mulai, selesai) {
    const akhir = selesai ? `${titikJam(selesai)} WITA` : 'Selesai';
    return `${titikJam(mulai)} WITA – ${akhir}`;
}

function buatBarisRundown({ jam, acara }) {
    const baris = document.createElement('div');
    baris.className = 'r-row';

    const sel1 = document.createElement('div');
    sel1.className = 'r-cell bg-time-blue width-time';
    sel1.textContent = jam;

    const sel2 = document.createElement('div');
    sel2.className = 'r-cell bg-event-creme width-event';
    sel2.textContent = acara;

    baris.append(sel1, sel2);
    return baris;
}

function isiHalaman(data) {
    elTamu.textContent = data.nama_tamu;
    elKegiatan.textContent = data.nama_kegiatan;
    elTanggal.textContent = formatTanggal(data.tanggal);
    elWaktu.textContent = formatWaktu(data.waktu_mulai, data.waktu_selesai);
    elTempat.textContent = data.tempat;
    document.title = `Undangan ${data.nama_kegiatan}`;

    // baris pertama (judul tabel) dibiarkan, sisanya diganti
    tabelRundown.querySelectorAll('.r-row:not(:first-child)').forEach(baris => baris.remove());
    for (const item of data.rundown) {
        tabelRundown.append(buatBarisRundown(item));
    }
}

async function muatUndangan() {
    try {
        const hasil = await panggilApi(buatUrl('kegiatan.php', { kode: kodeKegiatan }));

        if (!hasil.ok) {
            throw new Error(hasil.error?.message ?? `HTTP ${hasil.status}`);
        }

        isiHalaman(hasil.data);
    } catch (error) {
        console.error(error);
        elStatus.textContent = 'Undangan tidak ditemukan atau gagal dimuat. Cek lagi link yang kamu terima.';
        elStatus.hidden = false;
    }
}

if (kodeKegiatan) {
    muatUndangan();
}
