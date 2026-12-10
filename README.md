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
