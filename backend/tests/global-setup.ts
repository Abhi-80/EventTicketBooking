import { execSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import path from 'node:path';
import { TEST_DB_FILE } from './test-env';

const backendDir = path.resolve(__dirname, '..');
const testDbPath = path.join(backendDir, 'prisma', TEST_DB_FILE.replace('file:', ''));

/**
 * Runs once before the whole suite: removes the previous throwaway test
 * database and creates a fresh one from the current schema, so every run
 * starts with empty tables that match the models.
 */
export default function globalSetup(): void {
  for (const file of [testDbPath, `${testDbPath}-journal`]) {
    rmSync(file, { force: true });
  }
  execSync('npx prisma db push --skip-generate', {
    cwd: backendDir,
    env: { ...process.env, DATABASE_URL: TEST_DB_FILE },
    stdio: 'pipe',
  });
}
