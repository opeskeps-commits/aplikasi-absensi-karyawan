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
 * State utama aplikasi untuk data karyawan dan absensi.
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
 * Membaca array JSON dari LocalStorage secara aman.
 */
function readStorageList(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

/**
 * Memuat data karyawan & absensi dari LocalStorage ke appState.
 */
function loadAppState() {
  appState.karyawan = readStorageList(APP_CONFIG.storageKeys.karyawan);
  appState.absensi = readStorageList(APP_CONFIG.storageKeys.absensi);
}

/**
 * Menyimpan state karyawan ke LocalStorage.
 */
function saveKaryawanState() {
  localStorage.setItem(
    APP_CONFIG.storageKeys.karyawan,
    JSON.stringify(appState.karyawan)
  );
}

/**
 * Menampilkan pesan feedback pada elemen target.
 */
function showFeedback(elementId, message, isSuccess) {
  const el = document.getElementById(elementId);
  if (!el) return;

  el.textContent = message;
  el.className = `feedback-message ${isSuccess ? 'is-success' : 'is-error'}`;
  el.hidden = false;
}

/**
 * Menambahkan data karyawan baru dengan validasi NIK tidak kosong dan tidak duplikat.
 */
function tambahKaryawan(nik, nama, jabatan) {
  const cleanNik = String(nik || '').trim();
  const cleanNama = String(nama || '').trim();
  const cleanJabatan = String(jabatan || '').trim();

  if (!cleanNik) {
    return { ok: false, message: 'NIK wajib diisi dan tidak boleh kosong.' };
  }

  if (!cleanNama || !cleanJabatan) {
    return { ok: false, message: 'Nama dan Jabatan wajib diisi.' };
  }

  const isDuplicate = appState.karyawan.some(
    (item) => item.nik.toLowerCase() === cleanNik.toLowerCase()
  );
  if (isDuplicate) {
    return { ok: false, message: `NIK "${cleanNik}" sudah terdaftar.` };
  }

  const karyawanBaru = {
    id: `KRY-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    nik: cleanNik,
    nama: cleanNama,
    jabatan: cleanJabatan,
  };

  appState.karyawan.push(karyawanBaru);
  saveKaryawanState();

  return {
    ok: true,
    message: `Karyawan "${cleanNama}" (${cleanNik}) berhasil ditambahkan.`,
    data: karyawanBaru,
  };
}

/**
 * Menghapus karyawan berdasarkan ID.
 */
function hapusKaryawan(karyawanId) {
  const index = appState.karyawan.findIndex((item) => item.id === karyawanId);
  if (index === -1) {
    return { ok: false, message: 'Data karyawan tidak ditemukan.' };
  }

  const [terhapus] = appState.karyawan.splice(index, 1);
  saveKaryawanState();

  return {
    ok: true,
    message: `Karyawan "${terhapus.nama}" berhasil dihapus.`,
  };
}

/**
 * Merender tabel daftar karyawan ke DOM.
 */
function renderKaryawanTable() {
  const tbody = document.getElementById('tabel-karyawan-body');
  if (!tbody) return;

  tbody.innerHTML = '';

  if (appState.karyawan.length === 0) {
    const emptyRow = document.createElement('tr');
    const emptyCell = document.createElement('td');
    emptyCell.colSpan = 5;
    emptyCell.className = 'empty-row';
    emptyCell.textContent = 'Belum ada data karyawan.';
    emptyRow.appendChild(emptyCell);
    tbody.appendChild(emptyRow);
    return;
  }

  appState.karyawan.forEach((karyawan, index) => {
    const row = document.createElement('tr');

    const cellNo = document.createElement('td');
    cellNo.textContent = String(index + 1);

    const cellNik = document.createElement('td');
    cellNik.textContent = karyawan.nik;

    const cellNama = document.createElement('td');
    cellNama.textContent = karyawan.nama;

    const cellJabatan = document.createElement('td');
    cellJabatan.textContent = karyawan.jabatan;

    const cellAksi = document.createElement('td');
    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn btn-danger';
    deleteBtn.textContent = 'Hapus';
    deleteBtn.dataset.deleteKaryawanId = karyawan.id;
    cellAksi.appendChild(deleteBtn);

    row.append(cellNo, cellNik, cellNama, cellJabatan, cellAksi);
    tbody.appendChild(row);
  });
}

/**
 * Inisialisasi event form & tabel Data Karyawan.
 */
function initKaryawanModule() {
  const form = document.getElementById('form-karyawan');
  const tbody = document.getElementById('tabel-karyawan-body');

  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const nikInput = document.getElementById('input-nik');
      const namaInput = document.getElementById('input-nama');
      const jabatanInput = document.getElementById('input-jabatan');

      const result = tambahKaryawan(
        nikInput ? nikInput.value : '',
        namaInput ? namaInput.value : '',
        jabatanInput ? jabatanInput.value : ''
      );

      showFeedback('karyawan-feedback', result.message, result.ok);

      if (result.ok) {
        form.reset();
        renderKaryawanTable();
        if (typeof renderKaryawanOptions === 'function') {
          renderKaryawanOptions();
        }
      }
    });
  }

  if (tbody) {
    tbody.addEventListener('click', (event) => {
      const target = event.target.closest('[data-delete-karyawan-id]');
      if (!target) return;

      const result = hapusKaryawan(target.dataset.deleteKaryawanId);
      showFeedback('karyawan-feedback', result.message, result.ok);
      renderKaryawanTable();
      if (typeof renderKaryawanOptions === 'function') {
        renderKaryawanOptions();
      }
    });
  }

  renderKaryawanTable();
}

/**
 * Navigasi dasar antar tab UI.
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
  loadAppState();
  initTabNavigation();
  initKaryawanModule();
});
