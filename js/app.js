// js/app.js
// Halaman tamu: ganti tema (Web Storage) dan form RSVP.
// Daftar tamu, edit, dan hapus ada di halaman admin (js/admin.js).

import { panggilApi, buatUrl, kodeKegiatan } from './api.js';

const themeButton = document.querySelector('#theme-button');

// Web Storage: Preferensi Tema (Light / Dark)
let savedTheme = 'light';
try {
  savedTheme = localStorage.getItem('theme') ?? 'light';
} catch (error) {
  console.error('localStorage tidak bisa dipakai:', error);
}
document.documentElement.dataset.theme = savedTheme;

if (themeButton) {
  themeButton.addEventListener('click', () => {
    const currentTheme = document.documentElement.dataset.theme;
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';

    document.documentElement.dataset.theme = nextTheme;
    try {
      localStorage.setItem('theme', nextTheme);
    } catch (error) {
      console.error('localStorage tidak bisa dipakai:', error);
    }
  });
}

// Validasi Form RSVP (validasi di browser, server tetap memeriksa ulang)
const formRsvp = document.querySelector('#form-rsvp');
const formStatus = document.querySelector('#form-status');

function validateForm(data) {
    const errors = {};

    const instansi = String(data.get('nama_instansi') ?? '').trim();
    if (instansi === '') {
        errors.nama_instansi = 'Kolom asal instansi wajib diisi.';
    } else if (instansi.length < 3) {
        errors.nama_instansi = 'Asal instansi minimal harus 3 karakter.';
    } else if (instansi.length > 150) {
        errors.nama_instansi = 'Asal instansi maksimal 150 karakter.';
    }

    const delegasi = String(data.get('nama_delegasi') ?? '').trim();
    if (delegasi === '') {
        errors.nama_delegasi = 'Kolom nama delegasi wajib diisi.';
    } else if (delegasi.length < 3) {
        errors.nama_delegasi = 'Nama delegasi minimal harus 3 karakter.';
    } else if (delegasi.length > 120) {
        errors.nama_delegasi = 'Nama delegasi maksimal 120 karakter.';
    }

    const jumlahRaw = data.get('jumlah_hadir');
    const jumlah = Number(jumlahRaw);
    if (jumlahRaw === '') {
        errors.jumlah_hadir = 'Jumlah hadir wajib diisi.';
    } else if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > 5) {
        errors.jumlah_hadir = 'Jumlah hadir harus angka 1 sampai 5.';
    }

    const statusKehadiran = String(data.get('status_kehadiran') ?? '').trim();
    const opsiSah = ['Akan Hadir', 'Berhalangan', 'Tentatif'];

    if (statusKehadiran === '') {
        errors.status_kehadiran = 'Silakan pilih status kehadiran terlebih dahulu.';
    } else if (!opsiSah.includes(statusKehadiran)) {
        errors.status_kehadiran = 'Pilihan status kehadiran tidak sah atau tidak tersedia.';
    }

    return errors;
}

// Nama kolom di database beda dengan nama field di form, jadi dipetakan di sini
const petaFieldForm = {
    instansi: 'nama_instansi',
    delegasi: 'nama_delegasi',
    jumlah_pax: 'jumlah_hadir',
    status_kehadiran: 'status_kehadiran'
};

// Tampilkan pesan error di bawah masing-masing field
function tampilkanErrorForm(errors) {
    for (const [field, message] of Object.entries(errors)) {
        const errorElement = document.querySelector(`#error-${field}`);
        if (errorElement) {
            errorElement.textContent = message;
        }
        if (formRsvp.elements[field]) {
            formRsvp.elements[field].setAttribute('aria-invalid', 'true');
        }
    }

    const firstField = Object.keys(errors)[0];
    if (firstField && formRsvp.elements[firstField]) {
        formRsvp.elements[firstField].focus();
    }
}

if (formRsvp) {
    formRsvp.addEventListener('submit', event => {
        event.preventDefault();

        const data = new FormData(formRsvp);
        const errors = validateForm(data);

        document.querySelectorAll('.error').forEach(el => el.textContent = '');
        document.querySelectorAll('[aria-invalid="true"]').forEach(el => el.removeAttribute('aria-invalid'));
        if (formStatus) {
            formStatus.textContent = '';
            formStatus.style.backgroundColor = 'transparent';
        }

        if (Object.keys(errors).length > 0) {
            tampilkanErrorForm(errors);

            if (formStatus) {
                formStatus.textContent = 'Periksa kembali data yang belum valid.';
                formStatus.style.color = '#d9534f';
                formStatus.style.backgroundColor = '#fdf7f7';
            }
            return;
        }

        if (formStatus) {
            formStatus.textContent = 'Menyimpan data ke server...';
            formStatus.style.color = '#3c763d';
            formStatus.style.backgroundColor = '#dff0d8';
        }

        // Panggil fungsi kirim ke database via API POST
        tambahTamuKeDatabase(
            data.get('nama_instansi'),
            data.get('nama_delegasi'),
            Number(data.get('jumlah_hadir')),
            data.get('status_kehadiran')
        );
    })
}

async function tambahTamuKeDatabase(instansi, delegasi, jumlah, status) {
    try {
        // Kategori tidak dikirim, server otomatis memakai "Undangan Umum".
        // kode_kegiatan hanya ada kalau halaman dibuka dari link undangan (?u=...)
        const payload = {
            instansi: instansi,
            delegasi: delegasi,
            jumlah_pax: jumlah,
            status_kehadiran: status
        };
        if (kodeKegiatan) {
            payload.kode_kegiatan = kodeKegiatan;
        }

        const hasil = await panggilApi(buatUrl('tamu.php'), { method: 'POST', body: payload });

        if (!hasil.ok) {
            // Error validasi dari server (422) ditampilkan di bawah field yang bermasalah
            if (hasil.error?.fields) {
                const errorForm = {};
                for (const [field, pesan] of Object.entries(hasil.error.fields)) {
                    errorForm[petaFieldForm[field] ?? field] = pesan;
                }
                tampilkanErrorForm(errorForm);
            }
            throw new Error(hasil.error?.message ?? 'Gagal menyimpan data ke database');
        }

        if (formStatus) {
            formStatus.textContent = 'Sukses! ' + hasil.message;
            formStatus.style.color = '#3c763d';
            formStatus.style.backgroundColor = '#dff0d8';
        }

        // Kosongkan form setelah berhasil terkirim
        formRsvp.reset();

    } catch (error) {
        console.error("Error POST:", error);
        if (formStatus) {
            formStatus.textContent = 'Gagal menyimpan: ' + error.message;
            formStatus.style.color = '#d9534f';
            formStatus.style.backgroundColor = '#fdf7f7';
        }
    }
}
