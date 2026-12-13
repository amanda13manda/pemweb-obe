// js/qr.js
// Pembuat QR Code sederhana (mode byte, koreksi error level M, versi 1-10).
// Cukup untuk teks sampai 213 byte, misalnya alamat link undangan.
// Hasilnya dibuat di browser, jadi tidak perlu library tambahan atau internet.

const ERR_PER_BLOK = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];  // jumlah kode koreksi per blok (level M)
const JUMLAH_BLOK = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];             // jumlah blok (level M)
const VERSI_MAKS = 10;

// ---------- matematika Reed-Solomon (GF 256) ----------
const EXP = new Array(512);
const LOG = new Array(256);
(function isiTabel() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
        EXP[i] = x;
        LOG[x] = i;
        x <<= 1;
        if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
})();

function kali(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
}

function polaPembagi(derajat) {
    let hasil = [1];
    for (let i = 0; i < derajat; i++) {
        const baru = new Array(hasil.length + 1).fill(0);
        for (let j = 0; j < hasil.length; j++) {
            baru[j] ^= hasil[j];
            baru[j + 1] ^= kali(hasil[j], EXP[i]);
        }
        hasil = baru;
    }
    return hasil.slice(1); // koefisien tanpa suku tertinggi
}

function hitungEcc(data, derajat) {
    const pembagi = polaPembagi(derajat);
    const sisa = new Array(derajat).fill(0);
    for (const b of data) {
        const faktor = b ^ sisa.shift();
        sisa.push(0);
        for (let i = 0; i < derajat; i++) sisa[i] ^= kali(pembagi[i], faktor);
    }
    return sisa;
}

// ---------- ukuran dan kapasitas ----------
function jumlahModulData(versi) {
    let hasil = (16 * versi + 128) * versi + 64;
    if (versi >= 2) {
        const n = Math.floor(versi / 7) + 2;
        hasil -= (25 * n - 10) * n - 55;
        if (versi >= 7) hasil -= 36;
    }
    return hasil;
}

function jumlahKodeData(versi) {
    return Math.floor(jumlahModulData(versi) / 8) - ERR_PER_BLOK[versi] * JUMLAH_BLOK[versi];
}

function posisiAlignment(versi) {
    if (versi === 1) return [];
    const n = Math.floor(versi / 7) + 2;
    const langkah = Math.ceil((versi * 4 + 4) / (n * 2 - 2)) * 2;
    const hasil = [6];
    for (let pos = versi * 4 + 17 - 7; hasil.length < n; pos -= langkah) hasil.splice(1, 0, pos);
    return hasil;
}

// ---------- menyusun bit data ----------
function teksKeByte(teks) {
    return Array.from(new TextEncoder().encode(teks));
}

function susunKodeData(bytes, versi) {
    const bit = [];
    const tambah = (nilai, panjang) => {
        for (let i = panjang - 1; i >= 0; i--) bit.push((nilai >>> i) & 1);
    };

    tambah(0b0100, 4);                       // mode byte
    tambah(bytes.length, versi <= 9 ? 8 : 16);
    bytes.forEach(b => tambah(b, 8));

    const kapasitas = jumlahKodeData(versi) * 8;
    tambah(0, Math.min(4, kapasitas - bit.length)); // terminator
    while (bit.length % 8 !== 0) bit.push(0);

    const kode = [];
    for (let i = 0; i < bit.length; i += 8) {
        kode.push(parseInt(bit.slice(i, i + 8).join(''), 2));
    }
    for (let pad = 0xec; kode.length < jumlahKodeData(versi); pad ^= 0xec ^ 0x11) kode.push(pad);
    return kode;
}

function tambahEccDanGabung(kodeData, versi) {
    const jumlahBlok = JUMLAH_BLOK[versi];
    const eccPerBlok = ERR_PER_BLOK[versi];
    const totalKode = Math.floor(jumlahModulData(versi) / 8);
    const blokPendek = jumlahBlok - (totalKode % jumlahBlok);
    const panjangPendek = Math.floor(totalKode / jumlahBlok);

    const blok = [];
    for (let i = 0, k = 0; i < jumlahBlok; i++) {
        const panjang = panjangPendek - eccPerBlok + (i < blokPendek ? 0 : 1);
        const data = kodeData.slice(k, k + panjang);
        k += panjang;
        blok.push({ data, ecc: hitungEcc(data, eccPerBlok) });
    }

    // gabung selang-seling: data dulu, lalu ecc
    const hasil = [];
    const terpanjang = Math.max(...blok.map(b => b.data.length));
    for (let i = 0; i < terpanjang; i++) {
        for (const b of blok) if (i < b.data.length) hasil.push(b.data[i]);
    }
    for (let i = 0; i < eccPerBlok; i++) {
        for (const b of blok) hasil.push(b.ecc[i]);
    }
    return hasil;
}

// ---------- menggambar matriks ----------
function buatMatriks(versi, kode) {
    const ukuran = versi * 4 + 17;
    const modul = Array.from({ length: ukuran }, () => new Array(ukuran).fill(false));
    const fungsi = Array.from({ length: ukuran }, () => new Array(ukuran).fill(false));

    const isiFungsi = (x, y, gelap) => {
        modul[y][x] = gelap;
        fungsi[y][x] = true;
    };

    // pola pola tetap
    for (let i = 0; i < ukuran; i++) {
        isiFungsi(6, i, i % 2 === 0);
        isiFungsi(i, 6, i % 2 === 0);
    }
    const finder = (cx, cy) => {
        for (let dy = -4; dy <= 4; dy++) {
            for (let dx = -4; dx <= 4; dx++) {
                const jarak = Math.max(Math.abs(dx), Math.abs(dy));
                const x = cx + dx;
                const y = cy + dy;
                if (x >= 0 && x < ukuran && y >= 0 && y < ukuran) isiFungsi(x, y, jarak !== 2 && jarak !== 4);
            }
        }
    };
    finder(3, 3);
    finder(ukuran - 4, 3);
    finder(3, ukuran - 4);

    const pos = posisiAlignment(versi);
    for (let i = 0; i < pos.length; i++) {
        for (let j = 0; j < pos.length; j++) {
            const sudut = (i === 0 && j === 0) || (i === 0 && j === pos.length - 1) || (i === pos.length - 1 && j === 0);
            if (sudut) continue;
            for (let dy = -2; dy <= 2; dy++) {
                for (let dx = -2; dx <= 2; dx++) {
                    isiFungsi(pos[i] + dx, pos[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
                }
            }
        }
    }

    gambarFormat(modul, fungsi, ukuran, 0); // sementara, supaya area format ditandai sebagai fungsi
    gambarVersi(isiFungsi, versi, ukuran);

    // letakkan bit data dengan pola zig-zag
    let i = 0;
    for (let kanan = ukuran - 1; kanan >= 1; kanan -= 2) {
        if (kanan === 6) kanan = 5;
        for (let vert = 0; vert < ukuran; vert++) {
            for (let j = 0; j < 2; j++) {
                const x = kanan - j;
                const naik = ((kanan + 1) & 2) === 0;
                const y = naik ? ukuran - 1 - vert : vert;
                if (!fungsi[y][x] && i < kode.length * 8) {
                    modul[y][x] = ((kode[i >>> 3] >>> (7 - (i & 7))) & 1) === 1;
                    i++;
                }
            }
        }
    }
    return { modul, fungsi, ukuran };
}

function gambarFormat(modul, fungsi, ukuran, mask) {
    const data = (0 << 3) | mask; // level M = 00
    let sisa = data;
    for (let i = 0; i < 10; i++) sisa = (sisa << 1) ^ ((sisa >>> 9) * 0x537);
    const bit = ((data << 10) | sisa) ^ 0x5412;
    const ambil = n => ((bit >>> n) & 1) === 1;
    const isi = (x, y, gelap) => {
        modul[y][x] = gelap;
        fungsi[y][x] = true;
    };

    for (let i = 0; i <= 5; i++) isi(8, i, ambil(i));
    isi(8, 7, ambil(6));
    isi(8, 8, ambil(7));
    isi(7, 8, ambil(8));
    for (let i = 9; i < 15; i++) isi(14 - i, 8, ambil(i));

    for (let i = 0; i < 8; i++) isi(ukuran - 1 - i, 8, ambil(i));
    for (let i = 8; i < 15; i++) isi(8, ukuran - 15 + i, ambil(i));
    isi(8, ukuran - 8, true); // modul gelap tetap
}

function gambarVersi(isi, versi, ukuran) {
    if (versi < 7) return;
    let sisa = versi;
    for (let i = 0; i < 12; i++) sisa = (sisa << 1) ^ ((sisa >>> 11) * 0x1f25);
    const bit = (versi << 12) | sisa;
    for (let i = 0; i < 18; i++) {
        const gelap = ((bit >>> i) & 1) === 1;
        const a = ukuran - 11 + (i % 3);
        const b = Math.floor(i / 3);
        isi(a, b, gelap);
        isi(b, a, gelap);
    }
}

// ---------- mask dan penalti ----------
const RUMUS_MASK = [
    (x, y) => (x + y) % 2 === 0,
    (x, y) => y % 2 === 0,
    (x, y) => x % 3 === 0,
    (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
    (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
    (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
    (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

function terapkanMask(modul, fungsi, ukuran, nomor) {
    for (let y = 0; y < ukuran; y++) {
        for (let x = 0; x < ukuran; x++) {
            if (!fungsi[y][x] && RUMUS_MASK[nomor](x, y)) modul[y][x] = !modul[y][x];
        }
    }
}

function hitungPenalti(modul, ukuran) {
    let skor = 0;

    // aturan 1 dan 3: baris dan kolom
    for (let arah = 0; arah < 2; arah++) {
        for (let a = 0; a < ukuran; a++) {
            const garis = [];
            for (let b = 0; b < ukuran; b++) garis.push(arah === 0 ? modul[a][b] : modul[b][a]);

            let jalan = 1;
            for (let b = 1; b <= ukuran; b++) {
                if (b < ukuran && garis[b] === garis[b - 1]) {
                    jalan++;
                } else {
                    if (jalan >= 5) skor += 3 + (jalan - 5);
                    jalan = 1;
                }
            }

            const teks = garis.map(v => (v ? '1' : '0')).join('');
            for (const pola of ['10111010000', '00001011101']) {
                let dari = 0;
                while ((dari = teks.indexOf(pola, dari)) !== -1) {
                    skor += 40;
                    dari++;
                }
            }
        }
    }

    // aturan 2: kotak 2x2 satu warna
    for (let y = 0; y < ukuran - 1; y++) {
        for (let x = 0; x < ukuran - 1; x++) {
            const w = modul[y][x];
            if (w === modul[y][x + 1] && w === modul[y + 1][x] && w === modul[y + 1][x + 1]) skor += 3;
        }
    }

    // aturan 4: keseimbangan gelap dan terang
    let gelap = 0;
    for (const baris of modul) for (const v of baris) if (v) gelap++;
    const persen = (gelap * 100) / (ukuran * ukuran);
    skor += Math.floor(Math.abs(persen - 50) / 5) * 10;

    return skor;
}

// ---------- fungsi utama ----------
/**
 * Membuat matriks QR Code dari teks.
 * @param {string} teks - isi QR (misalnya alamat link undangan)
 * @returns {boolean[][]} matriks, true = modul gelap
 */
export function buatMatriksQr(teks) {
    const bytes = teksKeByte(String(teks));

    let versi = 1;
    for (; versi <= VERSI_MAKS; versi++) {
        const bitDibutuhkan = 4 + (versi <= 9 ? 8 : 16) + bytes.length * 8;
        if (bitDibutuhkan <= jumlahKodeData(versi) * 8) break;
    }
    if (versi > VERSI_MAKS) throw new RangeError('Teks terlalu panjang untuk QR Code ini (maks 213 byte).');

    const kode = tambahEccDanGabung(susunKodeData(bytes, versi), versi);
    const dasar = buatMatriks(versi, kode);

    // pilih mask dengan penalti terkecil
    let terbaik = null;
    let skorTerbaik = Infinity;
    for (let m = 0; m < 8; m++) {
        const modul = dasar.modul.map(baris => baris.slice());
        terapkanMask(modul, dasar.fungsi, dasar.ukuran, m);
        gambarFormat(modul, dasar.fungsi.map(b => b.slice()), dasar.ukuran, m);
        const skor = hitungPenalti(modul, dasar.ukuran);
        if (skor < skorTerbaik) {
            skorTerbaik = skor;
            terbaik = modul;
        }
    }
    return terbaik;
}

/**
 * Membuat elemen <svg> berisi QR Code (aman: tidak memakai innerHTML).
 * @param {string} teks - isi QR
 * @param {number} ukuranPx - lebar gambar dalam piksel
 * @returns {SVGElement}
 */
export function buatQrSvg(teks, ukuranPx = 160) {
    const matriks = buatMatriksQr(teks);
    const n = matriks.length;
    const tepi = 4; // quiet zone: 4 modul putih di sekeliling
    const total = n + tepi * 2;

    let path = '';
    for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
            if (matriks[y][x]) path += `M${x + tepi} ${y + tepi}h1v1h-1z`;
        }
    }

    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('xmlns', ns);
    svg.setAttribute('viewBox', `0 0 ${total} ${total}`);
    svg.setAttribute('width', String(ukuranPx));
    svg.setAttribute('height', String(ukuranPx));
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('role', 'img');

    const latar = document.createElementNS(ns, 'rect');
    latar.setAttribute('width', String(total));
    latar.setAttribute('height', String(total));
    latar.setAttribute('fill', '#ffffff');

    const isi = document.createElementNS(ns, 'path');
    isi.setAttribute('d', path);
    isi.setAttribute('fill', '#000000');

    svg.append(latar, isi);
    return svg;
}
