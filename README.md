# Sistem Informasi Absensi Karyawan

Kerangka awal aplikasi web **Sistem Informasi Absensi Karyawan** menggunakan HTML, CSS, Vanilla JavaScript, dan `LocalStorage`.

## Struktur File

- `index.html` — Struktur halaman utama dengan header, badge *Environment*, navigasi 4 tab (*Data Karyawan*, *Absen Masuk*, *Absen Pulang*, *Rekapitulasi*), dan kontainer placeholder masing-masing modul.
- `style.css` — Styling antarmuka pengguna yang rapi dan responsif.
- `app.js` — Konfigurasi awal, inisialisasi struktur array kosong (`karyawan` dan `absensi`) beserta kunci `LocalStorage`, dan navigasi tab dasar.
- `README.md` — Dokumentasi kerangka awal proyek.

## Rencana Pengembangan per Branch

Logika fitur belum diimplementasikan pada kerangka awal ini dan akan dikerjakan pada branch terpisah:

1. **Data Karyawan** — Tambah, ubah, hapus, dan daftar data karyawan.
2. **Absen Masuk** — Pencatatan waktu masuk karyawan.
3. **Absen Pulang** — Pencatatan waktu pulang karyawan.
4. **Rekapitulasi** — Laporan ringkasan kehadiran karyawan.

## Cara Menjalankan

1. Buka file `index.html` langsung di browser, atau jalankan melalui web server lokal (misalnya XAMPP `http://localhost/aplikasi%20absensi%20karyawan/`).

## Panduan Pengujian (Test Runner)

Aplikasi menyediakan panel **Test Runner** di bagian bawah halaman (`index.html`) yang dapat dijalankan dengan menekan tombol **Jalankan Pengujian**. Pengujian dijalankan secara terisolasi oleh fungsi `jalankanPengujianAplikasi()` di `app.js` dengan menyimpan snapshot data `appState` dan `LocalStorage` sebelum pengujian lalu memulihkannya kembali setelah selesai.

Ringkasan 3 skenario pengujian yang dijalankan:

1. **Skenario 1: Tambah karyawan baru** — Menguji `tambahKaryawan('UT-001', 'Karyawan Uji', 'QA Tester')` dan memastikan data karyawan berhasil ditambahkan ke `appState.karyawan` serta tersimpan di `LocalStorage`.
2. **Skenario 2: Absen masuk pertama berhasil** — Menguji `catatWaktuAbsensi()` untuk absen masuk pertama pada tanggal `2026-12-10` pukul `07:30:00` dan memastikan pencatatan berhasil dengan status `IN-OK`.
3. **Skenario 3: Absen masuk kedua di hari yang sama ditolak** — Menguji `catatWaktuAbsensi()` ulang pada tanggal `2026-12-10` pukul `08:00:00` dan memastikan sistem menolak absen masuk ganda (`ok === false`) tanpa menambah duplikasi data di `appState.absensi`.
