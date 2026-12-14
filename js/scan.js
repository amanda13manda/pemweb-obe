// js/scan.js
// Halaman "Scan QR" untuk admin / petugas: kamera dibuka, QR undangan dibaca,
// lalu kodenya dikirim ke api/checkin.php.
// Pembaca QR memakai BarcodeDetector bawaan browser (Chrome di Android / komputer).

import { panggilApi, buatUrl } from './api.js';

const video = document.querySelector('#scan-video');
const tombolMulai = document.querySelector('#btn-scan-mulai');
const tombolStop = document.querySelector('#btn-scan-stop');
const elStatus = document.querySelector('#scan-status');
const elHasil = document.querySelector('#scan-hasil');
const formManual = document.querySelector('#form-scan-manual');
const inputKodeManual = document.querySelector('#scan-kode-manual');

let stream = null;
let detector = null;
let timer = null;
let sedangKirim = false;
let kodeTerakhir = '';
let waktuTerakhir = 0;

function setStatus(teks) {
    elStatus.textContent = teks;
}

// Ambil kode 10 karakter dari isi QR. QR dari situs lain ditolak.
function ambilKode(isiQr) {
    const teks = String(isiQr ?? '').trim();
    if (/^[a-f0-9]{10}$/i.test(teks)) {
        return teks.toLowerCase();
    }
    try {
        const url = new URL(teks);
        if (url.origin !== window.location.origin) return null;
        const kode = (url.searchParams.get('u') ?? '').toLowerCase();
        return /^[a-f0-9]{10}$/.test(kode) ? kode : null;
    } catch (error) {
        return null;
    }
}

function tampilkanHasil(data) {
    const jam = data.hadir_at ? data.hadir_at.slice(11, 16).replace(':', '.') : '';

    const nama = document.createElement('p');
    nama.className = 'scan-hasil-nama';
    nama.textContent = data.nama_tamu ?? 'Tamu';

    const keterangan = document.createElement('p');
    keterangan.textContent = data.sudah_sebelumnya
        ? `Sudah check-in sebelumnya${jam ? ` pukul ${jam} WITA` : ''}.`
        : `Hadir, tercatat pukul ${jam} WITA.`;

    elHasil.replaceChildren(nama, keterangan);
    elHasil.classList.toggle('peringatan', Boolean(data.sudah_sebelumnya));
    elHasil.hidden = false;
}

async function kirimKode(kode) {
    sedangKirim = true;
    try {
        const hasil = await panggilApi(buatUrl('checkin.php'), { method: 'POST', body: { kode } });
        if (!hasil.ok) {
            elHasil.hidden = true;
            setStatus(hasil.error?.message ?? 'Check-in gagal.');
            return;
        }
        setStatus('');
        tampilkanHasil(hasil.data);
        if (navigator.vibrate) navigator.vibrate(150);
    } catch (error) {
        console.error(error);
        setStatus('Server tidak bisa dihubungi.');
    } finally {
        sedangKirim = false;
    }
}

async function bacaFrame() {
    if (sedangKirim || !video.videoWidth) return;
    try {
        const hasil = await detector.detect(video);
        if (hasil.length === 0) return;

        const kode = ambilKode(hasil[0].rawValue);
        if (kode === null) {
            setStatus('QR ini bukan undangan HMTK.');
            return;
        }

        // QR yang sama yang masih di depan kamera tidak diproses berulang
        const sekarang = Date.now();
        if (kode === kodeTerakhir && sekarang - waktuTerakhir < 5000) return;
        kodeTerakhir = kode;
        waktuTerakhir = sekarang;

        await kirimKode(kode);
    } catch (error) {
        console.error(error);
    }
}

async function mulaiKamera() {
    if (!('BarcodeDetector' in window)) {
        setStatus('Browser ini belum bisa membaca QR di web. Pakai Chrome, atau scan dengan kamera HP biasa.');
        return;
    }
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        setStatus('Kamera hanya bisa dipakai lewat HTTPS (atau localhost).');
        return;
    }

    try {
        stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' },
            audio: false,
        });
    } catch (error) {
        console.error(error);
        setStatus('Kamera tidak bisa dibuka. Cek izin kamera di browser.');
        return;
    }

    detector = new BarcodeDetector({ formats: ['qr_code'] });
    video.srcObject = stream;
    video.hidden = false;
    await video.play();

    tombolMulai.hidden = true;
    tombolStop.hidden = false;
    elHasil.hidden = true;
    setStatus('Arahkan kamera ke QR tamu.');
    timer = setInterval(bacaFrame, 300);
}

function hentikanKamera() {
    clearInterval(timer);
    timer = null;
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }
    video.srcObject = null;
    video.hidden = true;
    tombolMulai.hidden = false;
    tombolStop.hidden = true;
    kodeTerakhir = '';
}

tombolMulai.addEventListener('click', mulaiKamera);
tombolStop.addEventListener('click', () => {
    hentikanKamera();
    setStatus('');
});

// kamera mati sendiri kalau pindah tab / layer, logout, atau halaman ditutup dari layar
document.addEventListener('click', event => {
    const tab = event.target.closest('[data-tab]');
    const pindah = event.target.closest('[data-goto], #btn-logout-admin');
    if ((tab && tab.dataset.tab !== 'panel-scan') || pindah) {
        hentikanKamera();
        setStatus('');
    }
});
document.addEventListener('visibilitychange', () => {
    if (document.hidden) hentikanKamera();
});

if (formManual && inputKodeManual) {
    formManual.addEventListener('submit', async event => {
        event.preventDefault();
        if (sedangKirim) return;

        const kode = ambilKode(inputKodeManual.value);
        if (kode === null) {
            elHasil.hidden = true;
            setStatus('Masukkan 10 karakter kode undangan HMTK yang valid atau link undangan resmi.');
            inputKodeManual.focus();
            return;
        }

        setStatus('Memeriksa kode undangan...');
        await kirimKode(kode);
        inputKodeManual.value = '';
    });
}