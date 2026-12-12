/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  // Sets DATABASE_URL / JWT_SECRET before any test module is imported.
  setupFiles: ['<rootDir>/tests/env.ts'],
  // Creates a fresh SQLite test database once per test run.
  globalSetup: '<rootDir>/tests/global-setup.ts',
  collectCoverageFrom: ['src/**/*.ts', '!src/server.ts', '!src/types/**'],
};
