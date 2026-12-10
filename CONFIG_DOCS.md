# Dokumentasi Konfigurasi Environment (`CONFIG_DOCS.md`)

Aplikasi **Sistem Informasi Absensi Karyawan** mendukung tiga konfigurasi environment yang berada di folder `config/`: `config.dev.js`, `config.test.js`, dan `config.prod.js`.

## Ringkasan Perbedaan Environment

| Aspek | Development (`config.dev.js`) | Testing (`config.test.js`) | Production (`config.prod.js`) |
| --- | --- | --- | --- |
| **Label UI** | `Development` | `Testing` | `Production` |
| **Mode Debug (`debug`)** | `true` | `true` | `false` |
| **Prefix LocalStorage (`storagePrefix`)** | `dev_` | `test_` | `prod_` |
| **Auto-Seed Karyawan (`autoSeed`)** | `false` | `true` (3 karyawan dummy otomatis saat storage kosong) | `false` |
| **Kredensial / API Key** | Kosong / lokal (`http://localhost/api-dev`) | Kosong / lokal (`http://localhost/api-test`) | Tidak ada kredensial asli yang disimpan di repositori |

## Detail Masing-Masing Konfigurasi

1. **`config/config.dev.js`**
   - Digunakan selama pengembangan fitur harian.
   - `debug: true` mengaktifkan log diagnostik di console browser.
   - Data disimpan menggunakan prefix `dev_` agar tidak bercampur dengan environment lain.

2. **`config/config.test.js`**
   - Digunakan untuk verifikasi dan pengujian fitur.
   - `debug: true` dan `storagePrefix: 'test_'`.
   - `autoSeed: true` otomatis mengisi 3 data karyawan dummy (`TEST001` Budi Santoso, `TEST002` Siti Rahma, `TEST003` Andi Wijaya) jika storage karyawan `test_` masih kosong.

3. **`config/config.prod.js`**
   - Digunakan untuk lingkungan produksi.
   - `debug: false` menonaktifkan log debug di browser.
   - `storagePrefix: 'prod_'` memisahkan data pengguna akhir dari data dev/test.
   - Tidak memuat kredensial atau API key asli demi keamanan repositori (file rahasia lokal diabaikan melalui `.gitignore`).

## Cara Mengganti Environment

- Gunakan dropdown **Environment** pada header aplikasi di UI; badge environment akan langsung berubah menyesuaikan environment aktif dan memuat data `LocalStorage` sesuai prefix masing-masing.
- Alternatif melalui URL parameter: tambahkan `?env=dev`, `?env=test`, atau `?env=prod`.
