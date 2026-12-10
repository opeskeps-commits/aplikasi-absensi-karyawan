'use strict';

window.APP_ENVIRONMENTS = window.APP_ENVIRONMENTS || {};

window.APP_ENVIRONMENTS.dev = {
  env: 'dev',
  label: 'Development',
  debug: true,
  storagePrefix: 'dev_',
  autoSeed: false,
  seedKaryawan: [],
  apiEndpoint: 'http://localhost/api-dev',
  apiKey: '',
};
