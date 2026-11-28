// js/layers.js
// Atur perpindahan antar layer:
// layer-1 = beranda, layer-2 = informasi + rundown, layer-3 = RSVP + tamu + bantuan,
// layer-admin = halaman admin

const layers = document.querySelectorAll('.layer');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function showLayer(id, sectionId) {
    const target = document.getElementById(id);
    if (!target) return;

    layers.forEach(layer => {
        const aktif = layer === target;
        layer.hidden = !aktif;
        layer.classList.toggle('is-active', aktif);
    });

    // kalau ada section tujuan di dalam layer, scroll ke sana; kalau tidak, balik ke atas
    const section = sectionId ? document.getElementById(sectionId) : null;
    const behavior = reduceMotion ? 'auto' : 'smooth';

    if (section) {
        section.scrollIntoView({ behavior, block: 'start' });
    } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
    }

    // pindahkan fokus supaya pengguna keyboard/screen reader tahu konten sudah ganti
    document.getElementById('konten-utama')?.focus({ preventScroll: true });
}

// satu listener di document (event delegation) untuk semua tombol [data-goto]
document.addEventListener('click', event => {
    const tombol = event.target.closest('[data-goto]');
    if (!tombol) return;
    showLayer(tombol.dataset.goto, tombol.dataset.scroll);
});
