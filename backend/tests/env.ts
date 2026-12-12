import { TEST_DB_FILE } from './test-env';

// Runs before every test file, before any application module is imported,
// so the app connects to the test database and signs tokens with a known secret.
process.env.DATABASE_URL = `${TEST_DB_FILE}?connection_limit=1`;
process.env.JWT_SECRET = 'test-secret';
process.env.CORS_ORIGIN = 'http://localhost:5173';
