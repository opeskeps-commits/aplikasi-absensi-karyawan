'use strict';

window.APP_ENVIRONMENTS = window.APP_ENVIRONMENTS || {};

window.APP_ENVIRONMENTS.test = {
  env: 'test',
  label: 'Testing',
  debug: true,
  storagePrefix: 'test_',
  autoSeed: true,
  seedKaryawan: [
    {
      id: 'KRY-TEST-001',
      nik: 'TEST001',
      nama: 'Budi Santoso',
      jabatan: 'QA Engineer',
    },
    {
      id: 'KRY-TEST-002',
      nik: 'TEST002',
      nama: 'Siti Rahma',
      jabatan: 'Frontend Developer',
    },
    {
      id: 'KRY-TEST-003',
      nik: 'TEST003',
      nama: 'Andi Wijaya',
      jabatan: 'Backend Developer',
    },
  ],
  apiEndpoint: 'http://localhost/api-test',
  apiKey: '',
};
