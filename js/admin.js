// js/admin.js
// Halaman admin: autentikasi sesi, buat undangan, kalender kegiatan, dan kelola data RSVP tamu.

import { panggilApi, buatUrl, kodeKegiatan } from './api.js';
import { formatTanggal, teksTanggal, ringkasPresensi, teksPengantarBawaan } from './utils.js';

// ---------- elemen ----------
const tombolTambah = document.querySelector('#btn-tambah-undangan');
// tombol + Undangan hanya tampil di halaman utama, tidak di halaman tamu (link ?u=...)
tombolTambah.hidden = Boolean(kodeKegiatan);
const statusAdmin = document.querySelector('#admin-status');

const blokLoginAdmin = document.querySelector('#blok-login-admin');
const formLoginAdmin = document.querySelector('#form-login-admin');
const loginStatus = document.querySelector('#login-status');
const kontenAdminTerautentikasi = document.querySelector('#konten-admin-terautentikasi');
const labelUserAktif = document.querySelector('#label-user-aktif');
const btnLogoutAdmin = document.querySelector('#btn-logout-admin');

const formUndangan = document.querySelector('#form-undangan');
const wadahRundown = document.querySelector('#rundown-input');
const daftarUndangan = document.querySelector('#daftar-undangan');
const tombolBatalEdit = document.querySelector('#btn-batal-edit');
const tombolKosongkan = document.querySelector('#btn-kosongkan');

const labelBulan = document.querySelector('#label-bulan');
const gridKalender = document.querySelector('#grid-kalender');
const formKalender = document.querySelector('#form-kalender');
const daftarKalender = document.querySelector('#daftar-kalender');
const tombolBatalKalender = document.querySelector('#btn-batal-kalender');

const filterKegiatan = document.querySelector('#filter-kegiatan');
const filterStatus = document.querySelector('#filter-status');
const cariRsvp = document.querySelector('#cari-rsvp');
const badanRsvp = document.querySelector('#badan-rsvp');
const formRsvpEdit = document.querySelector('#form-rsvp-edit');
const selectKategori = document.querySelector('#r-kategori_id');
const btnPrevRsvp = document.querySelector('#btn-prev-rsvp');
const btnNextRsvp = document.querySelector('#btn-next-rsvp');
const infoRsvp = document.querySelector('#info-rsvp');
const ringkasanRsvp = document.querySelector('#ringkasan-rsvp');

// ---------- data yang sedang dipakai ----------
let userAktif = null;
let dataKegiatan = [];
let dataKalender = [];
let dataTamu = [];
let halamanTamu = 1;
let totalHalamanTamu = 1;
const tamuPerHalaman = 10;
let bulanAktif = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

// ---------- fungsi bantu ----------

function pesan(teks, jenis = 'info') {
    statusAdmin.textContent = teks;
    statusAdmin.dataset.jenis = jenis;
}

function tampilkanPesanLogin(teks, jenis = 'info') {
    if (!loginStatus) return;
    loginStatus.textContent = teks;
    loginStatus.dataset.jenis = jenis;
}

function bersihkanErrorLogin() {
    if (!formLoginAdmin) return;
    formLoginAdmin.querySelectorAll('.form-error').forEach(el => { el.textContent = ''; });
    formLoginAdmin.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
    tampilkanPesanLogin('');
}

// Tampilkan error di bawah field. prefix: u = undangan, k = kalender, r = rsvp/tamu
function tampilkanError(form, prefix, errors) {
    form.querySelectorAll('.form-error').forEach(el => { el.textContent = ''; });
    form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));

    const kunci = Object.keys(errors);
    for (const key of kunci) {
        const span = document.getElementById(`err-${prefix}-${key}`);
        if (span) span.textContent = errors[key];
        document.getElementById(`${prefix}-${key}`)?.setAttribute('aria-invalid', 'true');
    }

    if (kunci.length) {
        const pertama = kunci[0] === 'rundown'
            ? wadahRundown.querySelector('input')
            : document.getElementById(`${prefix}-${kunci[0]}`);
        pertama?.focus();
    }
}

function bersihkanError(form) {
    tampilkanError(form, '', {});
}

function buatTombol(label, aksi, id) {
    const tombol = document.createElement('button');
    tombol.type = 'button';
    tombol.className = 'topbar-btn';
    tombol.textContent = label;
    tombol.dataset.aksi = aksi;
    tombol.dataset.id = id;
    return tombol;
}

// Konfirmasi hapus di dalam halaman (bukan pop-up confirm).
// Tombol aksi di kartu/baris disembunyikan, diganti pertanyaan + tombol "Ya, Hapus" dan "Batal".
function mintaKonfirmasi(wadah, pertanyaan, saatYa, labelYa = 'Ya, Hapus') {
    if (wadah.querySelector('.konfirmasi')) return; // sudah terbuka

    const tombolAsli = [...wadah.children];
    tombolAsli.forEach(el => { el.hidden = true; });

    const kotak = document.createElement('div');
    kotak.className = 'konfirmasi';
    kotak.setAttribute('role', 'alert');

    const teks = document.createElement('span');
    teks.className = 'konfirmasi-teks';
    teks.textContent = pertanyaan;

    const tombolYa = document.createElement('button');
    tombolYa.type = 'button';
    tombolYa.className = 'topbar-btn btn-bahaya';
    tombolYa.textContent = labelYa;

    const tombolBatal = document.createElement('button');
    tombolBatal.type = 'button';
    tombolBatal.className = 'topbar-btn';
    tombolBatal.textContent = 'Batal';

    tombolYa.addEventListener('click', () => {
        tombolYa.disabled = true;
        tombolBatal.disabled = true;
        saatYa();
    });
    tombolBatal.addEventListener('click', () => {
        kotak.remove();
        tombolAsli.forEach(el => { el.hidden = false; });
    });

    kotak.append(teks, tombolYa, tombolBatal);
    wadah.append(kotak);
    tombolBatal.focus(); // fokus ke "Batal" supaya tidak terhapus tanpa sengaja
}

function pesanServerTidakAktif(error) {
    console.error(error);
    pesan('Server tidak bisa dihubungi. Pastikan Laragon (Apache & MySQL) sudah jalan.', 'error');
}

// ---------- autentikasi & hak akses peran ----------

function terapkanHakAksesRole(role) {
    const isAdmin = role === 'admin';
    const bisaEditTamu = role === 'admin' || role === 'petugas';

    const tabBuat = document.querySelector('[data-tab="panel-buat"]');
    if (tabBuat) tabBuat.hidden = !isAdmin;

    const tabScan = document.querySelector('[data-tab="panel-scan"]');
    if (tabScan) tabScan.hidden = !bisaEditTamu;

    const panelBuat = document.querySelector('#panel-buat');
    if (!isAdmin && panelBuat && !panelBuat.hidden) {
        gantiTab('panel-daftar');
    }

    if (formUndangan) formUndangan.hidden = !isAdmin;
    if (formKalender) formKalender.hidden = !isAdmin;
    daftarKalender?.querySelectorAll('[data-aksi="edit-kalender"], [data-aksi="hapus-kalender"]').forEach(btn => {
        btn.hidden = !isAdmin;
    });

    daftarUndangan?.querySelectorAll('[data-aksi="edit-undangan"], [data-aksi="hapus-undangan"], [data-aksi="batal-checkin"]').forEach(btn => {
        btn.hidden = !isAdmin;
    });

    badanRsvp?.querySelectorAll('[data-aksi="edit-tamu"]').forEach(btn => {
        btn.hidden = !bisaEditTamu;
    });
    badanRsvp?.querySelectorAll('[data-aksi="hapus-tamu"]').forEach(btn => {
        btn.hidden = !isAdmin;
    });

    if (!bisaEditTamu && formRsvpEdit) {
        formRsvpEdit.hidden = true;
    }
}

function sinkronkanTampilanAuth() {
    const sudahLogin = Boolean(userAktif);
    if (blokLoginAdmin) blokLoginAdmin.hidden = sudahLogin;
    if (kontenAdminTerautentikasi) kontenAdminTerautentikasi.hidden = !sudahLogin;

    if (sudahLogin) {
        if (labelUserAktif) {
            labelUserAktif.textContent = `Login sebagai: ${userAktif.nama} (${userAktif.role})`;
        }
        terapkanHakAksesRole(userAktif.role);
    } else if (labelUserAktif) {
        labelUserAktif.textContent = '';
    }
}

async function cekSesiAdmin() {
    try {
        const hasil = await panggilApi(buatUrl('auth.php'));
        if (!hasil.ok) {
            userAktif = null;
            sinkronkanTampilanAuth();
            return false;
        }
        userAktif = hasil.user ?? null;
        sinkronkanTampilanAuth();
        return Boolean(userAktif);
    } catch (error) {
        console.error(error);
        userAktif = null;
        sinkronkanTampilanAuth();
        tampilkanPesanLogin('Server tidak bisa dihubungi. Pastikan Laragon (Apache & MySQL) sudah jalan.', 'error');
        return false;
    }
}

formLoginAdmin?.addEventListener('submit', async event => {
    event.preventDefault();
    bersihkanErrorLogin();

    const email = formLoginAdmin.elements.email.value.trim();
    const password = formLoginAdmin.elements.password.value;
    const errors = {};

    if (!email) errors.email = 'Email wajib diisi.';
    if (!password) errors.password = 'Password wajib diisi.';

    if (Object.keys(errors).length) {
        if (errors.email) {
            document.getElementById('err-login-email').textContent = errors.email;
            document.getElementById('login-email')?.setAttribute('aria-invalid', 'true');
        }
        if (errors.password) {
            document.getElementById('err-login-password').textContent = errors.password;
            document.getElementById('login-password')?.setAttribute('aria-invalid', 'true');
        }
        (errors.email ? document.getElementById('login-email') : document.getElementById('login-password'))?.focus();
        return;
    }

    const tombolSubmit = document.querySelector('#btn-login-submit');
    if (tombolSubmit) tombolSubmit.disabled = true;

    try {
        const hasil = await panggilApi(buatUrl('auth.php'), {
            method: 'POST',
            body: { email, password },
        });

        if (!hasil.ok || !hasil.user) {
            tampilkanPesanLogin(hasil.error?.message ?? 'Email atau password salah.', 'error');
            return;
        }

        userAktif = hasil.user;
        formLoginAdmin.reset();
        sinkronkanTampilanAuth();

        const tabAwal = userAktif.role === 'admin' ? 'panel-buat' : 'panel-daftar';
        gantiTab(tabAwal);
        await muatSemua();
        terapkanHakAksesRole(userAktif.role);
        pesan(`Selamat datang, ${userAktif.nama} (${userAktif.role}).`, 'sukses');
    } catch (error) {
        console.error(error);
        tampilkanPesanLogin('Server tidak bisa dihubungi. Pastikan Laragon (Apache & MySQL) sudah jalan.', 'error');
    } finally {
        if (tombolSubmit) tombolSubmit.disabled = false;
    }
});

btnLogoutAdmin?.addEventListener('click', async () => {
    try {
        await panggilApi(buatUrl('auth.php'), {
            method: 'POST',
            body: { action: 'logout' },
        });
    } catch (error) {
        console.error(error);
    }

    userAktif = null;
    dataKegiatan = [];
    dataKalender = [];
    dataTamu = [];
    daftarUndangan.replaceChildren();
    daftarKalender.replaceChildren();
    badanRsvp.replaceChildren();
    pesan('');
    sinkronkanTampilanAuth();
});

// ---------- membuka halaman admin ----------
// Perpindahan layer ditangani layers.js lewat data-goto, di sini cukup mengecek sesi & memuat data
tombolTambah.addEventListener('click', async () => {
    bersihkanErrorLogin();
    const loginOk = await cekSesiAdmin();
    if (!loginOk) return;

    const tabAwal = userAktif?.role === 'admin' ? 'panel-buat' : 'panel-daftar';
    gantiTab(tabAwal);
    await muatSemua();
    terapkanHakAksesRole(userAktif.role);
});

async function muatSemua() {
    await muatKegiatan();
    await Promise.all([muatKategori(), muatKalender(), muatTamu()]);
}

// ---------- tab ----------

function gantiTab(idPanel) {
    document.querySelectorAll('.panel-admin').forEach(panel => {
        panel.hidden = panel.id !== idPanel;
    });
    document.querySelectorAll('[data-tab]').forEach(tombol => {
        const aktif = tombol.dataset.tab === idPanel;
        tombol.classList.toggle('tab-aktif', aktif);
        tombol.setAttribute('aria-pressed', String(aktif));
    });
}

// Data dimuat ulang setiap tab dibuka, karena tamu bisa saja baru konfirmasi
// saat halaman admin masih terbuka
function segarkanPanel(idPanel) {
    if (idPanel === 'panel-daftar') muatKegiatan();
    if (idPanel === 'panel-kalender') muatKalender();
    if (idPanel === 'panel-rsvp') muatTamu();
}

document.querySelectorAll('[data-tab]').forEach(tombol => {
    tombol.addEventListener('click', () => {
        gantiTab(tombol.dataset.tab);
        segarkanPanel(tombol.dataset.tab);
    });
});

// ---------- UNDANGAN / KEGIATAN ----------

function tambahBarisRundown(jam = '', acara = '') {
    const baris = document.createElement('div');
    baris.className = 'rundown-baris';

    const inputJam = document.createElement('input');
    inputJam.type = 'text';
    inputJam.className = 'rd-jam';
    inputJam.placeholder = '09.00 - 09.30';
    inputJam.value = jam;
    inputJam.setAttribute('aria-label', 'Waktu rundown');

    const inputAcara = document.createElement('input');
    inputAcara.type = 'text';
    inputAcara.className = 'rd-acara';
    inputAcara.placeholder = 'Nama acara';
    inputAcara.value = acara;
    inputAcara.setAttribute('aria-label', 'Nama acara rundown');

    const hapus = document.createElement('button');
    hapus.type = 'button';
    hapus.className = 'topbar-btn';
    hapus.dataset.aksi = 'hapus-baris';
    hapus.textContent = 'Hapus';

    baris.append(inputJam, inputAcara, hapus);
    wadahRundown.append(baris);
}

document.querySelector('#btn-tambah-baris').addEventListener('click', () => tambahBarisRundown());

// event delegation untuk tombol hapus baris rundown
wadahRundown.addEventListener('click', event => {
    const tombol = event.target.closest('[data-aksi="hapus-baris"]');
    if (!tombol) return;
    tombol.closest('.rundown-baris').remove();
});

function ambilDataUndangan() {
    const el = formUndangan.elements;
    const rundown = [...wadahRundown.querySelectorAll('.rundown-baris')].map(baris => ({
        jam: baris.querySelector('.rd-jam').value.trim(),
        acara: baris.querySelector('.rd-acara').value.trim(),
    }));

    return {
        nama_tamu: el.nama_tamu.value.trim(),
        nama_kegiatan: el.nama_kegiatan.value.trim(),
        tanggal: el.tanggal.value,
        waktu_mulai: el.waktu_mulai.value,
        waktu_selesai: el.waktu_selesai.value,
        tempat: el.tempat.value.trim(),
        kata_pengantar: el.kata_pengantar.value.trim(), // BARU
        rundown,
    };
}

function validasiUndangan(data) {
    const errors = {};
    if (data.nama_tamu.length < 3) errors.nama_tamu = 'Nama tamu minimal 3 karakter.';
    if (data.nama_kegiatan.length < 3) errors.nama_kegiatan = 'Nama kegiatan minimal 3 karakter.';
    if (!data.tanggal) errors.tanggal = 'Tanggal belum diisi.';
    if (!data.waktu_mulai) errors.waktu_mulai = 'Jam mulai belum diisi.';
    if (data.waktu_selesai && data.waktu_mulai && data.waktu_selesai <= data.waktu_mulai) {
        errors.waktu_selesai = 'Jam selesai harus setelah jam mulai.';
    }
    if (data.tempat.length < 3) errors.tempat = 'Tempat minimal 3 karakter.';
    // BARU: boleh kosong, kalau diisi minimal 5 karakter
    if (data.kata_pengantar && data.kata_pengantar.length < 5) errors.kata_pengantar = 'Kata pengantar minimal 5 karakter, atau kosongkan.';

    if (data.rundown.length === 0) {
        errors.rundown = 'Tambahkan minimal 1 baris rundown.';
    } else if (data.rundown.some(item => item.jam === '' || item.acara === '')) {
        errors.rundown = 'Waktu dan acara pada setiap baris rundown harus diisi.';
    }
    return errors;
}

function resetFormUndangan() {
    formUndangan.reset();
    formUndangan.elements.id.value = '';
    wadahRundown.replaceChildren();
    tambahBarisRundown();
    bersihkanError(formUndangan);
    document.querySelector('#judul-form-undangan').textContent = 'Buat Undangan Baru';
    document.querySelector('#btn-simpan-undangan').textContent = 'Simpan Undangan';
    tombolBatalEdit.hidden = true;
    tombolKosongkan.hidden = false;
}

// BARU: isi kolom kata pengantar dengan teks bawaan
document.querySelector('#btn-teks-bawaan').addEventListener('click', () => {
    const el = formUndangan.elements;
    el.kata_pengantar.value = teksPengantarBawaan(el.nama_kegiatan.value.trim());
});

tombolBatalEdit.addEventListener('click', resetFormUndangan);
tombolKosongkan.addEventListener('click', () => {
    resetFormUndangan();
    formUndangan.elements.nama_tamu.focus();
});

formUndangan.addEventListener('submit', async event => {
    event.preventDefault();
    const data = ambilDataUndangan();
    const errors = validasiUndangan(data);
    tampilkanError(formUndangan, 'u', errors);
    if (Object.keys(errors).length) {
        pesan('Periksa kembali data yang belum valid.', 'error');
        return;
    }

    const id = formUndangan.elements.id.value;
    try {
        const hasil = id
            ? await panggilApi(buatUrl('kegiatan.php', { id }), { method: 'PUT', body: data })
            : await panggilApi(buatUrl('kegiatan.php'), { method: 'POST', body: data });

        if (!hasil.ok) {
            if (hasil.error?.fields) tampilkanError(formUndangan, 'u', hasil.error.fields);
            pesan(hasil.error?.message ?? 'Gagal menyimpan undangan.', 'error');
            return;
        }

        await muatKegiatan();

        if (id) {
            pesan('Undangan berhasil diperbarui.', 'sukses');
            resetFormUndangan();
            gantiTab('panel-daftar');
        } else {
            pesan(`Undangan untuk ${data.nama_tamu} sudah dibuat (lihat di Daftar Undangan). Ganti nama tamu untuk undangan berikutnya.`, 'sukses');
            const el = formUndangan.elements;
            el.nama_tamu.value = '';
            bersihkanError(formUndangan);
            el.nama_tamu.focus();
        }
    } catch (error) {
        pesanServerTidakAktif(error);
    }
});

async function muatKegiatan() {
    try {
        const hasil = await panggilApi(buatUrl('kegiatan.php'));
        if (!hasil.ok) throw new Error(hasil.error?.message ?? `HTTP ${hasil.status}`);
        dataKegiatan = hasil.data;
        renderKegiatan();
        isiFilterKegiatan();
    } catch (error) {
        console.error(error);
        pesan('Daftar undangan gagal dimuat.', 'error');
    }
}

function linkUndangan(kode) {
    return `${window.location.origin}${window.location.pathname}?u=${kode}`;
}

function renderKegiatan() {
    daftarUndangan.replaceChildren();

    if (dataKegiatan.length === 0) {
        const kosong = document.createElement('p');
        kosong.textContent = 'Belum ada undangan. Buat dulu lewat tab "Buat Undangan".';
        daftarUndangan.append(kosong);
        return;
    }

    for (const item of dataKegiatan) {
        const kartu = document.createElement('article');
        kartu.className = 'kartu-admin';

        const judul = document.createElement('h3');
        judul.textContent = item.nama_kegiatan;

        const info = document.createElement('p');
        info.textContent = `Untuk: ${item.nama_tamu} | ${formatTanggal(item.tanggal)} | ${item.jumlah_tamu} tamu konfirmasi`;

        // status check-in (diisi petugas saat scan QR di lokasi acara)
        const statusHadir = document.createElement('p');
        statusHadir.className = item.hadir_at ? 'status-hadir sudah' : 'status-hadir';
        statusHadir.textContent = item.hadir_at
            ? `Hadir pukul ${item.hadir_at.slice(11, 16).replace(':', '.')} WITA (dicatat ${item.hadir_oleh ?? '-'})`
            : 'Belum check-in';

        const link = document.createElement('p');
        link.className = 'teks-link';
        link.textContent = linkUndangan(item.kode);

        const aksi = document.createElement('div');
        aksi.className = 'baris-aksi';
        aksi.append(
            buatTombol('Edit', 'edit-undangan', item.id),
            buatTombol('Salin Link', 'salin-link', item.id),
            buatTombol('Hapus', 'hapus-undangan', item.id),
        );
        if (item.hadir_at) {
            aksi.append(buatTombol('Batalkan Check-in', 'batal-checkin', item.id));
        }

        kartu.append(judul, info, statusHadir, link, aksi);
        daftarUndangan.append(kartu);
    }

    if (userAktif) terapkanHakAksesRole(userAktif.role);
}

daftarUndangan.addEventListener('click', async event => {
    const tombol = event.target.closest('[data-aksi]');
    if (!tombol) return;
    const id = Number(tombol.dataset.id);
    const item = dataKegiatan.find(k => k.id === id);

    if (tombol.dataset.aksi === 'salin-link' && item) {
        try {
            await navigator.clipboard.writeText(linkUndangan(item.kode));
            pesan('Link undangan sudah disalin.', 'sukses');
        } catch (error) {
            console.error(error);
            pesan(`Salin manual link ini: ${linkUndangan(item.kode)}`, 'info');
        }
    }

    if (tombol.dataset.aksi === 'edit-undangan') {
        await mulaiEditUndangan(id);
    }

    if (tombol.dataset.aksi === 'batal-checkin' && item) {
        mintaKonfirmasi(tombol.parentElement, `Batalkan check-in ${item.nama_tamu}?`, async () => {
            try {
                const hasil = await panggilApi(buatUrl('checkin.php', { kode: item.kode }), { method: 'DELETE' });
                if (!hasil.ok) {
                    pesan(hasil.error?.message ?? 'Gagal membatalkan check-in.', 'error');
                } else {
                    pesan('Check-in dibatalkan.', 'sukses');
                }
                await muatKegiatan();
            } catch (error) {
                pesanServerTidakAktif(error);
                await muatKegiatan();
            }
        }, 'Ya, Batalkan');
    }

    if (tombol.dataset.aksi === 'hapus-undangan' && item) {
        mintaKonfirmasi(tombol.parentElement, 'Hapus undangan ini beserta rundownnya?', async () => {
            try {
                const hasil = await panggilApi(buatUrl('kegiatan.php', { id }), { method: 'DELETE' });
                if (!hasil.ok) {
                    pesan(hasil.error?.message ?? 'Gagal menghapus undangan.', 'error');
                    await muatKegiatan();
                    return;
                }
                pesan('Undangan sudah dihapus.', 'sukses');
                await muatKegiatan();
                await muatTamu();
            } catch (error) {
                pesanServerTidakAktif(error);
                await muatKegiatan();
            }
        });
    }
});

async function mulaiEditUndangan(id) {
    try {
        const hasil = await panggilApi(buatUrl('kegiatan.php', { id }));
        if (!hasil.ok) {
            pesan(hasil.error?.message ?? 'Undangan gagal dimuat.', 'error');
            return;
        }

        const u = hasil.data;
        const el = formUndangan.elements;
        el.id.value = u.id;
        el.nama_tamu.value = u.nama_tamu;
        el.nama_kegiatan.value = u.nama_kegiatan;
        el.tanggal.value = u.tanggal;
        el.waktu_mulai.value = u.waktu_mulai;
        el.waktu_selesai.value = u.waktu_selesai ?? '';
        el.tempat.value = u.tempat;
        el.kata_pengantar.value = u.kata_pengantar ?? ''; // BARU

        wadahRundown.replaceChildren();
        u.rundown.forEach(item => tambahBarisRundown(item.jam, item.acara));
        if (u.rundown.length === 0) tambahBarisRundown();

        bersihkanError(formUndangan);
        document.querySelector('#judul-form-undangan').textContent = 'Edit Undangan';
        document.querySelector('#btn-simpan-undangan').textContent = 'Simpan Perubahan';
        tombolKosongkan.hidden = true;
        tombolBatalEdit.hidden = false;
        gantiTab('panel-buat');
        el.nama_tamu.focus();
    } catch (error) {
        pesanServerTidakAktif(error);
    }
}

// ---------- KALENDER ----------

async function muatKalender() {
    try {
        const hasil = await panggilApi(buatUrl('kalender.php'));
        if (!hasil.ok) throw new Error(hasil.error?.message ?? `HTTP ${hasil.status}`);
        dataKalender = hasil.data;
        renderKalender();
    } catch (error) {
        console.error(error);
        pesan('Kalender gagal dimuat.', 'error');
    }
}

function renderKalender() {
    const tahun = bulanAktif.getFullYear();
    const bulan = bulanAktif.getMonth();
    labelBulan.textContent = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(bulanAktif);

    gridKalender.replaceChildren();

    for (const hari of ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']) {
        const kepala = document.createElement('div');
        kepala.className = 'kal-kepala';
        kepala.textContent = hari;
        gridKalender.append(kepala);
    }

    const geser = (new Date(tahun, bulan, 1).getDay() + 6) % 7;
    for (let i = 0; i < geser; i++) {
        const kosong = document.createElement('div');
        kosong.className = 'kal-kosong';
        gridKalender.append(kosong);
    }

    const jumlahHari = new Date(tahun, bulan + 1, 0).getDate();
    for (let hari = 1; hari <= jumlahHari; hari++) {
        const tgl = teksTanggal(tahun, bulan, hari);
        const kegiatan = dataKalender.filter(k => k.tanggal === tgl);

        const sel = document.createElement('button');
        sel.type = 'button';
        sel.className = 'kal-hari';
        sel.dataset.tanggal = tgl;
        sel.textContent = hari;

        if (kegiatan.length) {
            sel.classList.add('ada-acara');
            sel.title = kegiatan.map(k => k.judul).join(', ');
            sel.setAttribute('aria-label', `${hari}, ada kegiatan: ${sel.title}`);
        }
        gridKalender.append(sel);
    }

    renderDaftarKalender();
}

function renderDaftarKalender() {
    daftarKalender.replaceChildren();

    const awalBulan = teksTanggal(bulanAktif.getFullYear(), bulanAktif.getMonth(), 1).slice(0, 7);
    const bulanIni = dataKalender.filter(k => k.tanggal.startsWith(awalBulan));

    if (bulanIni.length === 0) {
        const kosong = document.createElement('p');
        kosong.textContent = 'Belum ada kegiatan di bulan ini. Klik salah satu tanggal untuk menambahkan.';
        daftarKalender.append(kosong);
        return;
    }

    for (const k of bulanIni) {
        const kartu = document.createElement('article');
        kartu.className = 'kartu-admin';

        const judul = document.createElement('h3');
        judul.textContent = k.judul;

        const info = document.createElement('p');
        info.textContent = formatTanggal(k.tanggal) + (k.keterangan ? ` | ${k.keterangan}` : '');

        const aksi = document.createElement('div');
        aksi.className = 'baris-aksi';
        aksi.append(
            buatTombol('Edit', 'edit-kalender', k.id),
            buatTombol('Hapus', 'hapus-kalender', k.id),
        );

        kartu.append(judul, info, aksi);
        daftarKalender.append(kartu);
    }

    if (userAktif) terapkanHakAksesRole(userAktif.role);
}

document.querySelector('#btn-bulan-lalu').addEventListener('click', () => {
    bulanAktif = new Date(bulanAktif.getFullYear(), bulanAktif.getMonth() - 1, 1);
    renderKalender();
});

document.querySelector('#btn-bulan-depan').addEventListener('click', () => {
    bulanAktif = new Date(bulanAktif.getFullYear(), bulanAktif.getMonth() + 1, 1);
    renderKalender();
});

gridKalender.addEventListener('click', event => {
    if (userAktif?.role !== 'admin') return;
    const sel = event.target.closest('.kal-hari');
    if (!sel) return;
    resetFormKalender();
    formKalender.elements.tanggal.value = sel.dataset.tanggal;
    formKalender.elements.judul.focus();
});

function resetFormKalender() {
    formKalender.reset();
    formKalender.elements.id.value = '';
    bersihkanError(formKalender);
    document.querySelector('#btn-simpan-kalender').textContent = 'Simpan Kegiatan';
    tombolBatalKalender.hidden = true;
}

tombolBatalKalender.addEventListener('click', resetFormKalender);

function validasiKalender(data) {
    const errors = {};
    if (data.judul.length < 3) errors.judul = 'Judul kegiatan minimal 3 karakter.';
    if (!data.tanggal) errors.tanggal = 'Tanggal belum diisi.';
    if (data.keterangan.length > 255) errors.keterangan = 'Keterangan maksimal 255 karakter.';
    return errors;
}

formKalender.addEventListener('submit', async event => {
    event.preventDefault();
    const el = formKalender.elements;
    const data = {
        judul: el.judul.value.trim(),
        tanggal: el.tanggal.value,
        keterangan: el.keterangan.value.trim(),
    };

    const errors = validasiKalender(data);
    tampilkanError(formKalender, 'k', errors);
    if (Object.keys(errors).length) return;

    const id = el.id.value;
    try {
        const hasil = id
            ? await panggilApi(buatUrl('kalender.php', { id }), { method: 'PUT', body: data })
            : await panggilApi(buatUrl('kalender.php'), { method: 'POST', body: data });

        if (!hasil.ok) {
            if (hasil.error?.fields) tampilkanError(formKalender, 'k', hasil.error.fields);
            pesan(hasil.error?.message ?? 'Gagal menyimpan kegiatan.', 'error');
            return;
        }

        pesan(id ? 'Kegiatan diperbarui.' : 'Kegiatan ditambahkan ke kalender.', 'sukses');
        resetFormKalender();
        await muatKalender();
    } catch (error) {
        pesanServerTidakAktif(error);
    }
});

daftarKalender.addEventListener('click', async event => {
    const tombol = event.target.closest('[data-aksi]');
    if (!tombol) return;
    const id = Number(tombol.dataset.id);
    const item = dataKalender.find(k => k.id === id);
    if (!item) return;

    if (tombol.dataset.aksi === 'edit-kalender') {
        const el = formKalender.elements;
        el.id.value = item.id;
        el.judul.value = item.judul;
        el.tanggal.value = item.tanggal;
        el.keterangan.value = item.keterangan ?? '';
        document.querySelector('#btn-simpan-kalender').textContent = 'Simpan Perubahan';
        tombolBatalKalender.hidden = false;
        el.judul.focus();
    }

    if (tombol.dataset.aksi === 'hapus-kalender') {
        mintaKonfirmasi(tombol.parentElement, 'Hapus kegiatan ini dari kalender?', async () => {
            try {
                const hasil = await panggilApi(buatUrl('kalender.php', { id }), { method: 'DELETE' });
                if (!hasil.ok) {
                    pesan(hasil.error?.message ?? 'Gagal menghapus kegiatan.', 'error');
                    await muatKalender();
                    return;
                }
                pesan('Kegiatan sudah dihapus.', 'sukses');
                await muatKalender();
            } catch (error) {
                pesanServerTidakAktif(error);
                await muatKalender();
            }
        });
    }
});

// ---------- KELOLA RSVP (data tamu_undangan) ----------

async function muatKategori() {
    try {
        const hasil = await panggilApi(buatUrl('kategori.php'));
        if (!hasil.ok) throw new Error(hasil.error?.message ?? `HTTP ${hasil.status}`);

        selectKategori.replaceChildren();
        for (const k of hasil.data) {
            const opsi = document.createElement('option');
            opsi.value = k.id;
            opsi.textContent = k.nama_kategori;
            selectKategori.append(opsi);
        }
    } catch (error) {
        console.error(error);
        pesan('Daftar kategori gagal dimuat.', 'error');
    }
}

function isiFilterKegiatan() {
    const dipilih = filterKegiatan.value;
    filterKegiatan.replaceChildren();

    const semua = document.createElement('option');
    semua.value = '';
    semua.textContent = 'Semua kegiatan';
    filterKegiatan.append(semua);

    for (const item of dataKegiatan) {
        const opsi = document.createElement('option');
        opsi.value = item.id;
        opsi.textContent = labelKegiatan(item);
        filterKegiatan.append(opsi);
    }
    filterKegiatan.value = dipilih;
}

function labelKegiatan(item) {
    return `${item.nama_kegiatan} (untuk ${item.nama_tamu})`;
}

function namaKegiatan(id) {
    const ketemu = dataKegiatan.find(k => k.id === id);
    return ketemu ? labelKegiatan(ketemu) : '-';
}

async function muatTamu() {
    try {
        const hasil = await panggilApi(buatUrl('tamu.php', {
            kegiatan_id: filterKegiatan.value,
            status: filterStatus.value,
            q: cariRsvp.value.trim(),
            limit: tamuPerHalaman,
            page: halamanTamu,
        }));
        if (!hasil.ok) throw new Error(hasil.error?.message ?? `HTTP ${hasil.status}`);

        totalHalamanTamu = hasil.meta.total_pages;

        if (halamanTamu > totalHalamanTamu) {
            halamanTamu = totalHalamanTamu;
            return muatTamu();
        }

        dataTamu = hasil.data;
        renderTamu();
        infoRsvp.textContent = `Halaman ${halamanTamu} dari ${totalHalamanTamu} (${hasil.meta.total} tamu)`;
        const ringkasan = ringkasPresensi(dataTamu);
        ringkasanRsvp.textContent =
            `Di halaman ini: ${ringkasan.totalOrangHadir} orang akan hadir, ` +
            `${ringkasan.jumlahBerhalangan} tamu berhalangan.`;
        btnPrevRsvp.disabled = halamanTamu <= 1;
        btnNextRsvp.disabled = halamanTamu >= totalHalamanTamu;
    } catch (error) {
        console.error(error);
        pesan('Data tamu gagal dimuat.', 'error');
    }
}

function renderTamu() {
    badanRsvp.replaceChildren();

    if (dataTamu.length === 0) {
        const baris = document.createElement('tr');
        const sel = document.createElement('td');
        sel.colSpan = 7;
        sel.textContent = 'Belum ada data tamu.';
        baris.append(sel);
        badanRsvp.append(baris);
        return;
    }

    for (const item of dataTamu) {
        const baris = document.createElement('tr');

        const isi = [
            item.instansi,
            item.delegasi,
            String(item.jumlah_pax),
            item.nama_kategori,
            namaKegiatan(item.kegiatan_id),
            item.status_kehadiran,
        ];
        for (const teksSel of isi) {
            const sel = document.createElement('td');
            sel.textContent = teksSel;
            baris.append(sel);
        }

        const selAksi = document.createElement('td');
        selAksi.className = 'baris-aksi';
        selAksi.append(
            buatTombol('Edit', 'edit-tamu', item.id),
            buatTombol('Hapus', 'hapus-tamu', item.id),
        );
        baris.append(selAksi);
        badanRsvp.append(baris);
    }

    if (userAktif) terapkanHakAksesRole(userAktif.role);
}

filterKegiatan.addEventListener('change', () => { halamanTamu = 1; muatTamu(); });
filterStatus.addEventListener('change', () => { halamanTamu = 1; muatTamu(); });

let timerCari;
cariRsvp.addEventListener('input', () => {
    clearTimeout(timerCari);
    timerCari = setTimeout(() => { halamanTamu = 1; muatTamu(); }, 300);
});

btnPrevRsvp.addEventListener('click', () => {
    if (halamanTamu > 1) { halamanTamu--; muatTamu(); }
});
btnNextRsvp.addEventListener('click', () => {
    if (halamanTamu < totalHalamanTamu) { halamanTamu++; muatTamu(); }
});

badanRsvp.addEventListener('click', async event => {
    const tombol = event.target.closest('[data-aksi]');
    if (!tombol) return;
    const id = Number(tombol.dataset.id);
    const item = dataTamu.find(t => t.id === id);
    if (!item) return;

    if (tombol.dataset.aksi === 'edit-tamu') {
        const el = formRsvpEdit.elements;
        el.id.value = item.id;
        el.kategori_id.value = item.kategori_id;
        el.instansi.value = item.instansi;
        el.delegasi.value = item.delegasi;
        el.jumlah_pax.value = item.jumlah_pax;
        el.status_kehadiran.value = item.status_kehadiran;
        bersihkanError(formRsvpEdit);
        formRsvpEdit.hidden = false;
        el.instansi.focus();
    }

    if (tombol.dataset.aksi === 'hapus-tamu') {
        mintaKonfirmasi(tombol.parentElement, `Hapus ${item.delegasi}?`, async () => {
            try {
                const hasil = await panggilApi(buatUrl('tamu.php', { id }), { method: 'DELETE' });
                if (!hasil.ok) {
                    pesan(hasil.error?.message ?? 'Gagal menghapus data tamu.', 'error');
                    await muatTamu();
                    return;
                }
                pesan('Data tamu sudah dihapus.', 'sukses');
                await muatTamu();
                await muatKegiatan();
            } catch (error) {
                pesanServerTidakAktif(error);
                await muatTamu();
            }
        });
    }
});

function validasiTamuEdit(data) {
    const errors = {};
    if (data.instansi.length < 3) errors.instansi = 'Asal instansi minimal 3 karakter.';
    if (data.delegasi.length < 3) errors.delegasi = 'Nama delegasi minimal 3 karakter.';
    if (!Number.isInteger(data.jumlah_pax) || data.jumlah_pax < 1 || data.jumlah_pax > 5) {
        errors.jumlah_pax = 'Jumlah harus angka 1 sampai 5.';
    }
    if (!['Akan Hadir', 'Berhalangan'].includes(data.status_kehadiran)) {
        errors.status_kehadiran = 'Pilih status kehadiran.';
    }
    return errors;
}

formRsvpEdit.addEventListener('submit', async event => {
    event.preventDefault();
    const el = formRsvpEdit.elements;
    const data = {
        kategori_id: Number(el.kategori_id.value),
        instansi: el.instansi.value.trim(),
        delegasi: el.delegasi.value.trim(),
        jumlah_pax: Number(el.jumlah_pax.value),
        status_kehadiran: el.status_kehadiran.value,
    };

    const errors = validasiTamuEdit(data);
    tampilkanError(formRsvpEdit, 'r', errors);
    if (Object.keys(errors).length) return;

    try {
        const hasil = await panggilApi(buatUrl('tamu.php', { id: el.id.value }), { method: 'PUT', body: data });
        if (!hasil.ok) {
            if (hasil.error?.fields) tampilkanError(formRsvpEdit, 'r', hasil.error.fields);
            pesan(hasil.error?.message ?? 'Gagal menyimpan perubahan.', 'error');
            return;
        }
        pesan('Data tamu berhasil diubah.', 'sukses');
        formRsvpEdit.hidden = true;
        await muatTamu();
    } catch (error) {
        pesanServerTidakAktif(error);
    }
});

document.querySelector('#btn-batal-rsvp').addEventListener('click', () => {
    formRsvpEdit.hidden = true;
    bersihkanError(formRsvpEdit);
});

// ---------- awal ----------
resetFormUndangan();
renderKalender();
