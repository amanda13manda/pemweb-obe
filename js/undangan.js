// js/undangan.js
// Kalau link undangan punya ?u=kode, isi halaman diambil dari database.
// Kalau tidak ada kode, isi bawaan di index.html tetap dipakai.
// QR di kartu dibuat dari link undangan tamu itu sendiri, jadi tiap tamu QR-nya beda.
// Petugas yang sudah login bisa scan QR itu lalu menekan "Tandai Hadir".

import { panggilApi, buatUrl, kodeKegiatan } from './api.js';
import { formatTanggal, titikJam, teksPengantarBawaan } from './utils.js';
import { buatQrSvg } from './qr.js';

const elTamu = document.querySelector('.qr-guest-name');
const elPengantar = document.querySelector('#kata-pengantar'); // BARU
const elHeroKegiatan = document.querySelector('#hero-kegiatan'); // BARU: teks kecil di atas judul beranda
const elTanggal = document.querySelector('#info-tanggal');
const elWaktu = document.querySelector('#info-waktu');
const elTempat = document.querySelector('#info-tempat');
const tabelRundown = document.querySelector('#tabel-rundown');
const elStatus = document.querySelector('#undangan-status');
const elQr = document.querySelector('.qr-code-img');

const panelPetugas = document.querySelector('#panel-petugas');
const infoPetugas = document.querySelector('#petugas-info');
const statusPetugas = document.querySelector('#petugas-status');
const tombolHadir = document.querySelector('#btn-tandai-hadir');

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
    elHeroKegiatan.textContent = data.nama_kegiatan.toUpperCase(); // BARU: ikut nama kegiatan
    // BARU: pakai kata pengantar buatan admin, kalau kosong pakai teks bawaan
    elPengantar.textContent = data.kata_pengantar || teksPengantarBawaan(data.nama_kegiatan);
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

// ganti gambar QR contoh dengan QR berisi link undangan tamu ini
function isiQr(kode) {
    const link = `${window.location.origin}${window.location.pathname}?u=${kode}`;
    try {
        const svg = buatQrSvg(link, 110);
        svg.classList.add('qr-code-img');
        elQr.replaceWith(svg);
    } catch (error) {
        // link terlalu panjang untuk encoder: gambar contoh dibiarkan
        console.error(error);
    }
}

// "2026-12-10 10:30:00" -> "10.30"
function jamHadir(teksWaktu) {
    return teksWaktu.slice(11, 16).replace(':', '.');
}

function tampilkanStatusHadir(data) {
    if (data.hadir_at) {
        infoPetugas.textContent = `Sudah hadir pukul ${jamHadir(data.hadir_at)} WITA (dicatat ${data.hadir_oleh ?? '-'}).`;
        tombolHadir.hidden = true;
    } else {
        infoPetugas.textContent = `${data.nama_tamu} belum check-in.`;
        tombolHadir.hidden = false;
        tombolHadir.disabled = false;
    }
}

// panel hanya muncul kalau yang membuka halaman sudah login sebagai admin / petugas
async function siapkanPanelPetugas(data) {
    try {
        const hasil = await panggilApi(buatUrl('auth.php'));
        const peran = hasil.user?.role;
        if (!hasil.ok || (peran !== 'admin' && peran !== 'petugas')) return;

        tampilkanStatusHadir(data);
        panelPetugas.hidden = false;

        tombolHadir.addEventListener('click', async () => {
            tombolHadir.disabled = true;
            statusPetugas.textContent = '';
            try {
                const res = await panggilApi(buatUrl('checkin.php'), {
                    method: 'POST',
                    body: { kode: kodeKegiatan },
                });
                if (!res.ok) {
                    statusPetugas.textContent = res.error?.message ?? 'Gagal mencatat kehadiran.';
                    tombolHadir.disabled = false;
                    return;
                }
                tampilkanStatusHadir(res.data);
                statusPetugas.textContent = res.data.sudah_sebelumnya
                    ? 'Tamu ini sudah check-in sebelumnya.'
                    : 'Kehadiran berhasil dicatat.';
            } catch (error) {
                console.error(error);
                statusPetugas.textContent = 'Server tidak bisa dihubungi.';
                tombolHadir.disabled = false;
            }
        });
    } catch (error) {
        console.error(error); // gagal cek login: halaman tamu tetap tampil biasa
    }
}

async function muatUndangan() {
    try {
        const hasil = await panggilApi(buatUrl('kegiatan.php', { kode: kodeKegiatan }));

        if (!hasil.ok) {
            throw new Error(hasil.error?.message ?? `HTTP ${hasil.status}`);
        }

        isiHalaman(hasil.data);
        isiQr(kodeKegiatan);
        siapkanPanelPetugas(hasil.data);
    } catch (error) {
        console.error(error);
        elStatus.textContent = 'Undangan tidak ditemukan atau gagal dimuat. Cek lagi link yang kamu terima.';
        elStatus.hidden = false;
    }
}

if (kodeKegiatan) {
    muatUndangan();
}
