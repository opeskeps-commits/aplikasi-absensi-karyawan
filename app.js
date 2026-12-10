'use strict';

const ACTIVE_ENV_STORAGE_KEY = 'absensi_active_env';

/**
 * Konfigurasi aktif & kunci LocalStorage aplikasi (diisi dari config/*.js).
 */
const APP_CONFIG = {
  env: 'dev',
  environment: 'Development',
  debug: true,
  storagePrefix: 'dev_',
  autoSeed: false,
  seedKaryawan: [],
  storageKeys: {
    karyawan: 'dev_absensi_karyawan_data',
    absensi: 'dev_absensi_riwayat_data',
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
 * Menulis log debug hanya jika mode debug aktif.
 */
function debugLog(...args) {
  if (APP_CONFIG.debug) {
    console.debug('[Absensi]', ...args);
  }
}

/**
 * Menentukan environment awal dari URL (?env=...) atau LocalStorage.
 */
function resolveInitialEnvironmentKey() {
  const params = new URLSearchParams(window.location.search);
  const queryEnv = params.get('env');
  const envs = window.APP_ENVIRONMENTS || {};

  if (queryEnv && envs[queryEnv]) {
    return queryEnv;
  }

  const savedEnv = localStorage.getItem(ACTIVE_ENV_STORAGE_KEY);
  if (savedEnv && envs[savedEnv]) {
    return savedEnv;
  }

  return 'dev';
}

/**
 * Menerapkan konfigurasi environment aktif, memperbarui badge UI, dan memuat ulang data.
 */
function applyEnvironment(envKey, shouldReloadUI = true) {
  const envs = window.APP_ENVIRONMENTS || {};
  const selected = envs[envKey] || envs.dev || {
    env: 'dev',
    label: 'Development',
    debug: true,
    storagePrefix: 'dev_',
    autoSeed: false,
    seedKaryawan: [],
  };

  APP_CONFIG.env = selected.env;
  APP_CONFIG.environment = selected.label;
  APP_CONFIG.debug = Boolean(selected.debug);
  APP_CONFIG.storagePrefix = selected.storagePrefix || '';
  APP_CONFIG.autoSeed = Boolean(selected.autoSeed);
  APP_CONFIG.seedKaryawan = Array.isArray(selected.seedKaryawan)
    ? selected.seedKaryawan
    : [];
  APP_CONFIG.storageKeys = {
    karyawan: `${APP_CONFIG.storagePrefix}absensi_karyawan_data`,
    absensi: `${APP_CONFIG.storagePrefix}absensi_riwayat_data`,
  };

  localStorage.setItem(ACTIVE_ENV_STORAGE_KEY, APP_CONFIG.env);

  const badge = document.getElementById('env-badge');
  const badgeText = document.getElementById('env-badge-text');
  if (badge) {
    badge.className = `env-badge env-${APP_CONFIG.env}`;
  }
  if (badgeText) {
    badgeText.textContent = `Environment: ${APP_CONFIG.environment} (${APP_CONFIG.storagePrefix})`;
  }

  const switcher = document.getElementById('env-switcher');
  if (switcher && switcher.value !== APP_CONFIG.env) {
    switcher.value = APP_CONFIG.env;
  }

  initStorageStructure();
  loadAppState();
  debugLog('Environment aktif:', APP_CONFIG.env, APP_CONFIG);

  if (shouldReloadUI) {
    renderKaryawanTable();
    renderKaryawanOptions();
    renderAbsenMasukTable();
    renderAbsenPulangTable();
    renderRekapitulasiTable();
  }
}

/**
 * Menyiapkan key LocalStorage (dan auto-seed dummy jika diaktifkan di config).
 */
function initStorageStructure() {
  if (localStorage.getItem(APP_CONFIG.storageKeys.karyawan) === null) {
    const initialKaryawan = APP_CONFIG.autoSeed
      ? APP_CONFIG.seedKaryawan.map((item) => ({ ...item }))
      : [];
    localStorage.setItem(
      APP_CONFIG.storageKeys.karyawan,
      JSON.stringify(initialKaryawan)
    );
  }

  if (localStorage.getItem(APP_CONFIG.storageKeys.absensi) === null) {
    localStorage.setItem(APP_CONFIG.storageKeys.absensi, JSON.stringify([]));
  }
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
 * Menyimpan state absensi ke LocalStorage.
 */
function saveAbsensiState() {
  localStorage.setItem(
    APP_CONFIG.storageKeys.absensi,
    JSON.stringify(appState.absensi)
  );
}

/**
 * Mengembalikan tanggal hari ini dalam format YYYY-MM-DD (waktu lokal).
 */
function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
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
 * Mengisi ulang opsi dropdown karyawan di semua form absensi.
 */
function renderKaryawanOptions() {
  const selects = document.querySelectorAll('.karyawan-select');
  selects.forEach((select) => {
    const previousValue = select.value;
    select.innerHTML = '';

    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = '-- Pilih Karyawan --';
    select.appendChild(defaultOption);

    appState.karyawan.forEach((karyawan) => {
      const option = document.createElement('option');
      option.value = karyawan.id;
      option.textContent = `${karyawan.nik} - ${karyawan.nama} (${karyawan.jabatan})`;
      select.appendChild(option);
    });

    if (previousValue && appState.karyawan.some((k) => k.id === previousValue)) {
      select.value = previousValue;
    }
  });
}

/**
 * Mencatat waktu absensi karyawan (masuk / pulang).
 */
function catatWaktuAbsensi(karyawanId, tanggal, tipe, waktuSekarang = new Date()) {
  const cleanKaryawanId = String(karyawanId || '').trim();
  const cleanTanggal = String(tanggal || '').trim();
  const cleanTipe = String(tipe || '').trim().toLowerCase();

  if (!cleanKaryawanId) {
    return { ok: false, message: 'Silakan pilih karyawan terlebih dahulu.' };
  }

  if (!cleanTanggal) {
    return { ok: false, message: 'Tanggal absensi wajib diisi.' };
  }

  const karyawan = appState.karyawan.find((k) => k.id === cleanKaryawanId);
  if (!karyawan) {
    return { ok: false, message: 'Data karyawan tidak ditemukan.' };
  }

  if (cleanTipe !== 'masuk' && cleanTipe !== 'pulang') {
    return { ok: false, message: `Tipe absensi "${tipe}" tidak didukung.` };
  }

  const existingRecord = appState.absensi.find(
    (item) => item.karyawanId === cleanKaryawanId && item.tanggal === cleanTanggal
  );

  if (cleanTipe === 'pulang') {
    if (!existingRecord || !existingRecord.jamMasuk) {
      return {
        ok: false,
        message: `Gagal: ${karyawan.nama} belum melakukan absen masuk pada tanggal ${cleanTanggal}.`,
      };
    }

    if (existingRecord.jamPulang) {
      return {
        ok: false,
        message: `Gagal: ${karyawan.nama} sudah melakukan absen pulang pada tanggal ${cleanTanggal}.`,
      };
    }

    const jamP = String(waktuSekarang.getHours()).padStart(2, '0');
    const menitP = String(waktuSekarang.getMinutes()).padStart(2, '0');
    const detikP = String(waktuSekarang.getSeconds()).padStart(2, '0');
    const jamPulangFormatted = `${jamP}:${menitP}:${detikP}`;
    const jamPulangMs = waktuSekarang.getTime();

    existingRecord.jamPulang = jamPulangFormatted;
    existingRecord.jamPulangMs = jamPulangMs;
    existingRecord.durasiKerja = hitungDurasiKerja(existingRecord.jamMasukMs, jamPulangMs);
    saveAbsensiState();

    return {
      ok: true,
      message: `Absen pulang berhasil untuk ${karyawan.nama} (${jamPulangFormatted}, durasi ${existingRecord.durasiKerja}).`,
      data: existingRecord,
    };
  }

  if (existingRecord && existingRecord.jamMasuk) {
    return {
      ok: false,
      message: `Gagal: ${karyawan.nama} sudah melakukan absen masuk pada tanggal ${cleanTanggal}.`,
    };
  }

  // --- Bagian format waktu & batas masuk ---
  const tahun = waktuSekarang.getFullYear();
  const bulan = String(waktuSekarang.getMonth() + 1).padStart(2, '0');
  const hari = String(waktuSekarang.getDate()).padStart(2, '0');
  const jam = String(waktuSekarang.getHours()).padStart(2, '0');
  const menit = String(waktuSekarang.getMinutes()).padStart(2, '0');
  const detik = String(waktuSekarang.getSeconds()).padStart(2, '0');
  const waktuFormatted = `${tahun}-${bulan}-${hari}T${jam}:${menit}:${detik}`;
  const totalDetik =
    waktuSekarang.getHours() * 3600 +
    waktuSekarang.getMinutes() * 60 +
    waktuSekarang.getSeconds();
  const batasMasukDetik = 7 * 3600 + 45 * 60; // 07:45:00
  const statusMasuk = totalDetik <= batasMasukDetik ? 'IN-OK' : 'IN-LATE';
  // --- Akhir bagian format waktu & batas masuk ---

  const recordBaru = {
    id: `ABS-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    karyawanId: cleanKaryawanId,
    tanggal: cleanTanggal,
    jamMasuk: waktuFormatted,
    jamMasukMs: waktuSekarang.getTime(),
    statusMasuk,
    jamPulang: null,
    jamPulangMs: null,
    durasiKerja: null,
  };

  appState.absensi.push(recordBaru);
  saveAbsensiState();

  return {
    ok: true,
    message: `Absen masuk berhasil untuk ${karyawan.nama} (${waktuFormatted} - ${statusMasuk}).`,
    data: recordBaru,
  };
}

/**
 * Menghitung durasi kerja antara waktu masuk dan pulang dalam format jam & menit.
 */
function hitungDurasiKerja(jamMasukMs, jamPulangMs) {
  if (typeof jamMasukMs !== 'number' || typeof jamPulangMs !== 'number') {
    return '-';
  }

  const selisihMs = Math.max(0, jamPulangMs - jamMasukMs);
  const totalMenit = Math.floor(selisihMs / 60000);
  const jam = Math.floor(totalMenit / 60);
  const menit = totalMenit % 60;
  return `${jam} jam ${menit} menit`;
}

/**
 * Merender tabel riwayat absen masuk.
 */
function renderAbsenMasukTable() {
  const tbody = document.getElementById('tabel-absen-masuk-body');
  if (!tbody) return;

  tbody.innerHTML = '';

  const records = appState.absensi.filter((item) => Boolean(item.jamMasuk));
  if (records.length === 0) {
    const emptyRow = document.createElement('tr');
    const emptyCell = document.createElement('td');
    emptyCell.colSpan = 5;
    emptyCell.className = 'empty-row';
    emptyCell.textContent = 'Belum ada data absen masuk.';
    emptyRow.appendChild(emptyCell);
    tbody.appendChild(emptyRow);
    return;
  }

  records.forEach((record, index) => {
    const karyawan = appState.karyawan.find((k) => k.id === record.karyawanId);
    const namaLabel = karyawan ? `${karyawan.nik} - ${karyawan.nama}` : 'Karyawan Terhapus';

    const row = document.createElement('tr');

    const cNo = document.createElement('td');
    cNo.textContent = String(index + 1);

    const cTanggal = document.createElement('td');
    cTanggal.textContent = record.tanggal;

    const cKaryawan = document.createElement('td');
    cKaryawan.textContent = namaLabel;

    const cJam = document.createElement('td');
    cJam.textContent = record.jamMasuk;

    const cStatus = document.createElement('td');
    cStatus.textContent = record.statusMasuk;

    row.append(cNo, cTanggal, cKaryawan, cJam, cStatus);
    tbody.appendChild(row);
  });
}

/**
 * Inisialisasi modul Absen Masuk.
 */
function initAbsenMasukModule() {
  const tanggalInput = document.getElementById('masuk-tanggal');
  const form = document.getElementById('form-absen-masuk');

  if (tanggalInput && !tanggalInput.value) {
    tanggalInput.value = getTodayDateString();
  }

  renderKaryawanOptions();
  renderAbsenMasukTable();

  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const selectKaryawan = document.getElementById('masuk-karyawan');
      const inputTanggal = document.getElementById('masuk-tanggal');

      const result = catatWaktuAbsensi(
        selectKaryawan ? selectKaryawan.value : '',
        inputTanggal ? inputTanggal.value : '',
        'masuk'
      );

      showFeedback('masuk-feedback', result.message, result.ok);
      if (result.ok) {
        renderAbsenMasukTable();
        if (typeof renderRekapitulasiTable === 'function') {
          renderRekapitulasiTable();
        }
      }
    });
  }
}

/**
 * Merender tabel riwayat absen pulang.
 */
function renderAbsenPulangTable() {
  const tbody = document.getElementById('tabel-absen-pulang-body');
  if (!tbody) return;

  tbody.innerHTML = '';

  const records = appState.absensi.filter((item) => Boolean(item.jamPulang));
  if (records.length === 0) {
    const emptyRow = document.createElement('tr');
    const emptyCell = document.createElement('td');
    emptyCell.colSpan = 6;
    emptyCell.className = 'empty-row';
    emptyCell.textContent = 'Belum ada data absen pulang.';
    emptyRow.appendChild(emptyCell);
    tbody.appendChild(emptyRow);
    return;
  }

  records.forEach((record, index) => {
    const karyawan = appState.karyawan.find((k) => k.id === record.karyawanId);
    const namaLabel = karyawan ? `${karyawan.nik} - ${karyawan.nama}` : 'Karyawan Terhapus';

    const row = document.createElement('tr');

    const cNo = document.createElement('td');
    cNo.textContent = String(index + 1);

    const cTanggal = document.createElement('td');
    cTanggal.textContent = record.tanggal;

    const cKaryawan = document.createElement('td');
    cKaryawan.textContent = namaLabel;

    const cMasuk = document.createElement('td');
    cMasuk.textContent = record.jamMasuk || '-';

    const cPulang = document.createElement('td');
    cPulang.textContent = record.jamPulang || '-';

    const cDurasi = document.createElement('td');
    cDurasi.textContent = record.durasiKerja || '-';

    row.append(cNo, cTanggal, cKaryawan, cMasuk, cPulang, cDurasi);
    tbody.appendChild(row);
  });
}

/**
 * Inisialisasi modul Absen Pulang.
 */
function initAbsenPulangModule() {
  const tanggalInput = document.getElementById('pulang-tanggal');
  const form = document.getElementById('form-absen-pulang');

  if (tanggalInput && !tanggalInput.value) {
    tanggalInput.value = getTodayDateString();
  }

  renderKaryawanOptions();
  renderAbsenPulangTable();

  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const selectKaryawan = document.getElementById('pulang-karyawan');
      const inputTanggal = document.getElementById('pulang-tanggal');

      const result = catatWaktuAbsensi(
        selectKaryawan ? selectKaryawan.value : '',
        inputTanggal ? inputTanggal.value : '',
        'pulang'
      );

      showFeedback('pulang-feedback', result.message, result.ok);
      if (result.ok) {
        renderAbsenPulangTable();
        renderRekapitulasiTable();
      }
    });
  }
}

/**
 * Merender tabel rekapitulasi absensi lengkap.
 */
function renderRekapitulasiTable() {
  const tbody = document.getElementById('tabel-rekapitulasi-body');
  if (!tbody) return;

  tbody.innerHTML = '';

  if (appState.absensi.length === 0) {
    const emptyRow = document.createElement('tr');
    const emptyCell = document.createElement('td');
    emptyCell.colSpan = 9;
    emptyCell.className = 'empty-row';
    emptyCell.textContent = 'Belum ada data rekapitulasi absensi.';
    emptyRow.appendChild(emptyCell);
    tbody.appendChild(emptyRow);
    return;
  }

  appState.absensi.forEach((record, index) => {
    const karyawan = appState.karyawan.find((k) => k.id === record.karyawanId);

    const row = document.createElement('tr');

    const cNo = document.createElement('td');
    cNo.textContent = String(index + 1);

    const cTanggal = document.createElement('td');
    cTanggal.textContent = record.tanggal;

    const cNik = document.createElement('td');
    cNik.textContent = karyawan ? karyawan.nik : '-';

    const cNama = document.createElement('td');
    cNama.textContent = karyawan ? karyawan.nama : 'Karyawan Terhapus';

    const cJabatan = document.createElement('td');
    cJabatan.textContent = karyawan ? karyawan.jabatan : '-';

    const cMasuk = document.createElement('td');
    cMasuk.textContent = record.jamMasuk || '-';

    const cStatus = document.createElement('td');
    cStatus.textContent = record.statusMasuk || '-';

    const cPulang = document.createElement('td');
    cPulang.textContent = record.jamPulang || '-';

    const cDurasi = document.createElement('td');
    cDurasi.textContent = record.durasiKerja || '-';

    row.append(
      cNo,
      cTanggal,
      cNik,
      cNama,
      cJabatan,
      cMasuk,
      cStatus,
      cPulang,
      cDurasi
    );
    tbody.appendChild(row);
  });
}

/**
 * Inisialisasi modul Rekapitulasi.
 */
function initRekapitulasiModule() {
  renderRekapitulasiTable();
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

function initEnvironmentSwitcher() {
  const switcher = document.getElementById('env-switcher');
  if (!switcher) return;

  switcher.addEventListener('change', (event) => {
    applyEnvironment(event.target.value, true);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  applyEnvironment(resolveInitialEnvironmentKey(), false);
  initEnvironmentSwitcher();
  initTabNavigation();
  initKaryawanModule();
  initAbsenMasukModule();
  initAbsenPulangModule();
  initRekapitulasiModule();
});
