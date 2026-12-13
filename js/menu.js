// js/menu.js
// Hamburger menu untuk layar HP.
// Setiap kelompok tombol menu (.topbar-nav dan .tab-admin) diberi tombol "Menu".
// Di layar lebar tombol itu disembunyikan lewat CSS, jadi tampilan desktop tidak berubah.

const daftarMenu = [];

function tutupSemua() {
    daftarMenu.forEach(({ nav, toggle }) => setBuka(nav, toggle, false));
}

function setBuka(nav, toggle, buka) {
    nav.classList.toggle('terbuka', buka);
    toggle.setAttribute('aria-expanded', String(buka));
    toggle.textContent = buka ? '✕ Tutup' : '☰ Menu';
}

function buatHamburger(nav, index) {
    // menu dengan satu tombol saja (mis. "Beranda" di halaman admin) tidak perlu dilipat
    if (nav.children.length < 2) return;

    const wadah = document.createElement('div');
    wadah.className = 'menu-wadah';

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'topbar-btn menu-toggle';

    nav.id = nav.id || `menu-lipat-${index}`;
    toggle.setAttribute('aria-controls', nav.id);

    nav.before(wadah);
    wadah.append(toggle, nav);
    setBuka(nav, toggle, false);

    toggle.addEventListener('click', () => {
        const mauBuka = !nav.classList.contains('terbuka');
        tutupSemua();
        setBuka(nav, toggle, mauBuka);
    });

    // klik salah satu pilihan di dalam menu: menu menutup sendiri
    nav.addEventListener('click', event => {
        if (event.target.closest('button')) setBuka(nav, toggle, false);
    });

    daftarMenu.push({ nav, toggle, wadah });
}

document.querySelectorAll('.topbar-nav, .tab-admin').forEach(buatHamburger);

// klik di luar menu menutup menu
document.addEventListener('click', event => {
    daftarMenu.forEach(({ nav, toggle, wadah }) => {
        if (!wadah.contains(event.target)) setBuka(nav, toggle, false);
    });
});

// tombol Escape menutup menu dan mengembalikan fokus ke tombol Menu
document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    daftarMenu.forEach(({ nav, toggle }) => {
        if (nav.classList.contains('terbuka')) {
            setBuka(nav, toggle, false);
            toggle.focus();
        }
    });
});
