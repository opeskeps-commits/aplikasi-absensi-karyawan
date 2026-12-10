'use strict';

/**
 * Konfigurasi dasar & kunci LocalStorage aplikasi.
 */
const APP_CONFIG = {
  environment: 'Development',
  storageKeys: {
    karyawan: 'absensi_karyawan_data',
    absensi: 'absensi_riwayat_data',
  },
};

/**
 * Struktur array kosong untuk data karyawan dan absensi.
 * Implementasi CRUD dan logika tiap fitur akan ditambahkan di branch terpisah.
 */
const appState = {
  karyawan: [],
  absensi: [],
};

/**
 * Menyiapkan key LocalStorage dengan array kosong jika belum tersedia.
 */
function initStorageStructure() {
  Object.values(APP_CONFIG.storageKeys).forEach((key) => {
    if (localStorage.getItem(key) === null) {
      localStorage.setItem(key, JSON.stringify([]));
    }
  });
}

/**
 * Navigasi dasar antar tab UI (tanpa logika fitur bisnis).
 */
function initTabNavigation() {
  const tabButtons = document.querySelectorAll('.tab-button');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const targetTab = button.dataset.tab;

      tabButtons.forEach((btn) => {
        const isCurrent = btn === button;
        btn.classList.toggle('is-active', isCurrent);
        btn.setAttribute('aria-selected', String(isCurrent));
      });

      tabPanels.forEach((panel) => {
        const isTarget = panel.id === `tab-${targetTab}`;
        panel.classList.toggle('is-active', isTarget);
        panel.hidden = !isTarget;
      });
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initStorageStructure();
  initTabNavigation();
});
