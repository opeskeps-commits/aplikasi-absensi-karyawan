'use strict';

window.APP_ENVIRONMENTS = window.APP_ENVIRONMENTS || {};

/**
 * Konfigurasi Production.
 * Tidak menyimpan kredensial atau API key asli di repositori.
 */
window.APP_ENVIRONMENTS.prod = {
  env: 'prod',
  label: 'Production',
  debug: false,
  storagePrefix: 'prod_',
  autoSeed: false,
  seedKaryawan: [],
  apiEndpoint: '',
  apiKey: '',
};
